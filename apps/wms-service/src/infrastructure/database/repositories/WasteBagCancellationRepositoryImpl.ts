import { Op, QueryTypes, Transaction } from 'sequelize';
import { sequelize } from '../db.connection';
import WasteBagModel from '../models/WasteBagModel';
import WasteClassificationModel from '../models/WasteClassificationModel';
import { ScheduledEventsModel } from '../models/ScheduledEvents';
import WasteBagCancellationModel from '../models/WasteBagCancellationModel';
import WasteBag from '../../../domain/entities/WasteBag';
import WasteBagCancellation from '../../../domain/entities/WasteBagCancellation';
import WasteBagCancellationRepository, {
  CancelWasteBagError,
  CancelWasteBagInput,
  PendingReInputFilter,
  PendingReInputWasteBag,
  ReInputWasteBagError,
  WasteBagCancellationDetailWithFacility,
  WasteBagCancellationHistoryFilter,
  WasteBagCancellationHistoryItem,
} from '../../../domain/repositories/WasteBagCancellationRepository';
import { paginationUtils, PaginationResult } from '../../../shared/utils/pagination';
import { mapRawRowToWasteBag } from './WasteBagRepositoryImpl';
import { toStoredDeletedQrCode } from '../../../shared/utils/deletedWasteBagEntry';

const toEntity = (model: WasteBagCancellationModel): WasteBagCancellation => {
  const plain = model.get({ plain: true });
  return new WasteBagCancellation({
    ...plain,
    id: Number(plain.id),
    wasteBagId: Number(plain.wasteBagId),
    healthcareFacilityId: Number(plain.healthcareFacilityId),
    weightInKgsSnapshot:
      plain.weightInKgsSnapshot != null ? Number(plain.weightInKgsSnapshot) : null,
    isAutoAcknowledged: Boolean(plain.isAutoAcknowledged),
  });
};

/**
 * Kantong batal yang masih perlu ditindaklanjuti, milik satu faskes. Dipakai list & count.
 * - Satu QR bisa dibatalkan berkali-kali (WRONG_WEIGHT membebaskan QR, lalu diinput & dibatalkan
 *   lagi dengan waste_bag_id baru): per (faskes, waste_bag_qr_code_id) hanya pembatalan
 *   terakhir (id terbesar) yang dipakai, apa pun reason-nya. Pembatalan yang lebih baru berarti
 *   sudah ada kantong baru dengan QR itu, jadi pembatalan lama sudah tuntas. Kalau dedup per
 *   reason, WRONG_WEIGHT lama tetap muncul setelah kantong penggantinya dibatalkan
 *   WRONG_CHARACTERISTIC (QR tampil dobel, dan muncul lagi setelah karakteristiknya dikoreksi).
 * - WRONG_CHARACTERISTIC: belum diinput ulang (corrected_at kosong).
 * - WRONG_WEIGHT: QR-nya belum diinput lagi, yaitu tidak ada waste_bag aktif (soft delete = tidak
 *   ada) dengan QR yang sama. Kantong lama (wbc.waste_bag_id) selalu soft delete & berganti QR
 *   `<qr>_deleted_<id>`, jadi kantong pengganti hanya bisa dikenali lewat QR.
 * Semua subquery lewat index (idx_wbc_hf_qr_reason, unique waste_bag_qr_code_id), jadi
 * waste_bag tidak di-scan.
 */
const PENDING_RE_INPUT_WHERE = `
    wbc.healthcare_facility_id = :healthcareFacilityId
    AND NOT EXISTS (
      SELECT 1 FROM waste_bag_cancellation newer
       WHERE newer.healthcare_facility_id = wbc.healthcare_facility_id
         AND newer.waste_bag_qr_code_id = wbc.waste_bag_qr_code_id
         AND newer.id > wbc.id
    )
    AND (
      (wbc.cancellation_reason = 'WRONG_CHARACTERISTIC' AND wbc.corrected_at IS NULL)
      OR (
        wbc.cancellation_reason = 'WRONG_WEIGHT'
        AND NOT EXISTS (
          SELECT 1 FROM waste_bag nb
           WHERE nb.waste_bag_qr_code_id = wbc.waste_bag_qr_code_id AND nb.deleted_at IS NULL
        )
      )
    )
`;

