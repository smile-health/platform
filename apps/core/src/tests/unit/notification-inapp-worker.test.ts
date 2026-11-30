import {
  buildInAppNotificationRow,
  InAppNotificationRow,
  InAppNotificationStore,
  NotificationInAppWorker,
  resolveStoredText,
} from "@/modules/notification/notification.worker.js"
import { describe, expect, it, vi } from "vitest"

const KEYS = new Set([
  "notification.title.less_stock",
  "notification.message.less_stock",
])
const isTranslatable = (key: string) => KEYS.has(key)

class MemoryStore implements InAppNotificationStore {
  rows: InAppNotificationRow[] = []
  async exists(eventCode: string, userId: number, type: string) {
    return this.rows.some(
      (r) =>
        r.event_code === eventCode && r.user_id === userId && r.type === type
    )
  }
  async insert(row: InAppNotificationRow) {
    this.rows.push(row)
  }
}

const mainPayload = {
  user: {
    user_id: 42,
    email: "a@b.c",
    mobile_phone: "0812",
    fcm_token: "tok",
    entity_id: 7,
    province_id: 31,
    regency_id: "3171",
  },
  program_id: 1,
  event_code: "AbCdE12345",
  type: "less-stock",
  title: "notification.title.less_stock",
  message:
    'notification.message.less_stock, {"material_name":"BCG","current_stock":"5"}',
  titleTranslation: "Stok kurang",
  messageTranslation: "Stok BCG tinggal 5",
  media: "whatsapp",
  worker: "whatsapp-notifications",
}

const newWorker = (store: InAppNotificationStore) =>
  new NotificationInAppWorker(
    async () => {
      throw new Error("no connection in unit tests")
    },
    store,
    isTranslatable,
    "firebase_notifications",
    async () => {}
  )

describe("buildInAppNotificationRow", () => {
  it("maps a main/core payload to an fcm row and keeps i18n keys", () => {
    const now = new Date("2026-11-30T00:00:00Z")
    const row = buildInAppNotificationRow(mainPayload, isTranslatable, now)

    expect(row).toEqual({
      user_id: 42,
      entity_id: 7,
      province_id: 31,
      regency_id: 3171,
      program_id: 1,
      patient_id: null,
      media: "fcm",
      type: "less-stock",
      title: "notification.title.less_stock",
      message: mainPayload.message,
      action_url: null,
      download_url: null,
      event_code: "AbCdE12345",
      mobile_phone: "0812",
      read_at: null,
      created_at: now,
      updated_at: now,
    })
  })

  it("stores the resolved text when the key is unknown to core (WMS)", () => {
    const row = buildInAppNotificationRow(
      {
        user: { user_id: 9, entity_id: 3 },
        type: "notification.waste_bag_cancellation_acknowledged.message",
        title: "notification.waste_bag_cancellation_acknowledged.title",
        message: '{"waste_bag_id":"WB-1"}',
        titleTranslation: "Waste Bag Cancellation Acknowledged",
        messageTranslation: "Cancellation of waste bag WB-1 was acknowledged.",
      },
      isTranslatable
    )

    expect(row?.title).toBe("Waste Bag Cancellation Acknowledged")
    expect(row?.message).toBe(
      "Cancellation of waste bag WB-1 was acknowledged."
    )
    expect(row?.province_id).toBeNull()
  })

  it("keeps plain text when there is no translation", () => {
    expect(resolveStoredText("Partnership Expired", undefined, isTranslatable))
      .toBe("Partnership Expired")
    expect(resolveStoredText("", "", isTranslatable)).toBeNull()
  })

  it("truncates event_code to the VARCHAR(10) column", () => {
    const row = buildInAppNotificationRow(
      { ...mainPayload, event_code: "ABCDEFGHIJKLMNOP" },
      isTranslatable
    )
    expect(row?.event_code).toBe("ABCDEFGHIJ")
  })

  it("returns null without user, entity or type", () => {
    expect(
      buildInAppNotificationRow({ type: "x", user: {} }, isTranslatable)
    ).toBeNull()
    expect(
      buildInAppNotificationRow({ user: { user_id: 1, entity_id: 2 } }, isTranslatable)
    ).toBeNull()
    expect(
      buildInAppNotificationRow({ type: "x", user: { user_id: 1 } }, isTranslatable)
    ).toBeNull()
  })
})

describe("NotificationInAppWorker.handle", () => {
  it("inserts one row per message", async () => {
    const store = new MemoryStore()
    const worker = newWorker(store)

    expect(await worker.handle(JSON.stringify(mainPayload))).toBe("inserted")
    expect(store.rows).toHaveLength(1)
    expect(store.rows[0]?.media).toBe("fcm")
  })

  it("is idempotent on (event_code, user_id, type)", async () => {
    const store = new MemoryStore()
    const worker = newWorker(store)

    await worker.handle(JSON.stringify(mainPayload))
    expect(await worker.handle(JSON.stringify(mainPayload))).toBe("duplicate")
    expect(store.rows).toHaveLength(1)

    // Another user with the same event still gets a row.
    await worker.handle(
      JSON.stringify({ ...mainPayload, user: { ...mainPayload.user, user_id: 43 } })
    )
    expect(store.rows).toHaveLength(2)
  })

  it("inserts every message when there is no event_code", async () => {
    const store = new MemoryStore()
    const worker = newWorker(store)
    const payload = { ...mainPayload, event_code: undefined }

    await worker.handle(JSON.stringify(payload))
    await worker.handle(JSON.stringify(payload))
    expect(store.rows).toHaveLength(2)
  })

  it("skips invalid JSON and payloads it cannot store", async () => {
    const store = new MemoryStore()
    const worker = newWorker(store)

    expect(await worker.handle("not json")).toBe("skipped")
    expect(await worker.handle(JSON.stringify({ url: "http://x" }))).toBe(
      "skipped"
    )
    expect(store.rows).toHaveLength(0)
  })
})

describe("NotificationInAppWorker.onMessage", () => {
  const msg = (content: unknown) =>
    ({ content: Buffer.from(JSON.stringify(content)) }) as never

  it("acks after storing", async () => {
    const channel = { ack: vi.fn(), nack: vi.fn() }
    await newWorker(new MemoryStore()).onMessage(channel, msg(mainPayload))

    expect(channel.ack).toHaveBeenCalledTimes(1)
    expect(channel.nack).not.toHaveBeenCalled()
  })

  it("acks payloads it drops so the queue does not grow", async () => {
    const channel = { ack: vi.fn(), nack: vi.fn() }
    await newWorker(new MemoryStore()).onMessage(channel, msg({ foo: 1 }))

    expect(channel.ack).toHaveBeenCalledTimes(1)
  })

  it("requeues when the database write fails", async () => {
    const store = new MemoryStore()
    store.insert = async () => {
      throw new Error("db down")
    }
    const channel = { ack: vi.fn(), nack: vi.fn() }
    await newWorker(store).onMessage(channel, msg(mainPayload))

    expect(channel.ack).not.toHaveBeenCalled()
    expect(channel.nack).toHaveBeenCalledWith(expect.anything(), false, true)
  })
})
