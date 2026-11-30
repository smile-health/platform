import i18next from 'i18next';
import WasteBagCancellationRepository from '../../../domain/repositories/WasteBagCancellationRepository';
import NotificationServiceRepository from '../../../domain/services/NotificationService';
import { NOTIFICATION_EVENT_TYPE } from '../../../shared/types/notificationHelper';
import { NOTIFICATION_MEDIA, NOTIFICATION_WORKER } from '../../../shared/types/notificationTypes';
import { formatTitleCase } from '../../../shared/utils/formating';
import { isAdmin, isSuperAdmin } from '../../../shared/utils/role';
import { WasteBagCancellationActorDTO } from '../../dtos/WasteBagCancellationDTO';
import { formatWasteBagCancellationDetail } from './GetWasteBagCancellationDetail';

const NOTIF_LANG = process.env.NOTIF_LANG || 'id';

export default class AcknowledgeWasteBagCancellationUseCase {
  constructor(
    private readonly repo: WasteBagCancellationRepository,
    private readonly notificationService: NotificationServiceRepository,
  ) {}

  async execute(
    id: number,
    actor: WasteBagCancellationActorDTO,
    lang?: string,
  ): Promise<ReturnType<typeof formatWasteBagCancellationDetail> | string> {
    // Sama dengan persetujuan penimbangan manual: super admin (semua faskes),
    // admin/manager faskes (faskes sendiri).
    const superAdmin = actor.isSuperAdmin || isSuperAdmin(actor.role);
    if (!superAdmin && !isAdmin(actor.role)) return 'FORBIDDEN_ROLE';

    const cancellation = await this.repo.getById(id);
    if (!cancellation) return 'CANCELLATION_NOT_FOUND';

    if (
      !superAdmin &&
      (!actor.isHealthcareFacility || cancellation.healthcareFacilityId !== Number(actor.entityId))
    ) {
      return 'FORBIDDEN_ENTITY_MISMATCH';
    }

    if (cancellation.isAutoAcknowledged) return 'ACKNOWLEDGE_EXPIRED';

    // Sudah di-ack tetap sukses, tanpa menimpa ack pertama.
    const isFirstAck = !cancellation.acknowledgedAt;
    if (isFirstAck) await this.repo.acknowledge(id, actor.userUuid);

    const detail = await this.repo.getDetailById(id, lang);

    if (isFirstAck) {
      // Notif hanya saat ack pertama; kegagalannya tidak membatalkan ack.
      try {
        const event = NOTIFICATION_EVENT_TYPE.WASTE_BAG_CANCELLATION_ACKNOWLEDGED;
        const data = {
          waste_bag_id: cancellation.wasteBagQrCodeId,
          acknowledged_by_name: formatTitleCase(actor.name ?? ''),
        };
        // Entitas = faskes kantong, bukan entitas actor (super admin bukan entitas faskes).
        await this.notificationService.processNotification({
          user: {
            user_id: actor.user.id,
            email: actor.user.email,
            mobile_phone: actor.user.mobile_phone,
            entity_id: cancellation.healthcareFacilityId,
            province_id: Number(detail?.healthcareFacilityProvinceId) || null,
            regency_id: Number(detail?.healthcareFacilityRegencyId) || null,
            fcm_token: actor.user.fcm_token,
          },
          message: JSON.stringify(data),
          title: event.title,
          titleTranslation: i18next.t(event.title, { lng: NOTIF_LANG }),
          messageTranslation: i18next.t(event.type, { ...data, lng: NOTIF_LANG }),
          type: event.type,
          for_super_admin: true,
          for_admin: false,
          for_operator: true,
          action_url: `/api/v1/waste-bag-cancellation/${id}`,
          worker: NOTIFICATION_WORKER.FIREBASE,
          workerMedia: NOTIFICATION_MEDIA.FCM,
        });
      } catch (error) {
        console.error('Error sending waste bag cancellation acknowledged notification:', error);
      }
    }

    return formatWasteBagCancellationDetail(detail!, lang);
  }
}