/** Filter opsional list & count di atas PENDING_RE_INPUT_WHERE. */
const pendingFilterSql = (filter: PendingReInputFilter) => {
  const conditions: string[] = [];
  const replacements: Record<string, unknown> = {};
  if (filter.search) {
    conditions.push('AND wbc.waste_bag_qr_code_id LIKE :search');
    replacements.search = `%${filter.search}%`;
  }
  if (filter.cancellationReason) {
    conditions.push('AND wbc.cancellation_reason = :cancellationReason');
    replacements.cancellationReason = filter.cancellationReason;
  }
  return { sql: conditions.join(' '), replacements };
};

/** Nama waste_hierarchy sesuai bahasa; name_en kosong jatuh ke name. */
const hierarchyNameSql = (alias: string, lang?: string) =>
  lang === 'en' ? `COALESCE(${alias}.name_en, ${alias}.name)` : `${alias}.name`;

/**
 * Jenis limbah (level 0) dari parent karakteristik (pwch).
 * Normalnya pwch = kelompok (level 1) sehingga naik satu level lagi; kalau karakteristik
 * langsung di bawah jenis, pwch sendiri sudah jenisnya.
 */
const WASTE_TYPE_JOIN = `LEFT JOIN waste_hierarchy wt
               ON wt.id = CASE WHEN pwch.level = 0 THEN pwch.id ELSE pwch.parent_hierarchy_id END`;

const userNameSql = (column: string) =>
  `(SELECT NULLIF(TRIM(CONCAT_WS(' ', u.firstname, u.lastname)), '')
      FROM users u WHERE u.user_uuid = ${column} LIMIT 1)`;

export default class WasteBagCancellationRepositoryImpl implements WasteBagCancellationRepository {
  async cancelWasteBag(
    input: CancelWasteBagInput,
  ): Promise<WasteBagCancellation | CancelWasteBagError> {
    return sequelize.transaction(async (transaction) => {
      const wasteBag = await WasteBagModel.findOne({
        attributes: [
          'id',
          'wasteBagQrCodeId',
          'healthcareFacilityId',
          'wasteStatus',
          'wasteTreatmentGroupId',
          'wasteClassificationId',
          'wasteSourceId',
          'weightInKgs',
        ],
        where: { wasteBagQrCodeId: input.wasteBagQrCodeId },
        lock: transaction.LOCK.UPDATE,
        transaction,
      });

      if (!wasteBag) return 'WASTE_BAG_NOT_FOUND';

      const bag = wasteBag.get({ plain: true });

      if (Number(bag.healthcareFacilityId) !== Number(input.healthcareFacilityId)) {
        return 'FORBIDDEN_ENTITY_MISMATCH';
      }
      if (bag.wasteStatus !== 'IN_TEMPORARY_STORAGE') return 'INVALID_WASTE_BAG_STATUS';
      if (bag.wasteTreatmentGroupId) return 'WASTE_BAG_ALREADY_GROUPED';

      const classification = await WasteClassificationModel.findByPk(bag.wasteClassificationId, {
        attributes: ['wasteCharacteristicsId'],
        transaction,
      });

      const created = await WasteBagCancellationModel.create(
        {
          wasteBagId: Number(bag.id),
          wasteBagQrCodeId: bag.wasteBagQrCodeId as string,
          healthcareFacilityId: Number(bag.healthcareFacilityId),
          cancellationReason: input.cancellationReason,
          note: input.note ?? null,
          wasteCharacteristicIdSnapshot: classification?.get('wasteCharacteristicsId') ?? null,
          wasteSourceIdSnapshot: bag.wasteSourceId ?? null,
          weightInKgsSnapshot: bag.weightInKgs ?? null,
          cancelledBy: input.cancelledBy,
          cancelledAt: new Date(),
        },
        { transaction },
      );

      // WRONG_WEIGHT: QR dibebaskan (`<qr>_deleted_<id>`) dan audit trail-nya di-soft-delete
      // supaya kantong bisa diinput ulang dengan QR yang sama dengan riwayat dari awal.
      // Cancellation tetap menyimpan QR asli.
      const freesQrCode = input.cancellationReason === 'WRONG_WEIGHT';
      await WasteBagModel.update(
        {
          deletedBy: input.deletedBy,
          ...(freesQrCode && {
            wasteBagQrCodeId: toStoredDeletedQrCode(bag.wasteBagQrCodeId as string, Number(bag.id)),
          }),
        },
        { where: { id: bag.id }, transaction },
      );
      if (freesQrCode) {
        await sequelize.query(
          `UPDATE waste_bag_audit_trail
              SET deleted_at = NOW(), deleted_by = :deletedBy
            WHERE waste_bag_id = :wasteBagQrCodeId AND deleted_at IS NULL`,
          {
            replacements: { deletedBy: input.deletedBy, wasteBagQrCodeId: bag.wasteBagQrCodeId },
            type: QueryTypes.UPDATE,
            transaction,
          },
        );
      }
      await WasteBagModel.destroy({ where: { id: bag.id }, transaction });

      return toEntity(created);
    });
  }

