import { QueryTypes } from 'sequelize';
import SimrsRepository, {
  SimrsDailyAggregateRow,
  SimrsHealthcareFacility,
} from '../../../domain/repositories/SimrsRepository';
import EntitiesModel from '../models/EntitiesModel';
import { sequelize } from '../db.connection';

// "YYYY-MM-DD" + 1 day, computed in UTC so it doesn't depend on the server's timezone.
function nextDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
}

export default class SimrsRepositoryImpl implements SimrsRepository {
  async findHealthcareFacilityByCode(code: string): Promise<SimrsHealthcareFacility | null> {
    const entity = await EntitiesModel.findOne({
      where: { code, entity_type_name: 'healthcare_facility' },
      attributes: ['id', 'code', 'name'],
    });
    if (!entity) return null;
    return {
      id: entity.get('id') as number,
      code: entity.get('code') as string,
      name: (entity.get('name') as string) ?? null,
    };
  }

  async getDailyAggregate(
    entityId: number,
    startDate: string,
    endDate: string,
  ): Promise<SimrsDailyAggregateRow[]> {
    try {
      // created_at is stored in UTC; the waste date is its WIB (+07:00) calendar day. The range
      // filter converts the constants (not the column) so the
      // (healthcare_facility_id, created_at) index stays usable.
      const rows = await sequelize.query<Record<string, any>>(
        `
        SELECT
            DATE_FORMAT(CONVERT_TZ(wb.created_at, '+00:00', '+07:00'), '%Y-%m-%d') AS date,
            wt.id AS wasteTypeId,
            wt.name AS wasteTypeName,
            wg.id AS wasteGroupId,
            wg.name AS wasteGroupName,
            wch.id AS wasteCharacteristicId,
            wch.name AS wasteCharacteristicName,
            GROUP_CONCAT(DISTINCT wc.waste_code ORDER BY wc.waste_code SEPARATOR ', ') AS wasteCode,
            ws.id AS wasteSourceId,
            CASE
                WHEN ws.source_type = 'INTERNAL' THEN ws.internal_source_name
                WHEN ws.source_type = 'INTERNAL_TREATMENT' THEN ws.internal_treatment_name
                ELSE ws.external_healthcare_facility_name
            END AS wasteSourceName,
            ws.source_type AS wasteSourceType,
            COUNT(wb.id) AS totalTransactions,
            COALESCE(SUM(wb.weight_in_kgs), 0) AS totalWeight
        FROM waste_bag wb
        INNER JOIN waste_classification wc ON wc.id = wb.waste_classification_id
        INNER JOIN waste_hierarchy wt ON wt.id = wc.waste_type_id
        LEFT JOIN waste_hierarchy wg ON wg.id = wc.waste_group_id
        LEFT JOIN waste_hierarchy wch ON wch.id = wc.waste_characteristics_id
        LEFT JOIN waste_source ws ON ws.id = wb.waste_source_id
        WHERE wb.deleted_at IS NULL
            AND wb.healthcare_facility_id = :entityId
            AND wb.created_at >= CONVERT_TZ(:startDate, '+07:00', '+00:00')
            AND wb.created_at < CONVERT_TZ(:endDateExclusive, '+07:00', '+00:00')
        GROUP BY date, wt.id, wt.name, wg.id, wg.name, wch.id, wch.name,
            ws.id, ws.source_type, ws.internal_source_name, ws.internal_treatment_name,
            ws.external_healthcare_facility_name
        ORDER BY date, wt.id, wg.id, wch.id, ws.id
        `,
        {
          replacements: {
            entityId,
            startDate: `${startDate} 00:00:00`,
            endDateExclusive: `${nextDate(endDate)} 00:00:00`,
          },
          type: QueryTypes.SELECT,
        },
      );

      return rows.map((row) => ({
        date: String(row.date),
        wasteTypeId: Number(row.wasteTypeId),
        wasteTypeName: row.wasteTypeName ?? null,
        wasteGroupId: row.wasteGroupId === null ? null : Number(row.wasteGroupId),
        wasteGroupName: row.wasteGroupName ?? null,
        wasteCharacteristicId:
          row.wasteCharacteristicId === null ? null : Number(row.wasteCharacteristicId),
        wasteCharacteristicName: row.wasteCharacteristicName ?? null,
        wasteCode: row.wasteCode ?? null,
        wasteSourceId: row.wasteSourceId === null ? null : Number(row.wasteSourceId),
        wasteSourceName: row.wasteSourceName ?? null,
        wasteSourceType: row.wasteSourceType ?? null,
        totalTransactions: Number(row.totalTransactions),
        totalWeight: Number(row.totalWeight),
      }));
    } catch (error) {
      throw new Error(
        error instanceof Error
          ? `Error fetching SIMRS daily aggregate: ${error.message}`
          : 'Unknown error occurred while fetching SIMRS daily aggregate',
      );
    }
  }
}
