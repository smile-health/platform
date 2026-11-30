import SimrsRepository, {
  SimrsDailyAggregateRow,
} from '../../../domain/repositories/SimrsRepository';
import {
  SimrsDailyAggregate,
  SimrsDay,
  SimrsTotals,
  SimrsWasteCharacteristicNode,
  SimrsWasteGroupNode,
  SimrsWasteTypeNode,
} from '../../../domain/entities/SimrsDailyTransaction';
import { isManager, isSuperAdmin } from '../../../shared/utils/role';
import {
  GetSimrsDailyTransactionsDTO,
  SimrsActorDTO,
} from '../../dtos/GetSimrsDailyTransactionsDTO';

export type SimrsErrorCode = 'FORBIDDEN_ROLE' | 'FORBIDDEN_FASYANKES' | 'FASYANKES_NOT_FOUND';

const round = (value: number, decimals: number): number => {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};

const emptyTotals = (): SimrsTotals => ({
  total_transactions: 0,
  total_weight: 0,
  total_weight_ton: 0,
});

// A characteristic spans several rows (one per waste source); merge their waste codes.
const mergeWasteCodes = (current: string | null, next: string | null): string | null => {
  const codes = new Set([current, next].flatMap((value) => (value ? value.split(', ') : [])));
  // Code-unit order, the same order a bare .sort() gives, so the merged string does not change.
  return codes.size ? [...codes].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)).join(', ') : null;
};

// Leaf weights are rounded first and parents are sums of their (rounded) children, so every
// parent total is exactly the sum of its children.
const addTo = (target: SimrsTotals, transactions: number, weight: number) => {
  target.total_transactions += transactions;
  target.total_weight = round(target.total_weight + weight, 3);
  target.total_weight_ton = round(target.total_weight / 1000, 6);
};

export default class GetSimrsDailyTransactionsUseCase {
  constructor(private readonly repo: SimrsRepository) {}

  async execute(
    actor: SimrsActorDTO,
    data: GetSimrsDailyTransactionsDTO,
  ): Promise<SimrsDailyAggregate | SimrsErrorCode> {
    const superAdmin = actor.isSuperAdmin || isSuperAdmin(actor.role);

    let entityId: number;
    if (superAdmin) {
      const facility = await this.repo.findHealthcareFacilityByCode(data.fasyankesCode);
      if (!facility) return 'FASYANKES_NOT_FOUND';
      entityId = facility.id;
    } else {
      if (!isManager(actor.role) && actor.role !== 'sanitarian') return 'FORBIDDEN_ROLE';
      // Manager/sanitarian are scoped to their own facility; a manager/sanitarian of a
      // non-facility entity (dinkes, transporter, ...) has no fasyankes at all. An unknown code
      // is reported as forbidden too, so the API doesn't reveal which other codes exist.
      if (
        !actor.isHealthcareFacility ||
        !actor.entityCode ||
        actor.entityCode !== data.fasyankesCode
      ) {
        return 'FORBIDDEN_FASYANKES';
      }
      entityId = actor.entityId;
    }

    const rows = await this.repo.getDailyAggregate(entityId, data.startDate, data.endDate);
    const days = this.buildDays(rows);

    const summary = { start_date: data.startDate, end_date: data.endDate, ...emptyTotals() };
    for (const day of days) addTo(summary, day.total_transactions, day.total_weight);

    return { fasyankes_code: data.fasyankesCode, weight_unit: 'kg', summary, days };
  }

  /** Rows arrive sorted by date, type, group, characteristic, source (see SimrsRepositoryImpl). */
  private buildDays(rows: SimrsDailyAggregateRow[]): SimrsDay[] {
    const days = new Map<string, SimrsDay>();
    const typeMaps = new Map<SimrsDay, Map<number, SimrsWasteTypeNode>>();
    const groupMaps = new Map<SimrsWasteTypeNode, Map<number | null, SimrsWasteGroupNode>>();
    const characteristicMaps = new Map<
      SimrsWasteGroupNode,
      Map<number | null, SimrsWasteCharacteristicNode>
    >();

    for (const row of rows) {
      const weight = round(row.totalWeight, 3);
      const transactions = row.totalTransactions;

      let day = days.get(row.date);
      if (!day) {
        day = { date: row.date, ...emptyTotals(), waste_types: [] };
        days.set(row.date, day);
        typeMaps.set(day, new Map());
      }

      const typeMap = typeMaps.get(day)!;
      let type = typeMap.get(row.wasteTypeId);
      if (!type) {
        type = { id: row.wasteTypeId, name: row.wasteTypeName, ...emptyTotals(), waste_groups: [] };
        typeMap.set(row.wasteTypeId, type);
        day.waste_types.push(type);
        groupMaps.set(type, new Map());
      }

      // A classification may have no group (characteristic directly under the type) or no
      // characteristic; those become nodes with id/name null so totals still add up.
      const groupMap = groupMaps.get(type)!;
      let group = groupMap.get(row.wasteGroupId);
      if (!group) {
        group = {
          id: row.wasteGroupId,
          name: row.wasteGroupName,
          ...emptyTotals(),
          waste_characteristics: [],
        };
        groupMap.set(row.wasteGroupId, group);
        type.waste_groups.push(group);
        characteristicMaps.set(group, new Map());
      }

      const characteristicMap = characteristicMaps.get(group)!;
      let characteristic = characteristicMap.get(row.wasteCharacteristicId);
      if (!characteristic) {
        characteristic = {
          id: row.wasteCharacteristicId,
          waste_code: null,
          name: row.wasteCharacteristicName,
          ...emptyTotals(),
          waste_sources: [],
        };
        characteristicMap.set(row.wasteCharacteristicId, characteristic);
        group.waste_characteristics.push(characteristic);
      }
      characteristic.waste_code = mergeWasteCodes(characteristic.waste_code, row.wasteCode);

      characteristic.waste_sources.push({
        id: row.wasteSourceId,
        name: row.wasteSourceName,
        source_type: row.wasteSourceType,
        total_transactions: transactions,
        total_weight: weight,
        total_weight_ton: round(weight / 1000, 6),
      });
      addTo(characteristic, transactions, weight);
      addTo(group, transactions, weight);
      addTo(type, transactions, weight);
      addTo(day, transactions, weight);
    }

    return [...days.values()];
  }
}