  async deleteScheduledEventsByWasteBag(
    wasteBagQrCodeId: string,
    deletedBy: number,
  ): Promise<void> {
    const where = { metadata: { [Op.like]: `%"wasteBagId":"${wasteBagQrCodeId}"%` } };
    await ScheduledEventsModel.update({ deletedBy }, { where });
    await ScheduledEventsModel.destroy({ where });
  }

  async getAllPendingReInput(
    healthcareFacilityId: number,
    filter: PendingReInputFilter,
    limit: number,
    page: number,
    lang?: string,
  ): Promise<PaginationResult<PendingReInputWasteBag>> {
    const { limit: safeLimit, page: safePage } = paginationUtils.sanitizePaginationParams({
      limit,
      page,
    });

    const { sql: filterSql, replacements: filterReplacements } = pendingFilterSql(filter);
    const replacements: Record<string, unknown> = { healthcareFacilityId, ...filterReplacements };

    const total = await this.countPending(replacements, filterSql);
    if (total === 0) {
      return { data: [], pagination: paginationUtils.calculatePagination(0, safeLimit, safePage) };
    }

    // Kolom sama dengan GET /api/v1/mobile/waste supaya format item sama.
    // name & nameEn hierarki sama-sama ikut bahasa; nameEn dipertahankan demi kompatibilitas FE.
    // waste_bag sengaja tidak difilter deleted_at: kantong batal memang sudah soft delete.
    // QR diambil dari wbc: kantong WRONG_WEIGHT sudah berganti QR `<qr>_deleted_<id>`.
    // Paginasi dulu di derived table `page` (hanya wbc + lookup index), baru join berat
    // untuk id di halaman ini saja.
    const rows = await sequelize.query(
      `SELECT
              wbc.id AS wbc__id, wbc.cancellation_reason AS wbc__cancellation_reason,
              wbc.note AS wbc__note, wbc.cancelled_at AS wbc__cancelled_at,
              wbc.waste_bag_qr_code_id AS waste_bag_qr_code_id,
              wb.id, wb.healthcare_facility_id, wb.created_at, wb.created_by, wb.updated_by,
              wb.is_disposed, wb.is_treated, wb.waste_source_id, wb.waste_classification_id,
              wb.scale_method, wb.weight_in_kgs, wb.waste_status,
              wb.owned_by, wb.waste_status_updated_at, wb.waste_status_updated_by,
              wb.transportation_status, wb.transportation_status_updated_at,
              wb.transportation_status_updated_by, wb.storage_start_timestamp,
              wb.scheduled_storage_end_datetime, wb.actual_storage_end_timestamp,
              wb.max_storage_hours, wb.min_storage_hours, wb.waste_treatment_group_id,
              wb.waste_transportation_group_id, wb.waste_treatment_external_group_id,
              wb.waste_transportation_external_group_id, wb.bin_number, wb.iot_method,
              wb.manifest_doc_number, wb.manifest_doc_path, wb.treatment_start_time,
              wb.treatment_end_time, wb.waste_group_ids, wb.treatment_location_id,
              ws.id AS ws__id,
              ws.healthcare_facility_id AS ws__healthcare_facility_id,
              ws.source_type AS ws__source_type,
              ws.internal_source_name AS ws__internal_source_name,
              ws.internal_treatment_name AS ws__internal_treatment_name,
              ws.external_healthcare_facility_id AS ws__external_healthcare_facility_id,
              ws.external_healthcare_facility_name AS ws__external_healthcare_facility_name,
              ws.is_active AS ws__is_active,
              ws.is_residue AS ws__is_residue,
              wc.id AS wc__id, wc.region_id AS wc__region_id,
              wc.effective_from AS wc__effective_from, wc.effective_to AS wc__effective_to,
              wc.waste_type_id AS wc__waste_type_id, wc.waste_group_id AS wc__waste_group_id,
              wc.waste_characteristics_id AS wc__waste_characteristics_id,
              wc.waste_code AS wc__waste_code, wc.waste_bag_color_code AS wc__waste_bag_color_code,
              wc.storage_rule_type AS wc__storage_rule_type,
              wc.use_cold_storage AS wc__use_cold_storage,
              wc.cold_storage_min_hours AS wc__cold_storage_min_hours,
              wc.cold_storage_max_hours AS wc__cold_storage_max_hours,
              wc.temp_storage_min_hours AS wc__temp_storage_min_hours,
              wc.temp_storage_max_hours AS wc__temp_storage_max_hours,
              wc.minimun_decay_day AS wc__minimun_decay_day,
              wc.storage_rule AS wc__storage_rule,
              wc.allow_healthcare_facility_treatment AS wc__allow_healthcare_facility_treatment,
              wc.is_active AS wc__is_active,
              wc.has_multiple_transporters AS wc__has_multiple_transporters,
              wc.treatment_method AS wc__treatment_method,
              wc.disposal_method AS wc__disposal_method,
              wc.allowed_vehicle_types AS wc__allowed_vehicle_types,
              wt.id AS wt__id, ${hierarchyNameSql('wt', lang)} AS wt__name,
              ${hierarchyNameSql('wt', lang)} AS wt__name_en,
              wt.parent_hierarchy_id AS wt__parent_hierarchy_id,
              wg.id AS wg__id, ${hierarchyNameSql('wg', lang)} AS wg__name,
              ${hierarchyNameSql('wg', lang)} AS wg__name_en,
              wg.parent_hierarchy_id AS wg__parent_hierarchy_id,
              wch.id AS wch__id, ${hierarchyNameSql('wch', lang)} AS wch__name,
              ${hierarchyNameSql('wch', lang)} AS wch__name_en,
              wch.is_residue AS wch__is_residue, wch.parent_hierarchy_id AS wch__parent_hierarchy_id
            FROM (
              SELECT wbc.id FROM waste_bag_cancellation wbc
               WHERE ${PENDING_RE_INPUT_WHERE} ${filterSql}
               ORDER BY wbc.cancelled_at DESC, wbc.id DESC
               LIMIT :limit OFFSET :offset
            ) page
            INNER JOIN waste_bag_cancellation wbc ON wbc.id = page.id
            INNER JOIN waste_bag wb ON wb.id = wbc.waste_bag_id
            LEFT JOIN waste_source ws ON ws.id = wb.waste_source_id
            LEFT JOIN waste_classification wc ON wc.id = wb.waste_classification_id
            LEFT JOIN waste_hierarchy wt ON wt.id = wc.waste_type_id
            LEFT JOIN waste_hierarchy wg ON wg.id = wc.waste_group_id
            LEFT JOIN waste_hierarchy wch ON wch.id = wc.waste_characteristics_id
            ORDER BY wbc.cancelled_at DESC, wbc.id DESC`,
      {
        replacements: { ...replacements, limit: safeLimit, offset: (safePage - 1) * safeLimit },
        type: QueryTypes.SELECT,
      },
    );

    return paginationUtils.formatPaginationResult(
      (rows as any[]).map(
        (row): PendingReInputWasteBag =>
          Object.assign(mapRawRowToWasteBag(row, []), {
            cancellation: {
              id: Number(row.wbc__id),
              cancellationReason: row.wbc__cancellation_reason,
              note: row.wbc__note ?? null,
              cancelledAt: row.wbc__cancelled_at,
            },
          }),
      ),
      total,
      safeLimit,
      safePage,
    );
  }

