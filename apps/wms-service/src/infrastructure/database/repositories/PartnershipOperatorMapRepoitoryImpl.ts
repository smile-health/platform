import PartnershipOperatorMap, {
    OperatorsSelectDTO,
} from '../../../domain/entities/PartnershipOperatorMap';
import {
    PartnershipOperatorMapModel,
    PartnershipOperatorMapAttributes,
} from '../models/PartnershipOperatorMapModel';
import PartnershipOperatorMapRepository from '../../../domain/repositories/PartnershipOperatorMapRepository';
import { paginationUtils } from '../../../shared/utils/pagination';
import PartnershipModel from '../models/PartnershipModel';
import { getEntityDetail, getUsersDetail } from '../../external-apis/thirdPartyClient';
import { checkExistingDataWithColumns } from '../../../shared/utils/checkExistingData';
import { Op, QueryTypes, WhereOptions } from 'sequelize';
import { sequelize } from '../db.connection';

export default class PartnershipOperatorMapRepositoryImpl
    implements PartnershipOperatorMapRepository
{
    async createPartnershipOperatorMap(
        partnershipOperatorMap: PartnershipOperatorMap,
    ): Promise<void> {
        try {
            if (!partnershipOperatorMap.operatorId || !partnershipOperatorMap.partnershipId) {
                throw new Error('Missing required fields for PartnershipOperatorMap');
            }
            const createModelObj: PartnershipOperatorMapAttributes = {
                partnership_id: partnershipOperatorMap.partnershipId,
                operator_id: partnershipOperatorMap.operatorId,
            };
            console.log('createModelObj:', createModelObj);
            await PartnershipOperatorMapModel.create(createModelObj);
            console.log('Partnership OperatorMap created successfully');
        } catch (error) {
            console.error('Error creating Partnership OperatorMap:', error);
            throw new Error('Error creating Partnership OperatorMap');
        }
    }

    async bulkCreatePartnershipOperatorMap(
        partnershipOperatorMaps: PartnershipOperatorMap[],
    ): Promise<void> {
        if (partnershipOperatorMaps.length === 0) return;

        try {
            await PartnershipOperatorMapModel.bulkCreate(
                partnershipOperatorMaps.map((m) => ({
                    partnership_id: m.partnershipId,
                    operator_id: m.operatorId,
                })),
                { ignoreDuplicates: true },
            );
        } catch (error) {
            console.error('Error bulk creating Partnership OperatorMap:', error);
            throw new Error('Error bulk creating Partnership OperatorMap');
        }
    }

    async findExistingOperatorPartnershipIds(
        partnershipIds: number[],
        operatorId: string,
    ): Promise<number[]> {
        if (partnershipIds.length === 0) return [];

        const rows = await PartnershipOperatorMapModel.findAll({
            attributes: ['partnership_id'],
            where: {
                partnership_id: { [Op.in]: partnershipIds },
                operator_id: operatorId,
            },
        });
        return rows.map((row) => row.get('partnership_id') as number);
    }

    async getAllPartnershipOperatorMaps(
        limit: number,
        page: number,
        token: string,
        providerId: number,
        search: string | undefined = undefined,
        partnershipId?: number,
    ): Promise<{
        data: PartnershipOperatorMap[];
        pagination: {
            total: number;
            pages: number;
            currentPage: number;
            perPage: number;
        };
    }> {
        try {
            const { limit: safeLimit, page: safePage } = paginationUtils.sanitizePaginationParams({
                limit,
                page,
            });

            const baseSql = `
            FROM partnership_operator_map pom
            WHERE pom.deleted_at IS NULL AND pom.partnership_id IN (
                SELECT p.id
                FROM partnership p
                WHERE p.provider_id = :providerId
                AND p.consumer_id = :healthcareFacilityId
                AND p.transporter_id IS NULL
                AND p.deleted_at IS NULL
            )
        `;

            // Query data (pakai limit & offset)
            const dataSql = `
            SELECT pom.operator_id, pom.partnership_id
            ${baseSql}
            LIMIT :limit OFFSET :offset
        `;

            // Query total count
            const countSql = `
            SELECT COUNT(*) AS total
            ${baseSql}
        `;

            const replacements = {
                providerId,
                healthcareFacilityId: Number(search),
                limit: safeLimit,
                offset: (safePage - 1) * safeLimit,
            };

            const [partnershipOperatorMap, countResult] = await Promise.all([
                sequelize.query(dataSql, {
                    replacements,
                    type: QueryTypes.SELECT,
                }),
                sequelize.query(countSql, {
                    replacements,
                    type: QueryTypes.SELECT,
                }),
            ]);

            const total = Number((countResult[0] as any).total);

            return paginationUtils.formatPaginationResult(
                await Promise.all(
                    partnershipOperatorMap.map(async (m: any) => {
                        const dataUsers = await getUsersDetail(m.operator_id.toString(), token);
                        const userRole = Array.isArray(dataUsers?.external_roles)
                            ? dataUsers.external_roles[0]
                            : dataUsers?.external_roles;
                        return new PartnershipOperatorMap({
                            partnershipId: m.partnership_id,
                            operatorId: m.operator_id,
                            userName: dataUsers?.username,
                            firstName: dataUsers?.firstname,
                            lastName: dataUsers?.lastname,
                            entityName: dataUsers?.entity?.name,
                            entityType: dataUsers?.entity_type?.name,
                            email: dataUsers?.email,
                            mobilePhone: dataUsers?.mobile_phone,
                            userRole: userRole,
                        });
                    }),
                ),
                total,
                safeLimit,
                safePage,
            );
        } catch (error) {
            console.error('Error retrieving Partnership OperatorMaps:', error);
            throw new Error('Error retrieving Partnership OperatorMaps');
        }
    }

    async updatePartnershipOperatorMap(
        partnershipOperatorMap: PartnershipOperatorMap,
        partnership_id: number,
        operator_id: string,
    ): Promise<void | null> {
        try {
            if (!partnershipOperatorMap.operatorId || !partnershipOperatorMap.partnershipId) {
                throw new Error('Missing required fields for PartnershipOperatorMap update');
            }

            const existingData = await PartnershipOperatorMapModel.findOne({
                where: {
                    partnership_id: partnership_id,
                    operator_id: operator_id,
                },
            });

            if (!existingData) {
                console.error(
                    `Partnership OperatorMap with operatorId ${partnershipOperatorMap.operatorId} not found`,
                );
                return null;
            }

            const updateModelObj = {
                partnership_id: partnershipOperatorMap.partnershipId,
                operator_id: partnershipOperatorMap.operatorId,
            };

            await PartnershipOperatorMapModel.update(updateModelObj, {
                where: {
                    partnership_id: partnership_id,
                    operator_id: operator_id,
                },
            });
            console.log('Partnership OperatorMap updated successfully');
        } catch (error) {
            console.error('Error updating Partnership OperatorMap:', error);
            throw new Error('Error updating Partnership OperatorMap');
        }
    }

    async deletePartnershipOperatorMap(
        partnershipId: number,
        operatorId: string,
        deletedBy?: number,
    ): Promise<boolean | null> {
        try {
            const existingData = await PartnershipOperatorMapModel.findOne({
                where: {
                    partnership_id: partnershipId,
                    operator_id: operatorId,
                },
            });

            if (!existingData) {
                console.error(
                    `Partnership OperatorMap with operatorId ${partnershipId} and operatorId ${operatorId} not found`,
                );
                return null;
            }

            // Delete every mapping for this operator on "sibling" partnerships too —
            // same provider+consumer, just a different waste classification — so the
            // operator is fully removed from that consumer relationship, not left
            // dangling on classifications the (deduped) list never surfaced.
            const partnership = await PartnershipModel.findByPk(partnershipId, {
                attributes: ['id', 'providerId', 'consumerId'],
            });

            let rowsToDelete = [existingData];

            if (partnership) {
                const siblingPartnershipIds = await PartnershipModel.findAll({
                    attributes: ['id'],
                    where: {
                        providerId: partnership.get('providerId') as number,
                        consumerId: partnership.get('consumerId') as number,
                        partnershipStatus: 'ACTIVE',
                    },
                    raw: true,
                }).then((rows) => rows.map((row: any) => row.id));

                if (siblingPartnershipIds.length > 0) {
                    rowsToDelete = await PartnershipOperatorMapModel.findAll({
                        where: {
                            operator_id: operatorId,
                            partnership_id: { [Op.in]: siblingPartnershipIds },
                        },
                    });

                    // The originally-requested row might itself not be ACTIVE (so it
                    // wouldn't be in siblingPartnershipIds) — always include it so the
                    // user's explicit delete action never silently no-ops.
                    if (!rowsToDelete.some((row) => row.partnership_id === partnershipId)) {
                        rowsToDelete.push(existingData);
                    }
                }
            }

            await Promise.all(
                rowsToDelete.map(async (row) => {
                    if (deletedBy) await row.update({ deletedBy });
                    await row.destroy();
                }),
            );

            console.log('Partnership OperatorMap deleted successfully');
            return true;
        } catch (error) {
            console.error('Error deleting Partnership OperatorMap:', error);
            throw new Error('Error deleting Partnership OperatorMap');
        }
    }

    async getAllPartnershipOperatorMapsByThirdpartyAdmin(
        limit: number,
        page: number,
        token: string,
        search: string | undefined = undefined,
        operatorId?: string,
    ): Promise<{
        data: PartnershipOperatorMap[];
        pagination: {
            total: number;
            pages: number;
            currentPage: number;
            perPage: number;
        };
    }> {
        try {
            const { limit: safeLimit, page: safePage } = paginationUtils.sanitizePaginationParams({
                limit,
                page,
            });

            // Dedupe by (operator, consumer): the same operator can have multiple
            // partnerships with the same consumer (one per waste classification),
            // which otherwise shows up as repeated rows for the same operator+consumer.
            const conditions: string[] = ['pom.deleted_at IS NULL', 'p.deleted_at IS NULL'];
            const replacements: Record<string, any> = {};

            if (search) {
                conditions.push('p.provider_id = :providerId');
                replacements.providerId = Number(search);
            }

            if (operatorId) {
                conditions.push('pom.operator_id = :operatorId');
                replacements.operatorId = operatorId;
            }

            const whereSql = conditions.join(' AND ');

            const countResult = await sequelize.query(
                `
                SELECT COUNT(*) AS total FROM (
                    SELECT pom.operator_id, p.consumer_id
                    FROM partnership_operator_map pom
                    INNER JOIN partnership p ON p.id = pom.partnership_id
                    WHERE ${whereSql}
                    GROUP BY pom.operator_id, p.consumer_id
                ) grouped
                `,
                { replacements, type: QueryTypes.SELECT },
            );

            const total = Number((countResult as any[])[0]?.total ?? 0);

            const groupedRows = (await sequelize.query(
                `
                SELECT pom.operator_id, p.consumer_id, MAX(pom.partnership_id) AS partnership_id
                FROM partnership_operator_map pom
                INNER JOIN partnership p ON p.id = pom.partnership_id
                WHERE ${whereSql}
                GROUP BY pom.operator_id, p.consumer_id
                ORDER BY pom.operator_id ASC, p.consumer_id ASC
                LIMIT :limit OFFSET :offset
                `,
                {
                    replacements: {
                        ...replacements,
                        limit: safeLimit,
                        offset: (safePage - 1) * safeLimit,
                    },
                    type: QueryTypes.SELECT,
                },
            )) as Array<{ operator_id: string; consumer_id: number; partnership_id: number }>;

            const distinctOperatorIds = [...new Set(groupedRows.map((row) => row.operator_id))];
            const distinctConsumerIds = [...new Set(groupedRows.map((row) => row.consumer_id))];

            const [operatorEntries, consumerEntries] = await Promise.all([
                Promise.all(
                    distinctOperatorIds.map(async (id) => {
                        const dataUser: any = await getUsersDetail(id, token);
                        const fullName = [dataUser?.firstname, dataUser?.lastname]
                            .filter(Boolean)
                            .join(' ');
                        return [id, fullName] as const;
                    }),
                ),
                Promise.all(
                    distinctConsumerIds.map(async (id) => {
                        const dataEntity = await getEntityDetail(id, token);
                        return [id, dataEntity?.name ?? '-'] as const;
                    }),
                ),
            ]);

            const operatorNameMap = new Map(operatorEntries);
            const consumerNameMap = new Map(consumerEntries);

            const data = groupedRows.map(
                (row) =>
                    new PartnershipOperatorMap({
                        partnershipId: Number(row.partnership_id),
                        operatorId: row.operator_id,
                        consumerName: consumerNameMap.get(row.consumer_id),
                        operatorName: operatorNameMap.get(row.operator_id),
                    }),
            );

            return paginationUtils.formatPaginationResult(data, total, safeLimit, safePage);
        } catch (error) {
            console.error('Error retrieving Partnership OperatorMaps:', error);
            throw new Error('Error retrieving Partnership OperatorMaps');
        }
    }

    async getOperatorIdsByProviderAndConsumer(
        providerId: number,
        consumerId: number,
    ): Promise<string[]> {
        const rows = await sequelize.query(
            `
            SELECT DISTINCT pom.operator_id
            FROM partnership_operator_map pom
            INNER JOIN partnership p ON p.id = pom.partnership_id
            WHERE p.provider_id = :providerId
              AND p.consumer_id = :consumerId
              AND p.partnership_status = 'ACTIVE'
              AND p.deleted_at IS NULL
              AND pom.deleted_at IS NULL
            `,
            {
                replacements: { providerId, consumerId },
                type: QueryTypes.SELECT,
            },
        );
        return (rows as any[]).map((row) => row.operator_id);
    }

    async findPartnershipOperatorMapByCondition(
        whereClause: WhereOptions<any>,
    ): Promise<PartnershipOperatorMap | null> {
        const data: any = await checkExistingDataWithColumns(
            PartnershipOperatorMapModel,
            whereClause,
        );

        if (!data) {
            return null;
        }

        return new PartnershipOperatorMap({
            partnershipId: data.partnership_id,
            operatorId: data.operator_id,
        });
    }

    async getOperatorsFromOperatorMap(
        token: string,
        entityId: number,
    ): Promise<OperatorsSelectDTO[]> {
        try {
            // NOTE: `group: ['operator_id']` combined with a `required: true` include
            // does not reliably dedupe here — Sequelize implicitly pulls in the join's
            // key column(s) for object hydration, so the effective GROUP BY ends up
            // being (operator_id, partnership_id), letting an operator with multiple
            // partnerships show up once per partnership. Dedupe explicitly instead.
            const data: any = await PartnershipOperatorMapModel.findAll({
                attributes: ['operator_id'],
                include: [
                    {
                        model: PartnershipModel,
                        as: 'partnership',
                        attributes: [],
                        where: {
                            provider_id: entityId,
                        },
                        required: true,
                    },
                ],
            });

            const distinctOperatorIds: string[] = [
                ...new Set<string>(data.map((item: any) => item.get('operator_id') as string)),
            ].sort((a, b) => a.localeCompare(b));

            const dataOperator = await Promise.all(
                distinctOperatorIds.map(async (operatorId) => {
                    //get information entity
                    const dataUser = await getUsersDetail(operatorId.toString(), token);

                    const fullName = [dataUser?.firstname, dataUser?.lastname]
                        .filter(Boolean)
                        .join(' ')

                    return new OperatorsSelectDTO({
                        operatorId,
                        operatorName: fullName,
                    });
                }),
            );

            console.log('partnership retrieved successfully:', dataOperator);
            return dataOperator;
        } catch (error) {
            console.error('Error retrieving partnership:', error);
            throw new Error('Error retrieving partnership');
        }
    }
}
