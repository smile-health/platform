export interface SimrsHealthcareFacility {
  id: number;
  code: string;
  name: string | null;
}

import { SimrsWasteSourceType } from '../entities/SimrsDailyTransaction';

/** One row per (WIB date, waste type, group, characteristic, waste source). */
export interface SimrsDailyAggregateRow {
  date: string;
  wasteTypeId: number;
  wasteTypeName: string | null;
  wasteGroupId: number | null;
  wasteGroupName: string | null;
  wasteCharacteristicId: number | null;
  wasteCharacteristicName: string | null;
  wasteCode: string | null;
  wasteSourceId: number | null;
  wasteSourceName: string | null;
  wasteSourceType: SimrsWasteSourceType | null;
  totalTransactions: number;
  totalWeight: number;
}

export default interface SimrsRepository {
  findHealthcareFacilityByCode(code: string): Promise<SimrsHealthcareFacility | null>;
  /** startDate/endDate are inclusive WIB dates (YYYY-MM-DD). */
  getDailyAggregate(
    entityId: number,
    startDate: string,
    endDate: string,
  ): Promise<SimrsDailyAggregateRow[]>;
}