  async countPendingReInput(
    healthcareFacilityId: number,
    filter: PendingReInputFilter = {},
  ): Promise<number> {
    const { sql, replacements } = pendingFilterSql(filter);
    return this.countPending({ healthcareFacilityId, ...replacements }, sql);
  }

  private async countPending(
    replacements: Record<string, unknown>,
    filterSql: string,
  ): Promise<number> {
    const result = await sequelize.query<{ total: number }>(
      `SELECT COUNT(*) AS total FROM waste_bag_cancellation wbc
             WHERE ${PENDING_RE_INPUT_WHERE} ${filterSql}`,
      { replacements, type: QueryTypes.SELECT, plain: true },
    );
    return Number(result?.total ?? 0);
  }

  async getHistory(
    filter: WasteBagCancellationHistoryFilter,
    limit: number,
    page: number,
    lang?: string,
  ): Promise<PaginationResult<WasteBagCancellationHistoryItem>> {
    const { limit: safeLimit, page: safePage } = paginationUtils.sanitizePaginationParams({
      limit,
      page,
    });

    const replacements: Record<string, unknown> = {};
    const conditions: string[] = ['1 = 1'];

    if (filter.startDate) {
      conditions.push('wbc.cancelled_at >= :startDate');
      replacements.startDate = `${filter.startDate} 00:00:00.000`;
    }
    if (filter.endDate) {
      conditions.push('wbc.cancelled_at <= :endDate');
      replacements.endDate = `${filter.endDate} 23:59:59.999`;
    }
    if (filter.provinceId) {
      conditions.push('e.province_id = :provinceId');
      replacements.provinceId = filter.provinceId;
    }
    if (filter.regencyId) {
      conditions.push('e.regency_id = :regencyId');
      replacements.regencyId = filter.regencyId;
    }
    if (filter.healthcareFacilityId) {
      conditions.push('wbc.healthcare_facility_id = :healthcareFacilityId');
      replacements.healthcareFacilityId = filter.healthcareFacilityId;
    }
    if (filter.wasteBagQrCodeId) {
      conditions.push('wbc.waste_bag_qr_code_id LIKE :wasteBagQrCodeId');
      replacements.wasteBagQrCodeId = `%${filter.wasteBagQrCodeId}%`;
    }
    if (filter.status === 'ACKNOWLEDGED') {
      conditions.push('wbc.acknowledged_at IS NOT NULL');
    } else if (filter.status === 'UNACKNOWLEDGED') {
      conditions.push('wbc.acknowledged_at IS NULL');
    }

    const where = conditions.join(' AND ');
    const from = `FROM waste_bag_cancellation wbc
             LEFT JOIN entities e ON e.id = wbc.healthcare_facility_id`;

    const countResult = await sequelize.query<{ total: number }>(
      `SELECT COUNT(*) AS total ${from} WHERE ${where}`,
      { replacements, type: QueryTypes.SELECT, plain: true },
    );
    const total = Number(countResult?.total ?? 0);
    if (total === 0) {
      return { data: [], pagination: paginationUtils.calculatePagination(0, safeLimit, safePage) };
    }

    // Diajukan (belum di-acknowledge) di atas, pengajuan terlama dulu (antrean);
    // lalu Disetujui, pengajuan terbaru dulu.
    const rows = await sequelize.query<any>(
      `SELECT
               wbc.id, wbc.waste_bag_id AS wasteBagId,
               wbc.waste_bag_qr_code_id AS wasteBagQrCodeId,
               wbc.healthcare_facility_id AS healthcareFacilityId,
               e.name AS healthcareFacilityName,
               wbc.cancellation_reason AS cancellationReason, wbc.note,
               wbc.waste_characteristic_id_snapshot AS wasteCharacteristicIdSnapshot,
               wbc.waste_source_id_snapshot AS wasteSourceIdSnapshot,
               wbc.weight_in_kgs_snapshot AS weightInKgsSnapshot,
               wbc.cancelled_by AS cancelledBy, wbc.cancelled_at AS cancelledAt,
               wbc.acknowledged_by AS acknowledgedBy, wbc.acknowledged_at AS acknowledgedAt,
               wbc.is_auto_acknowledged AS isAutoAcknowledged,
               wbc.corrected_waste_bag_id AS correctedWasteBagId, wbc.corrected_at AS correctedAt,
               ${hierarchyNameSql('wch', lang)} AS wasteCharacteristicName,
               ${hierarchyNameSql('pwch', lang)} AS wasteCharacteristicParentName,
               ${hierarchyNameSql('wt', lang)} AS wasteTypeName,
               COALESCE(ws.internal_source_name, ws.external_healthcare_facility_name) AS wasteSourceName,
               ${userNameSql('wbc.cancelled_by')} AS cancelledByName,
               ${userNameSql('wbc.acknowledged_by')} AS acknowledgedByName,
               cwb.waste_bag_qr_code_id AS correctedWasteBagQrCodeId
             ${from}
             LEFT JOIN waste_hierarchy wch ON wch.id = wbc.waste_characteristic_id_snapshot
             LEFT JOIN waste_hierarchy pwch ON pwch.id = wch.parent_hierarchy_id
             ${WASTE_TYPE_JOIN}
             LEFT JOIN waste_source ws ON ws.id = wbc.waste_source_id_snapshot
             LEFT JOIN waste_bag cwb ON cwb.id = wbc.corrected_waste_bag_id
             WHERE ${where}
             ORDER BY CASE WHEN wbc.acknowledged_at IS NULL THEN 0 ELSE 1 END,
               CASE WHEN wbc.acknowledged_at IS NULL THEN wbc.cancelled_at END ASC,
               CASE WHEN wbc.acknowledged_at IS NULL THEN wbc.id END ASC,
               wbc.cancelled_at DESC, wbc.id DESC
             LIMIT :limit OFFSET :offset`,
      {
        replacements: { ...replacements, limit: safeLimit, offset: (safePage - 1) * safeLimit },
        type: QueryTypes.SELECT,
      },
    );

    const data = rows.map((row) =>
      Object.assign(
        new WasteBagCancellation({
          ...row,
          id: Number(row.id),
          wasteBagId: Number(row.wasteBagId),
          healthcareFacilityId: Number(row.healthcareFacilityId),
          weightInKgsSnapshot:
            row.weightInKgsSnapshot != null ? Number(row.weightInKgsSnapshot) : null,
          isAutoAcknowledged: Boolean(row.isAutoAcknowledged),
        }),
        {
          healthcareFacilityName: row.healthcareFacilityName ?? null,
          wasteCharacteristicName: row.wasteCharacteristicName ?? null,
          wasteCharacteristicParentName: row.wasteCharacteristicParentName ?? null,
          wasteTypeName: row.wasteTypeName ?? null,
          wasteSourceName: row.wasteSourceName ?? null,
          cancelledByName: row.cancelledByName ?? null,
          acknowledgedByName: row.acknowledgedByName ?? null,
          correctedWasteBagQrCodeId: row.correctedWasteBagQrCodeId ?? null,
        },
      ),
    );

    return paginationUtils.formatPaginationResult(data, total, safeLimit, safePage);
  }

