import { Op } from 'sequelize';
import { AuditTrilStoreService } from '../../../domain/services/AuditTrailingService';
import { logMessage } from '../../../shared/types/rabbitmq';
import { WasteBagAuditTrailModel } from '../models/WasteBagAuditTrailModel';
import WasteBagModel from '../models/WasteBagModel';
import { paginationUtils } from '../../../shared/utils/pagination';
import WasteBagAuditTrail from '../../../domain/entities/WasteBagAuditTrail';

/** Hanya kolom yang benar-benar dibutuhkan audit trail kalau caller tidak mengirimnya. */
type WasteBagStatusRow = {
    wasteBagQrCodeId: string;
    healthcareFacilityId: number;
    wasteStatus: string;
};

/**
 * Ambil healthcare facility + status untuk sekumpulan bag dalam satu query.
 * Dipakai sebagai fallback untuk caller yang belum mengirim kedua field itu di
 * metadata. Sebelumnya fallback-nya getWasteBagById, yang melakukan join 4
 * tabel tanpa batas attributes untuk setiap bag.
 */
async function fetchWasteBagStatuses(wasteBagIds: string[]): Promise<Map<string, WasteBagStatusRow>> {
    const rows = (await WasteBagModel.findAll({
        attributes: ['wasteBagQrCodeId', 'healthcareFacilityId', 'wasteStatus'],
        where: { wasteBagQrCodeId: { [Op.in]: wasteBagIds } },
        raw: true,
    })) as unknown as WasteBagStatusRow[];

    return new Map(rows.map((row) => [row.wasteBagQrCodeId, row]));
}

export default class WasteBagAuditTrailRepositoryImpl implements AuditTrilStoreService {
    /**
     * Susun satu baris audit trail. Bentuk kolomnya harus tetap sama untuk jalur
     * tunggal maupun batch supaya pembaca audit trail tidak melihat perbedaan.
     */
    private buildAuditTrailRow(
        payload: logMessage,
        wasteBagId: string,
        fallback?: WasteBagStatusRow,
    ) {
        const metadata = payload.metadata!;

        return {
            healthcare_facility_id:
                (metadata.healthcareFacilityId as number) ?? fallback!.healthcareFacilityId,
            waste_bag_id: wasteBagId,
            // Dual-write during the M2 expand/contract rollout (see
            // WMS_DB_Refactor_Priorities.pdf M2) — keep both columns in
            // sync until reads are cut over and waste_bag_id is dropped.
            waste_bag_qr_code: wasteBagId,
            event: payload.event as string,
            waste_bag_status: (metadata.wasteStatus as string) ?? fallback!.wasteStatus,
            transport_status: (metadata.transportStatus as string) ?? undefined,
            source: (metadata.source as string) ?? 'INTERNAL',
            remarks: payload.message as string,
            transporter_id: (metadata.transporterId as number) ?? undefined,
            updated_by: (metadata.updatedBy as string) ?? 'SYSTEM_GENERATED',
            third_party_provider_id: (metadata.thirdPartyProviderId as number) ?? undefined,
            is_group: (metadata.isGroup as boolean) ?? false,
            is_failed: (metadata.isFailed as boolean) ?? false,
        };
    }

    /** True kalau metadata sudah lengkap sehingga tidak perlu query waste_bag lagi. */
    private hasInlineStatus(payload: logMessage): boolean {
        return Boolean(payload.metadata!.healthcareFacilityId && payload.metadata!.wasteStatus);
    }

    async storeAuditTrail(payload: logMessage): Promise<void> {
        try {
            if (!payload.metadata || !payload.metadata.wasteBagId || !payload.event) {
                throw new Error('Invalid payload: Missing required metadata fields');
            }

            const wasteBagId = payload.metadata.wasteBagId as string;

            let fallback: WasteBagStatusRow | undefined;
            if (!this.hasInlineStatus(payload)) {
                fallback = (await fetchWasteBagStatuses([wasteBagId])).get(wasteBagId);
                if (!fallback) {
                    throw new Error(`Waste bag with ID ${wasteBagId} not found`);
                }
            }

            await WasteBagAuditTrailModel.create(
                this.buildAuditTrailRow(payload, wasteBagId, fallback),
            );
        } catch (error) {
            console.error('Error storing audit trail:', error);
            throw new Error(
                error instanceof Error
                    ? error.message
                    : 'An error occurred while storing audit trail',
            );
        }
    }

