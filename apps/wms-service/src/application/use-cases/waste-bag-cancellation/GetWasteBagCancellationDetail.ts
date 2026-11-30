import WasteBagCancellationRepository, {
  WasteBagCancellationAckStatus,
  WasteBagCancellationDetail,
  WasteBagCancellationDetailWithFacility,
} from '../../../domain/repositories/WasteBagCancellationRepository';
import { isSuperAdmin } from '../../../shared/utils/role';
import { WasteBagCancellationActorDTO } from '../../dtos/WasteBagCancellationDTO';

export const formatWasteBagCancellationDetail = (
  detail: WasteBagCancellationDetail,
  lang?: string,
) => {
  // Auto acknowledge hanya lewat cron, jadi status selalu sesuai isi DB.
  const isAutoAcknowledged = !!detail.isAutoAcknowledged;

  return {
    id: detail.id,
    wasteBagQrCodeId: detail.wasteBagQrCodeId,
    cancellationReason: detail.cancellationReason,
    note: detail.note ?? null,
    wasteCharacteristicName: detail.wasteCharacteristicName,
    wasteCharacteristicParentName: detail.wasteCharacteristicParentName,
    wasteTypeName: detail.wasteTypeName,
    wasteSourceName: detail.wasteSourceName,
    weightInKgs: detail.weightInKgsSnapshot ?? null,
    cancelledBy: { uuid: detail.cancelledBy, name: detail.cancelledByName },
    cancelledAt: detail.cancelledAt,
    // Auto ack tampil nama manager faskes; "Sistem" kalau faskes tidak punya manager.
    acknowledgedBy: detail.acknowledgedBy
      ? { uuid: detail.acknowledgedBy, name: detail.acknowledgedByName }
      : isAutoAcknowledged
        ? { uuid: null, name: lang === 'en' ? 'System' : 'Sistem' }
        : null,
    acknowledgedAt: detail.acknowledgedAt ?? null,
    isAutoAcknowledged,
    // Sama dengan filter `status` di riwayat (§4.7).
    status: (detail.acknowledgedAt
      ? 'ACKNOWLEDGED'
      : 'UNACKNOWLEDGED') as WasteBagCancellationAckStatus,
    correctedWasteBagQrCodeId: detail.correctedWasteBagQrCodeId,
    correctedAt: detail.correctedAt ?? null,
  };
};

/**
 * Super admin semua. Selain itu (semua role) hanya faskes entitas sendiri,
 * sama dengan riwayat §4.7 dan list waste-bag.
 */
const canViewCancellation = (
  actor: WasteBagCancellationActorDTO,
  detail: WasteBagCancellationDetailWithFacility,
): boolean => {
  if (actor.isSuperAdmin || isSuperAdmin(actor.role)) return true;
  return detail.healthcareFacilityId === Number(actor.entityId);
};

export default class GetWasteBagCancellationDetailUseCase {
  constructor(private readonly repo: WasteBagCancellationRepository) {}

  async execute(id: number, actor: WasteBagCancellationActorDTO, lang?: string) {
    const detail = await this.repo.getDetailById(id, lang);

    // Di luar akses diperlakukan sama dengan tidak ada.
    if (!detail || !canViewCancellation(actor, detail)) {
      return 'CANCELLATION_NOT_FOUND';
    }

    return {
      ...formatWasteBagCancellationDetail(detail, lang),
      healthcareFacility: { id: detail.healthcareFacilityId, name: detail.healthcareFacilityName },
    };
  }
}