  async getById(id: number): Promise<WasteBagCancellation | null> {
    const found = await WasteBagCancellationModel.findByPk(id);
    return found ? toEntity(found) : null;
  }

  async getDetailById(
    id: number,
    lang?: string,
  ): Promise<WasteBagCancellationDetailWithFacility | null> {
    const found = await WasteBagCancellationModel.findByPk(id);
    if (!found) return null;

    const extra = await sequelize.query<{
      wasteCharacteristicName: string | null;
      wasteCharacteristicParentName: string | null;
      wasteTypeName: string | null;
      wasteSourceName: string | null;
      cancelledByName: string | null;
      acknowledgedByName: string | null;
      correctedWasteBagQrCodeId: string | null;
      healthcareFacilityName: string | null;
      healthcareFacilityProvinceId: string | null;
      healthcareFacilityRegencyId: string | null;
    }>(
      `SELECT
               e.name AS healthcareFacilityName,
               e.province_id AS healthcareFacilityProvinceId,
               e.regency_id AS healthcareFacilityRegencyId,
               ${hierarchyNameSql('wch', lang)} AS wasteCharacteristicName,
               ${hierarchyNameSql('pwch', lang)} AS wasteCharacteristicParentName,
               ${hierarchyNameSql('wt', lang)} AS wasteTypeName,
               COALESCE(ws.internal_source_name, ws.external_healthcare_facility_name) AS wasteSourceName,
               ${userNameSql('wbc.cancelled_by')} AS cancelledByName,
               ${userNameSql('wbc.acknowledged_by')} AS acknowledgedByName,
               cwb.waste_bag_qr_code_id AS correctedWasteBagQrCodeId
             FROM waste_bag_cancellation wbc
             LEFT JOIN entities e ON e.id = wbc.healthcare_facility_id
             LEFT JOIN waste_hierarchy wch ON wch.id = wbc.waste_characteristic_id_snapshot
             LEFT JOIN waste_hierarchy pwch ON pwch.id = wch.parent_hierarchy_id
             ${WASTE_TYPE_JOIN}
             LEFT JOIN waste_source ws ON ws.id = wbc.waste_source_id_snapshot
             LEFT JOIN waste_bag cwb ON cwb.id = wbc.corrected_waste_bag_id
             WHERE wbc.id = :id`,
      { replacements: { id }, type: QueryTypes.SELECT, plain: true },
    );

    return Object.assign(toEntity(found), {
      wasteCharacteristicName: extra?.wasteCharacteristicName ?? null,
      wasteCharacteristicParentName: extra?.wasteCharacteristicParentName ?? null,
      wasteTypeName: extra?.wasteTypeName ?? null,
      wasteSourceName: extra?.wasteSourceName ?? null,
      cancelledByName: extra?.cancelledByName ?? null,
      acknowledgedByName: extra?.acknowledgedByName ?? null,
      correctedWasteBagQrCodeId: extra?.correctedWasteBagQrCodeId ?? null,
      healthcareFacilityName: extra?.healthcareFacilityName ?? null,
      healthcareFacilityProvinceId:
        extra?.healthcareFacilityProvinceId != null
          ? String(extra.healthcareFacilityProvinceId)
          : null,
      healthcareFacilityRegencyId:
        extra?.healthcareFacilityRegencyId != null
          ? String(extra.healthcareFacilityRegencyId)
          : null,
    });
  }

