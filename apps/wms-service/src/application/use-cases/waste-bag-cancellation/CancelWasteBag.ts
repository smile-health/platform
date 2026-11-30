import i18next from 'i18next';
import WasteBagCancellation from '../../../domain/entities/WasteBagCancellation';
import WasteBagCancellationRepository from '../../../domain/repositories/WasteBagCancellationRepository';
import { WasteStatusUpdateService } from '../../../domain/services/WasteStatusUpdateService';
import NotificationServiceRepository from '../../../domain/services/NotificationService';
import { NOTIFICATION_EVENT_TYPE } from '../../../shared/types/notificationHelper';
import { NOTIFICATION_MEDIA, NOTIFICATION_WORKER } from '../../../shared/types/notificationTypes';
import { formatTitleCase } from '../../../shared/utils/formating';
import { isOperator } from '../../../shared/utils/role';
import { toStoredDeletedQrCode } from '../../../shared/utils/deletedWasteBagEntry';
import {
  CancelWasteBagDTO,
  WasteBagCancellationActorDTO,
} from '../../dtos/WasteBagCancellationDTO';

const NOTIF_LANG = process.env.NOTIF_LANG || 'id';

const REASON_LABEL: Record<WasteBagCancellation['cancellationReason'], string> = {
  WRONG_WEIGHT: 'Kesalahan berat',
  WRONG_CHARACTERISTIC: 'Kesalahan karakteristik',
};

export default class CancelWasteBagUseCase {
  constructor(
    private readonly repo: WasteBagCancellationRepository,
    private readonly wasteStatusUpdateService: WasteStatusUpdateService,
    private readonly notificationService: NotificationServiceRepository,
  ) {}

  async execute(
    data: CancelWasteBagDTO,
    actor: WasteBagCancellationActorDTO,
  ): Promise<WasteBagCancellation | string> {
    if (!isOperator(actor.role)) return 'FORBIDDEN_ROLE';
    if (!actor.isHealthcareFacility) return 'FORBIDDEN_ENTITY_MISMATCH';

    const result = await this.repo.cancelWasteBag({
      wasteBagQrCodeId: data.wasteBagQrCodeId,
      healthcareFacilityId: actor.entityId,
      cancellationReason: data.cancellationReason,
      note: data.note ?? null,
      cancelledBy: actor.userUuid,
      deletedBy: actor.userId,
    });

    if (typeof result === 'string') return result;

    // Semua di bawah ini setelah commit; kegagalannya tidak membatalkan pembatalan.
    try {
      await this.repo.deleteScheduledEventsByWasteBag(result.wasteBagQrCodeId, actor.userId);
    } catch (error) {
      console.error('Error deleting scheduled events of cancelled waste bag:', error);
    }

    try {
      const remarks = [
        `Waste bag cancelled: ${REASON_LABEL[result.cancellationReason]}`,
        result.note ? `Catatan: ${result.note}` : null,
      ]
        .filter(Boolean)
        .join('. ');

      // healthcareFacilityId & wasteStatus wajib inline: kantong sudah terhapus,
      // audit trail tidak bisa mencarinya lagi.
      // WRONG_WEIGHT: event dicatat di QR terhapus (ditulis consumer setelah commit,
      // jadi tidak ikut soft delete) supaya tidak masuk riwayat kantong baru ber-QR sama.
      this.wasteStatusUpdateService.logInfo(remarks, 'WASTE_BAG_CANCELLED', {
        wasteBagId:
          result.cancellationReason === 'WRONG_WEIGHT'
            ? toStoredDeletedQrCode(result.wasteBagQrCodeId, result.wasteBagId)
            : result.wasteBagQrCodeId,
        healthcareFacilityId: result.healthcareFacilityId,
        wasteStatus: 'IN_TEMPORARY_STORAGE',
        updatedBy: actor.userUuid,
        user: actor.user,
        entity: actor.entity,
      });
    } catch (error) {
      console.error('Error publishing waste bag cancellation audit trail:', error);
    }

    try {
      const data = {
        waste_bag_id: result.wasteBagQrCodeId,
        cancelled_by_name: formatTitleCase(actor.name ?? ''),
        healthcare_facility_name: actor.entityName,
      };
      await this.notificationService.processNotification({
        user: {
          user_id: actor.user.id,
          email: actor.user.email,
          mobile_phone: actor.user.mobile_phone,
          entity_id: actor.entity.id,
          province_id: actor.entity.province_id || null,
          regency_id: actor.entity.regency_id || null,
          fcm_token: actor.user.fcm_token,
        },
        message: JSON.stringify(data),
        title: 'notification.waste_bag_cancelled.title',
        titleTranslation: i18next.t('notification.waste_bag_cancelled.title', { lng: NOTIF_LANG }),
        messageTranslation: i18next.t('notification.waste_bag_cancelled.message', {
          ...data,
          lng: NOTIF_LANG,
        }),
        type: NOTIFICATION_EVENT_TYPE.WASTE_BAG_CANCELLED.type,
        for_super_admin: true,
        for_admin: true,
        for_operator: false,
        action_url: `/api/v1/waste-bag-cancellation/${result.id}`,
        worker: NOTIFICATION_WORKER.FIREBASE,
        workerMedia: NOTIFICATION_MEDIA.FCM,
      });
    } catch (error) {
      console.error('Error sending waste bag cancellation notification:', error);
    }

    return result;
  }
}
