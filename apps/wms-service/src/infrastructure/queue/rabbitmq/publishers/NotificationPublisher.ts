import {
    NotificationPayload,
    NOTIFICATION_WORKER,
    NOTIFICATION_MEDIA,
} from '../../../../shared/types/notificationTypes';
import NotificationServiceRepository from '../../../../domain/services/NotificationService';
import { perfScope } from '../../../../shared/utils/perf';

// SMILE Health in-app notifications: wms-service puts the payload on the same
// RabbitMQ queue the SMILE backends use (`firebase_notifications`). Core's
// in-app notification worker stores it in the notification database and the
// web bell/notification page read it back from core's /notifications API.
//
// Core cannot translate WMS event keys, so title/message are stored as
// readable text: `titleTranslation` / `messageTranslation` when the use case
// resolved them, otherwise the raw title/message (already plain text).
//
// Only the in-app channel exists. Email/WhatsApp/push are not implemented and
// are logged and skipped, so no queue fills up without a consumer.
export const IN_APP_NOTIFICATION_QUEUE: string = NOTIFICATION_WORKER.FIREBASE;

export type QueueSender = (queue: string, body: Buffer) => Promise<void>;

// The API process connects at boot (bootstrap) and every scheduler calls
// connectRabbitMQ() before publishing, so the channel is already open here.
// Loaded lazily so importing this publisher does not pull in the consumers.
const sendToQueue: QueueSender = async (queue, body) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getChannel } = require('../rabbitmq') as typeof import('../rabbitmq');
    const channel = getChannel();
    await channel.assertQueue(queue, { durable: true });
    channel.sendToQueue(queue, body, { persistent: true });
    await channel.waitForConfirms();
};

type InAppPayload = Partial<NotificationPayload> & {
    user?: Partial<NotificationPayload['user']>;
    event_code?: string;
};

/** Shapes a WMS payload like core's NotificationPublishPayload. */
export const toInAppMessage = (payload: InAppPayload) => {
    const user: Partial<NotificationPayload['user']> = payload.user ?? {};
    return {
        user: {
            user_id: user.user_id,
            email: user.email,
            mobile_phone: user.mobile_phone,
            entity_id: user.entity_id,
            province_id: user.province_id ?? null,
            regency_id: user.regency_id ?? null,
        },
        program_id: payload.program_id ?? null,
        patient_id: payload.patient_id ?? null,
        event_code: payload.event_code,
        type: payload.type,
        title: payload.titleTranslation || payload.title || '',
        message: payload.messageTranslation || payload.message || '',
        action_url: payload.action_url ?? null,
        download_url: payload.download_url ?? null,
        media: NOTIFICATION_MEDIA.FCM,
        worker: IN_APP_NOTIFICATION_QUEUE,
        workerMedia: NOTIFICATION_MEDIA.FCM,
    };
};

export class NotificationPublisher implements NotificationServiceRepository {
    constructor(private readonly send: QueueSender = sendToQueue) {}

    async processNotification(payload: NotificationPayload): Promise<void> {
        await this.publishNotification(payload.worker, payload);
    }

    async publishNotification<T>(worker: string, payload: T): Promise<void> {
        const perf = perfScope('notif');
        const data = payload as unknown as InAppPayload;

        if (worker !== IN_APP_NOTIFICATION_QUEUE) {
            console.info(
                `[notification] channel "${worker}" not implemented, skipped (type ${data?.type})`,
            );
            return;
        }

        if (data?.user?.user_id == null || !data.user.entity_id || !data.type) {
            console.warn('[notification] payload without user_id/entity_id/type, skipped');
            return;
        }

        try {
            await this.send(
                IN_APP_NOTIFICATION_QUEUE,
                Buffer.from(JSON.stringify(toInAppMessage(data))),
            );
        } catch (error) {
            // A notification must never fail the business action that raised it.
            console.error('[notification] failed to queue in-app notification:', error);
        }
        perf.mark('publish');
    }

    async sendMultiNotification(
        user: any,
        entity: any,
        message: string,
        title: string,
        type: string,
        sendTo?: {
            forSuperAdmin?: boolean;
            forAdmin?: boolean;
            forOperator?: boolean;
        },
        options?: {
            downloadUrl?: string;
            actionUrl?: string;
            patientId?: number | null;
            programId?: number | null;
        },
    ): Promise<void> {
        const payload: NotificationPayload = {
            user: {
                user_id: user.id,
                email: user.email,
                mobile_phone: user.mobile_phone,
                fcm_token: user.fcm_token,
                entity_id: entity.id || user.entity_id,
                province_id: entity.province_id
                    ? entity.province_id === ''
                        ? null
                        : entity.province_id
                    : null,
                regency_id: entity.regency_id
                    ? entity.regency_id === ''
                        ? null
                        : entity.regency_id
                    : null,
            },
            message,
            title,
            type,
            for_super_admin: sendTo?.forSuperAdmin ?? false,
            for_admin: sendTo?.forAdmin ?? false,
            for_operator: sendTo?.forOperator ?? false,
            download_url: options?.downloadUrl,
            action_url: options?.actionUrl,
            worker: NOTIFICATION_WORKER.FIREBASE,
            workerMedia: NOTIFICATION_MEDIA.FCM,
            patient_id: options?.patientId,
            program_id: options?.programId,
        };

        await this.processNotification(payload);
    }
}