  async getUserName(userUuid: string): Promise<string | null> {
    const result = await sequelize.query<{ name: string | null }>(
      `SELECT ${userNameSql(':userUuid')} AS name`,
      { replacements: { userUuid }, type: QueryTypes.SELECT, plain: true },
    );
    return result?.name ?? null;
  }

  async acknowledge(id: number, acknowledgedBy: string): Promise<void> {
    // Hanya ack pertama yang tercatat; ack ulang tidak menimpa.
    await WasteBagCancellationModel.update(
      { acknowledgedBy, acknowledgedAt: new Date() },
      { where: { id, acknowledgedAt: { [Op.is]: null } } },
    );
  }

  async isQrCodeUsed(wasteBagQrCodeId: string): Promise<boolean> {
    const count = await WasteBagModel.count({ where: { wasteBagQrCodeId }, paranoid: false });
    return count > 0;
  }

  async findLatestWrongWeightSnapshotKg(
    healthcareFacilityId: number,
    wasteBagQrCodeId: string,
  ): Promise<number | null> {
    // Jalan di setiap create kantong QR baru: lewat index idx_wbc_hf_qr_reason (faskes, QR,
    // reason) dan hanya ambil kolom berat.
    const found = await WasteBagCancellationModel.findOne({
      attributes: ['weightInKgsSnapshot'],
      where: { healthcareFacilityId, wasteBagQrCodeId, cancellationReason: 'WRONG_WEIGHT' },
      order: [['id', 'DESC']],
    });
    const weight = found?.get('weightInKgsSnapshot');
    return weight === null || weight === undefined ? null : Number(weight);
  }

