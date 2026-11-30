import i18next from 'i18next';
import { Op, QueryTypes } from 'sequelize';
import '../../../interfaces/http/middlewares/i18n';
import { authenticateDatabase, sequelize } from '../../../infrastructure/database/db.connection';
import WasteBagCancellationModel from '../../../infrastructure/database/models/WasteBagCancellationModel';
import { NotificationPublisher } from '../../../infrastructure/queue/rabbitmq/publishers/NotificationPublisher';
import { connectRabbitMQ } from '../../../infrastructure/queue/rabbitmq/rabbitmq';
import { NOTIFICATION_EVENT_TYPE } from '../../../shared/types/notificationHelper';
import { NOTIFICATION_MEDIA, NOTIFICATION_WORKER } from '../../../shared/types/notificationTypes';
import { AUTO_ACKNOWLEDGE_AGE_HOURS } from '../../../domain/entities/WasteBagCancellation';
import { formatTitleCase } from '../../../shared/utils/formating';

const NOTIF_LANG = process.env.NOTIF_LANG || 'id';
const LIMIT = Number(process.env.LIMIT_CRON_AUTO_ACK_WASTE_BAG_CANCELLATION || 500);
/** Role manager faskes (lihat isManager di shared/utils/role); dicek di users.role_id dan external_properties.role.id. */
const FACILITY_MANAGER_ROLES = 3;

interface PendingCancellation {
  id: number;
  waste_bag_qr_code_id: string;
  healthcare_facility_id: number;
  user_id: number | null;
  email: string | null;
  mobile_phone: string | null;
  province_id: number | null;
  regency_id: number | null;
  manager_uuid: string | null;
  manager_name: string | null;
}

/**
 * Ack sistem untuk pembatalan yang belum di-ack dan umurnya >= ageHours jam.
 * Mengembalikan jumlah pembatalan yang di-ack. Error dilempar ke pemanggil (CLI / API).
 */
export const autoAcknowledgeWasteBagCancellationScheduler = async (
  ageHours: number = AUTO_ACKNOWLEDGE_AGE_HOURS,
): Promise<number> => {
  try {
    const notif = new NotificationPublisher();
    await authenticateDatabase();
    await connectRabbitMQ();

    const cutoff = new Date(Date.now() - ageHours * 60 * 60 * 1000);
    let lastId = 0;
    let total = 0;

    while (true) {
      const rows = await sequelize.query<PendingCancellation>(
        `
        SELECT
          wbc.id,
          wbc.waste_bag_qr_code_id,
          wbc.healthcare_facility_id,
          -- Aktor notifikasi = user acknowledged_by (manager); fallback ke pembatal kalau faskes tanpa manager.
          CASE WHEN mg.id IS NOT NULL THEN mg.id ELSE u.id END AS user_id,
          CASE WHEN mg.id IS NOT NULL THEN mg.email ELSE u.email END AS email,
          CASE WHEN mg.id IS NOT NULL THEN mg.mobile_phone ELSE u.mobile_phone END AS mobile_phone,
          e.province_id,
          e.regency_id,
          mg.user_uuid AS manager_uuid,
          NULLIF(TRIM(CONCAT_WS(' ', mg.firstname, mg.lastname)), '') AS manager_name
        FROM waste_bag_cancellation wbc
        LEFT JOIN users u ON u.user_uuid = wbc.cancelled_by
        LEFT JOIN entities e ON e.id = wbc.healthcare_facility_id
        -- Manager faskes aktif yang paling awal dibuat.
        LEFT JOIN users mg ON mg.id = (
          SELECT m.id FROM users m
          WHERE m.entity_id = wbc.healthcare_facility_id
            AND m.role_id = :managerRoles
            AND JSON_UNQUOTE(JSON_EXTRACT(m.external_properties, '$.role.id')) = :managerRoles
            AND m.is_active = 1
            AND m.deleted_at IS NULL
          ORDER BY m.created_at ASC, m.id ASC
          LIMIT 1
        )
        WHERE wbc.acknowledged_at IS NULL
          AND wbc.cancelled_at <= :cutoff
          AND wbc.id > :lastId
        ORDER BY wbc.id
        LIMIT :limit
        `,
        {
          replacements: { cutoff, lastId, limit: LIMIT, managerRoles: FACILITY_MANAGER_ROLES },
          type: QueryTypes.SELECT,
        },
      );

      console.log(`== Waste bag cancellation batch after id ${lastId}`, rows.length);
      if (rows.length === 0) break;

      for (const row of rows) {
        lastId = row.id;

        // Sama dengan API acknowledge: hanya ack pertama yang tercatat.
        // acknowledged_by = manager faskes paling awal dibuat; NULL kalau faskes tanpa manager.
        const [affected] = await WasteBagCancellationModel.update(
          {
            acknowledgedBy: row.manager_uuid,
            acknowledgedAt: new Date(),
            isAutoAcknowledged: true,
          },
          { where: { id: row.id, acknowledgedAt: { [Op.is]: null } } },
        );
        if (affected === 0) continue;
        total++;

        try {
          const event = NOTIFICATION_EVENT_TYPE.WASTE_BAG_CANCELLATION_ACKNOWLEDGED;
          const data = {
            waste_bag_id: row.waste_bag_qr_code_id,
            // Faskes tanpa manager tetap tampil "Sistem".
            acknowledged_by_name: row.manager_name ? formatTitleCase(row.manager_name) : 'Sistem',
          };
          await notif.processNotification({
            user: {
              user_id: row.user_id as number,
              email: row.email as string,
              mobile_phone: row.mobile_phone ?? undefined,
              entity_id: row.healthcare_facility_id,
              province_id: row.province_id || null,
              regency_id: row.regency_id || null,
            },
            message: JSON.stringify(data),
            title: event.title,
            titleTranslation: i18next.t(event.title, { lng: NOTIF_LANG }),
            messageTranslation: i18next.t(event.type, { ...data, lng: NOTIF_LANG }),
            type: event.type,
            for_super_admin: true,
            for_admin: false,
            for_operator: true,
            action_url: `/api/v1/waste-bag-cancellation/${row.id}`,
            worker: NOTIFICATION_WORKER.FIREBASE,
            workerMedia: NOTIFICATION_MEDIA.FCM,
          });
        } catch (error) {
          console.error(`Error sending auto acknowledge notification for id ${row.id}:`, error);
        }
      }
    }

    console.log(`== DONE, auto acknowledged ${total} cancellation(s) aged >= ${ageHours} hours`);
    return total;
  } catch (error) {
    console.log('!!! Error in autoAcknowledgeWasteBagCancellationScheduler', error);
    throw error;
  }
};
