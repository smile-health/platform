import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    IN_APP_NOTIFICATION_QUEUE,
    NotificationPublisher,
} from '../../src/infrastructure/queue/rabbitmq/publishers/NotificationPublisher';
import {
    NOTIFICATION_MEDIA,
    NOTIFICATION_WORKER,
} from '../../src/shared/types/notificationTypes';

// In-app notifications go to the RabbitMQ queue core consumes
// (firebase_notifications) in core's NotificationPublishPayload shape, with
// readable title/message because core cannot translate WMS event keys.

function recorder() {
    const sent: { queue: string; body: any }[] = [];
    const send = async (queue: string, body: Buffer) => {
        sent.push({ queue, body: JSON.parse(body.toString()) });
    };
    return { sent, publisher: new NotificationPublisher(send) };
}

test('sendMultiNotification queues an in-app payload for core', async () => {
    const { sent, publisher } = recorder();

    await publisher.sendMultiNotification(
        { id: 42, email: 'op@x.id', mobile_phone: '0812', entity_id: 5 },
        { id: 7, province_id: 31, regency_id: '' },
        'Waste group G-1 has been moved into cold storage.',
        'Waste Moved to Cold Storage',
        'waste_bag.waste_bag_group_in_cold_storage',
        { forAdmin: true },
        { actionUrl: '/wms/id/waste', programId: 3 },
    );

    assert.equal(IN_APP_NOTIFICATION_QUEUE, 'firebase_notifications');
    assert.equal(sent.length, 1);
    assert.equal(sent[0].queue, 'firebase_notifications');
    assert.deepEqual(sent[0].body, {
        user: {
            user_id: 42,
            email: 'op@x.id',
            mobile_phone: '0812',
            entity_id: 7,
            province_id: 31,
            regency_id: null,
        },
        program_id: 3,
        patient_id: null,
        type: 'waste_bag.waste_bag_group_in_cold_storage',
        title: 'Waste Moved to Cold Storage',
        message: 'Waste group G-1 has been moved into cold storage.',
        action_url: '/wms/id/waste',
        download_url: null,
        media: 'fcm',
        worker: 'firebase_notifications',
        workerMedia: 'fcm',
    });
});

test('resolved translations win over i18n keys / raw JSON', async () => {
    const { sent, publisher } = recorder();

    await publisher.processNotification({
        user: { user_id: 9, email: 'a@b.c', entity_id: 3 },
        message: '{"waste_bag_id":"WB-1"}',
        title: 'notification.waste_bag_cancellation_acknowledged.title',
        titleTranslation: 'Waste Bag Cancellation Acknowledged',
        messageTranslation: 'Cancellation of waste bag WB-1 has been acknowledged.',
        type: 'notification.waste_bag_cancellation_acknowledged.message',
        for_super_admin: true,
        for_admin: false,
        for_operator: true,
        worker: NOTIFICATION_WORKER.FIREBASE,
        workerMedia: NOTIFICATION_MEDIA.FCM,
    });

    assert.equal(sent[0].body.title, 'Waste Bag Cancellation Acknowledged');
    assert.equal(
        sent[0].body.message,
        'Cancellation of waste bag WB-1 has been acknowledged.',
    );
});

test('email (not implemented) and incomplete payloads are skipped', async () => {
    const { sent, publisher } = recorder();

    await publisher.processNotification({
        user: { user_id: 1, email: 'a@b.c', entity_id: 2 },
        message: '',
        title: 'Recap',
        type: 'notification.inactive_entity.message',
        for_super_admin: false,
        for_admin: false,
        for_operator: false,
        worker: NOTIFICATION_WORKER.EMAIL,
        workerMedia: NOTIFICATION_MEDIA.EMAIL,
    });
    await publisher.publishNotification(NOTIFICATION_WORKER.FIREBASE, {
        user: { user_id: 1 },
        type: 'x',
    });

    assert.equal(sent.length, 0);
});

test('a broken queue never fails the caller', async () => {
    const publisher = new NotificationPublisher(async () => {
        throw new Error('channel closed');
    });

    await publisher.publishNotification(NOTIFICATION_WORKER.FIREBASE, {
        user: { user_id: 1, entity_id: 2 },
        type: 'x',
        title: 't',
        message: 'm',
    });
});