  async findLatestByQrCode(
    healthcareFacilityId: number,
    wasteBagQrCodeId: string,
  ): Promise<WasteBagCancellation | null> {
    // Lewat prefix index idx_wbc_hf_qr_reason (faskes, QR).
    const found = await WasteBagCancellationModel.findOne({
      where: { healthcareFacilityId, wasteBagQrCodeId },
      order: [['id', 'DESC']],
    });
    return found ? toEntity(found) : null;
  }

  async reInputWasteBag(
    previousWasteBagQrCodeId: string,
    healthcareFacilityId: number,
    createNewBag: (
      transaction: Transaction,
      cancellation: WasteBagCancellation,
    ) => Promise<WasteBag | string>,
  ): Promise<
    { cancellation: WasteBagCancellation; wasteBag: WasteBag } | ReInputWasteBagError | string
  > {
    // Cari id dulu tanpa lock, lalu lock lewat primary key supaya tidak
    // mengunci baris lain (waste_bag_qr_code_id tidak di-index).
    const target = await WasteBagCancellationModel.findOne({
      attributes: ['id'],
      where: { wasteBagQrCodeId: previousWasteBagQrCodeId },
      order: [['id', 'DESC']],
    });
    if (!target) return 'PREVIOUS_WASTE_BAG_NOT_CANCELLED';

    const transaction = await sequelize.transaction();
    try {
      const locked = await WasteBagCancellationModel.findByPk(target.get('id') as number, {
        lock: transaction.LOCK.UPDATE,
        transaction,
      });

      const fail = async (code: string) => {
        await transaction.rollback();
        return code;
      };

      if (!locked) return await fail('PREVIOUS_WASTE_BAG_NOT_CANCELLED');

      const cancellation = toEntity(locked);
      if (cancellation.cancellationReason !== 'WRONG_CHARACTERISTIC') {
        return await fail('PREVIOUS_WASTE_BAG_NOT_CANCELLED');
      }
      if (cancellation.healthcareFacilityId !== Number(healthcareFacilityId)) {
        return await fail('FORBIDDEN_ENTITY_MISMATCH');
      }
      if (cancellation.correctedWasteBagId || cancellation.correctedAt) {
        return await fail('PREVIOUS_WASTE_BAG_ALREADY_CORRECTED');
      }

      const wasteBag = await createNewBag(transaction, cancellation);
      if (typeof wasteBag === 'string') return await fail(wasteBag);

      const correctedAt = new Date();
      await locked.update(
        { correctedWasteBagId: Number(wasteBag.id), correctedAt },
        { transaction },
      );
      await transaction.commit();

      cancellation.correctedWasteBagId = Number(wasteBag.id);
      cancellation.correctedAt = correctedAt;
      return { cancellation, wasteBag };
    } catch (error) {
      await transaction.rollback().catch(() => undefined);
      throw error;
    }
  }
}
