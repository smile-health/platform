import { QueryTypes } from 'sequelize';
import { sequelize } from '../../../infrastructure/database/db.connection';

interface PartnershipRow {
    id: number;
    provider_id: number;
    consumer_id: number;
}

interface OperatorMapRow {
    partnership_id: number;
    operator_id: string;
}

interface GroupKeyRow {
    provider_id: number;
    consumer_id: number;
}

/**
 * Partnerships are scoped per waste classification, so one provider+consumer
 * relationship can span several partnership rows. Historically an operator was
 * only ever assigned to a single partnershipId, leaving sibling partnerships
 * (same provider+consumer, different classification) without any operator —
 * which is why waste-transport/treatment-external-group detail responses show
 * an empty transportPartnership/treatmentPartnership for those groups.
 *
 * This backfills every partnership with the union of operators already known
 * for its provider+consumer pair. Safe to re-run: it only inserts pairs that
 * don't already exist.
 *
 * Processed one batch of provider+consumer groups at a time so the whole
 * dataset never has to be loaded into memory at once. Batching is done on
 * the group key (not on raw partnership id) so that sibling partnerships
 * belonging to the same provider+consumer pair always land in the same
 * batch — otherwise the union of operators for a group could be computed
 * from only part of its partnerships.
 */
const GROUP_BATCH_SIZE = 500;

async function fetchNextGroupKeyBatch(
    lastProviderId: number,
    lastConsumerId: number,
    batchSize: number,
): Promise<GroupKeyRow[]> {
    return sequelize.query<GroupKeyRow>(
        `SELECT DISTINCT provider_id, consumer_id
     FROM partnership
     WHERE partnership_status = 'ACTIVE' AND deleted_at IS NULL
       AND (provider_id, consumer_id) > (:lastProviderId, :lastConsumerId)
     ORDER BY provider_id, consumer_id
     LIMIT :batchSize`,
        {
            replacements: { lastProviderId, lastConsumerId, batchSize },
            type: QueryTypes.SELECT,
        },
    );
}

async function fetchPartnershipsForGroups(groupKeys: GroupKeyRow[]): Promise<PartnershipRow[]> {
    return sequelize.query<PartnershipRow>(
        `SELECT id, provider_id, consumer_id
     FROM partnership
     WHERE partnership_status = 'ACTIVE' AND deleted_at IS NULL
       AND (provider_id, consumer_id) IN (${groupKeys.map(() => '(?, ?)').join(', ')})`,
        {
            replacements: groupKeys.flatMap((g) => [g.provider_id, g.consumer_id]),
            type: QueryTypes.SELECT,
        },
    );
}

async function fetchOperatorMapsForPartnerships(
    partnershipIds: number[],
): Promise<OperatorMapRow[]> {
    return sequelize.query<OperatorMapRow>(
        `SELECT partnership_id, operator_id
     FROM partnership_operator_map
     WHERE deleted_at IS NULL AND partnership_id IN (:partnershipIds)`,
        { replacements: { partnershipIds }, type: QueryTypes.SELECT },
    );
}

function groupOperatorIdsByPartnership(operatorMaps: OperatorMapRow[]): Map<number, Set<string>> {
    const operatorsByPartnership = new Map<number, Set<string>>();
    for (const row of operatorMaps) {
        if (!operatorsByPartnership.has(row.partnership_id)) {
            operatorsByPartnership.set(row.partnership_id, new Set());
        }
        operatorsByPartnership.get(row.partnership_id)!.add(row.operator_id);
    }
    return operatorsByPartnership;
}

function groupPartnershipsByProviderConsumer(
    partnerships: PartnershipRow[],
): Map<string, PartnershipRow[]> {
    const groupKey = (p: PartnershipRow) => `${p.provider_id}:${p.consumer_id}`;

    const groups = new Map<string, PartnershipRow[]>();
    for (const p of partnerships) {
        const key = groupKey(p);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(p);
    }
    return groups;
}

function computeMissingOperatorMaps(
    groups: Map<string, PartnershipRow[]>,
    operatorsByPartnership: Map<number, Set<string>>,
): OperatorMapRow[] {
    const toInsert: OperatorMapRow[] = [];

    for (const group of groups.values()) {
        const unionOperatorIds = new Set<string>();
        for (const p of group) {
            for (const operatorId of operatorsByPartnership.get(p.id) ?? []) {
                unionOperatorIds.add(operatorId);
            }
        }

        if (unionOperatorIds.size === 0) continue;

        for (const p of group) {
            const existing = operatorsByPartnership.get(p.id) ?? new Set();
            for (const operatorId of unionOperatorIds) {
                if (!existing.has(operatorId)) {
                    toInsert.push({ partnership_id: p.id, operator_id: operatorId });
                }
            }
        }
    }

    return toInsert;
}

function logBatchResult(groupKeys: GroupKeyRow[], toInsert: OperatorMapRow[], dryRun: boolean): void {
    console.log(
        `Batch of ${groupKeys.length} group(s): found ${toInsert.length} missing partnership_operator_map row(s).`,
    );

    for (const row of toInsert) {
        console.log(`  ${dryRun ? '[dry-run] would insert' : 'inserting'}: partnership_id=${row.partnership_id}, operator_id=${row.operator_id}`);
    }
}

async function insertOperatorMaps(toInsert: OperatorMapRow[]): Promise<void> {
    await sequelize.query(
        `INSERT INTO partnership_operator_map (partnership_id, operator_id)
     VALUES ${toInsert.map(() => '(?, ?)').join(', ')}`,
        { replacements: toInsert.flatMap((r) => [r.partnership_id, r.operator_id]) },
    );
}

export async function backfillPartnershipOperatorMap(dryRun: boolean = true): Promise<void> {
    let lastProviderId = 0;
    let lastConsumerId = 0;
    let totalGroups = 0;
    let totalInserted = 0;

    while (true) {
        const groupKeys = await fetchNextGroupKeyBatch(lastProviderId, lastConsumerId, GROUP_BATCH_SIZE);

        if (groupKeys.length === 0) break;

        const partnerships = await fetchPartnershipsForGroups(groupKeys);

        const partnershipIds = partnerships.map((p) => p.id);
        const operatorMaps = await fetchOperatorMapsForPartnerships(partnershipIds);

        const operatorsByPartnership = groupOperatorIdsByPartnership(operatorMaps);
        const groups = groupPartnershipsByProviderConsumer(partnerships);
        const toInsert = computeMissingOperatorMaps(groups, operatorsByPartnership);

        logBatchResult(groupKeys, toInsert, dryRun);

        if (toInsert.length > 0 && !dryRun) {
            await insertOperatorMaps(toInsert);
        }

        totalGroups += groupKeys.length;
        totalInserted += toInsert.length;

        const lastKey = groupKeys[groupKeys.length - 1];
        lastProviderId = lastKey.provider_id;
        lastConsumerId = lastKey.consumer_id;

        if (groupKeys.length < GROUP_BATCH_SIZE) break;
    }

    if (totalGroups === 0) {
        console.log('No active partnerships found, nothing to backfill.');
        return;
    }

    if (dryRun) {
        console.log(
            `Dry run — found ${totalInserted} row(s) to insert across ${totalGroups} provider+consumer group(s). No changes written. Re-run without --dry-run to apply.`,
        );
        return;
    }

    console.log(
        `Backfill complete — inserted ${totalInserted} row(s) across ${totalGroups} provider+consumer group(s).`,
    );
}
