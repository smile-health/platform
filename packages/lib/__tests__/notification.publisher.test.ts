import { describe, expect, test } from "bun:test";
import {
  IN_APP_NOTIFICATION_QUEUE,
  isInAppNotificationPayload,
  NOTIFICATION_WORKER,
} from "../rabbitmq/notification";
import { Publisher } from "../rabbitmq/publisher";

class FakeChannel {
  asserted: { queue: string; options: unknown }[] = [];
  sent: { queue: string; body: any; options: unknown }[] = [];
  on() {}
  async assertQueue(queue: string, options: unknown) {
    this.asserted.push({ queue, options });
  }
  sendToQueue(queue: string, content: Buffer, options: unknown) {
    this.sent.push({ queue, body: JSON.parse(content.toString()), options });
    return true;
  }
}

const setup = () => {
  const channel = new FakeChannel();
  const publisher = new Publisher(
    async () => ({ createChannel: async () => channel }) as never
  );
  return { channel, publisher };
};

const payload = {
  user: { user_id: 42, entity_id: 7, province_id: 31, regency_id: null },
  event_code: "AbCdE12345",
  type: "less-stock",
  title: "notification.title.less_stock",
  message: 'notification.message.less_stock, {"current_stock":"5"}',
  titleTranslation: "Stok kurang",
  messageTranslation: "Stok tinggal 5",
};

describe("Publisher.publishNotification (in-app)", () => {
  test("queues the payload on the durable in-app queue", async () => {
    const { channel, publisher } = setup();

    await publisher.publishNotification(
      undefined,
      NOTIFICATION_WORKER.FIREBASE,
      payload
    );

    expect(IN_APP_NOTIFICATION_QUEUE).toBe("firebase_notifications");
    expect(channel.asserted).toEqual([
      { queue: "firebase_notifications", options: { durable: true } },
    ]);
    expect(channel.sent).toHaveLength(1);
    expect(channel.sent[0].queue).toBe("firebase_notifications");
    expect(channel.sent[0].options).toEqual({ persistent: true });
    expect(channel.sent[0].body).toMatchObject({
      ...payload,
      worker: "firebase_notifications",
    });
  });

  test("keeps titleTranslation/messageTranslation for the in-app row", async () => {
    const { channel, publisher } = setup();

    await publisher.publishNotification(undefined, "firebase_notifications", payload);

    expect(channel.sent[0].body.titleTranslation).toBe("Stok kurang");
    expect(channel.sent[0].body.messageTranslation).toBe("Stok tinggal 5");
  });

  test("other channels are not implemented: still stored in-app only", async () => {
    const { channel, publisher } = setup();

    await publisher.publishNotification(
      undefined,
      NOTIFICATION_WORKER.WHATSAPP,
      { ...payload, worker: NOTIFICATION_WORKER.WHATSAPP }
    );

    expect(channel.sent).toHaveLength(1);
    expect(channel.sent[0].queue).toBe("firebase_notifications");
    expect(channel.sent[0].body.worker).toBe("firebase_notifications");
  });

  test("payloads without a target user are skipped, nothing is queued", async () => {
    const { channel, publisher } = setup();

    await publisher.publishNotification(undefined, "http_worker", {
      url: "http://main/notifications/stock-back-to-normal",
    });
    await publisher.publishNotification(undefined, "firebase_notifications", {
      user: { entity_id: 1 },
      type: "less-stock",
    });

    expect(channel.sent).toHaveLength(0);
    expect(channel.asserted).toHaveLength(0);
  });
});

describe("isInAppNotificationPayload", () => {
  test("needs user.user_id and type", () => {
    expect(isInAppNotificationPayload(payload)).toBe(true);
    expect(isInAppNotificationPayload({ ...payload, type: "" })).toBe(false);
    expect(isInAppNotificationPayload({ type: "x", user: { user_id: "" } })).toBe(
      false
    );
    expect(isInAppNotificationPayload(undefined)).toBe(false);
  });
});