    /**
     * Jalur batch: satu pesan membawa banyak wasteBagIds, ditulis dengan satu
     * bulkCreate. Satu baris per bag, kolomnya identik dengan storeAuditTrail.
     */
    async storeAuditTrailBulk(payload: logMessage): Promise<void> {
        try {
            const wasteBagIds = payload.metadata?.wasteBagIds as string[] | undefined;

            if (!payload.metadata || !Array.isArray(wasteBagIds) || !payload.event) {
                throw new Error('Invalid payload: Missing required metadata fields');
            }

            if (wasteBagIds.length === 0) return;

            const needsLookup = !this.hasInlineStatus(payload);
            const fallbacks = needsLookup
                ? await fetchWasteBagStatuses(wasteBagIds)
                : new Map<string, WasteBagStatusRow>();

            const rows = wasteBagIds.map((wasteBagId) => {
                const fallback = fallbacks.get(wasteBagId);
                if (needsLookup && !fallback) {
                    throw new Error(`Waste bag with ID ${wasteBagId} not found`);
                }
                return this.buildAuditTrailRow(payload, wasteBagId, fallback);
            });

            await WasteBagAuditTrailModel.bulkCreate(rows);
        } catch (error) {
            console.error('Error storing audit trail in bulk:', error);
            throw new Error(
                error instanceof Error
                    ? error.message
                    : 'An error occurred while storing audit trail in bulk',
            );
        }
    }

    async getAllWasteBagAuditTrails(
        limit: number,
        page: number,
        search?: string,
        wasteBagId?: string,
        healthcareFacilityId?: string,
        transporterId?: string,
        thirdPartyProviderId?: string,
    ): Promise<{
        data: WasteBagAuditTrail[];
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
            const { count, rows } = await WasteBagAuditTrailModel.findAndCountAll({
                limit: safeLimit,
                offset: (safePage - 1) * safeLimit,
                order: [['created_at', 'ASC']],
                where: {
                    ...(wasteBagId && {
                        // Read from waste_bag_qr_code, falling back to
                        // waste_bag_id for any row a still-rolling-out old
                        // app instance wrote before it picked up the
                        // dual-write (see M2 expand/contract rollout).
                        [Op.or]: [
                            { waste_bag_qr_code: wasteBagId },
                            { waste_bag_id: wasteBagId },
                        ],
                    }),
                    ...(healthcareFacilityId && {
                        healthcare_facility_id: healthcareFacilityId,
                    }),
                    ...(transporterId && {
                        transporter_id: transporterId,
                    }),
                    ...(thirdPartyProviderId && {
                        third_party_provider_id: thirdPartyProviderId,
                    }),
                },
            });

            return paginationUtils.formatPaginationResult(
                await Promise.all(
                    rows.map(async (data: any) => {
                        // Kumpulkan semua teks yang perlu diterjemahkan
                        // const textsToTranslate = [
                        //     data.get('event'),
                        //     data.get('waste_bag_status'),
                        //     data.get('source'),
                        //     data.get('remarks'),
                        // ];

                        // // Lakukan terjemahan sekaligus (lebih efisien)
                        // const [
                        //     translatedEvent,
                        //     translatedStatus,
                        //     translatedSource,
                        //     translatedRemarks,
                        // ] = await translateMultiple(textsToTranslate, 'en', 'id');

                        return new WasteBagAuditTrail({
                            id: data.get('id'),
                            createdAt: data.get('created_at'),
                            updatedBy: data.get('updated_by'),
                            wasteBagId: data.get('waste_bag_qr_code') ?? data.get('waste_bag_id'),
                            event: data.get('event'),
                            wasteBagStatus: data.get('waste_bag_status'),
                            transportStatus: data.get('transport_status'),
                            healthcareFacilityId: data.get('healthcare_facility_id'),
                            transporterId: data.get('transporter_id'),
                            thirdPartyProviderId: data.get('third_party_provider_id'),
                            source: data.get('source'),
                            remarks: data.get('remarks'),
                            isGroup: data.get('is_group'),
                            isFailed: data.get('is_failed'),
                        });
                    }),
                ),
                Number(count),
                safeLimit,
                safePage,
            );
        } catch (error) {
            console.error('Error retrieving wastebag audit trail:', error);
            throw new Error('Error retrieving wastebag audit trail');
        }
    }
}
