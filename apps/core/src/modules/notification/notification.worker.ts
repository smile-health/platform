import {
  IN_APP_NOTIFICATION_QUEUE,
  isInAppNotificationPayload,
  NOTIFICATION_MEDIA,
  NotificationPublishPayload,
} from "@smile-health/lib/rabbitmq/notification.js"
import { GetConnection } from "@smile-health/lib/rabbitmq/type.js"
import type amqp from "amqplib"

/**
 * Built-in in-app notifications (replaces Novu and the old external
 * notification service).
 *
 * Producers (main, core, wms-service) call `publishNotification`, which puts
 * the payload on the durable queue `firebase_notifications`. This worker runs
 * inside the core process (started from `runWorker` in server.ts) and stores
 * one row per message in the notification database table `notifications`
 * with media `fcm`, the media the core notification endpoints read.
 *
 * Push, WhatsApp, email and SMS are not delivered: producers only log those
 * channels and never queue them, so no other queue grows without a consumer.
 */

const MAX_VARCHAR = 255
const MAX_EVENT_CODE = 10 // notifications.event_code is VARCHAR(10)
const RETRY_DELAY_MS = 5000
const PREFETCH = 10

export type InAppNotificationRow = {
  user_id: number
  entity_id: number
  province_id: number | null
  regency_id: number | null
  program_id: number | null
  patient_id: number | null
  media: string
  type: string
  title: string | null
  message: string | null
  action_url: string | null
  download_url: string | null
  event_code: string | null
  mobile_phone: string | null
  read_at: null
  created_at: Date
  updated_at: Date
}

export interface InAppNotificationStore {
  /** Returns true when a row with the same event_code, user_id and type exists. */
  exists(eventCode: string, userId: number, type: string): Promise<boolean>
  insert(row: InAppNotificationRow): Promise<void>
}

/**
 * Tells whether a stored title/message can be translated at read time.
 * Core's list endpoint translates `title` and `message` with the reader's
 * language (`setMessage`), so i18n keys are kept as keys. Text the backend
 * has no key for (wms-service messages, ad-hoc text) is stored already
 * resolved instead, using the producer's `titleTranslation` /
 * `messageTranslation` when present.
 */
export type IsTranslatable = (key: string) => boolean

export type HandleResult = "inserted" | "duplicate" | "skipped"

const toNumberOrNull = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

const truncate = (value: string | null | undefined, max: number) =>
  value == null ? null : String(value).slice(0, max)

/** Label part of a stored message: `"key, {json}"` -> `"key"`. */
export const translationLabel = (value: string) => {
  const splitIndex = value.indexOf(", {")
  return (splitIndex === -1 ? value : value.slice(0, splitIndex)).trim()
}

export const resolveStoredText = (
  raw: string | null | undefined,
  translated: string | null | undefined,
  isTranslatable: IsTranslatable
): string | null => {
  const rawText = raw == null || raw === "" ? null : String(raw)

  if (rawText && isTranslatable(translationLabel(rawText))) return rawText
  if (translated != null && translated !== "") return String(translated)
  return rawText
}

/**
 * Builds the `notifications` row for one queued payload, or null when the
 * payload cannot be shown in the inbox (no user, type or entity).
 */
export const buildInAppNotificationRow = (
  payload: NotificationPublishPayload,
  isTranslatable: IsTranslatable,
  now: Date = new Date()
): InAppNotificationRow | null => {
  if (!isInAppNotificationPayload(payload)) return null

  const userId = toNumberOrNull(payload.user.user_id)
  const entityId = toNumberOrNull(payload.user.entity_id)
  if (userId === null || entityId === null) return null

  return {
    user_id: userId,
    entity_id: entityId,
    province_id: toNumberOrNull(payload.user.province_id),
    regency_id: toNumberOrNull(payload.user.regency_id),
    program_id: toNumberOrNull(payload.program_id),
    patient_id: toNumberOrNull(payload.patient_id),
    media: NOTIFICATION_MEDIA.FIREBASE,
    type: payload.type.slice(0, MAX_VARCHAR),
    title: truncate(
      resolveStoredText(
        payload.title,
        payload.titleTranslation,
        isTranslatable
      ),
      MAX_VARCHAR
    ),
    message: resolveStoredText(
      payload.message,
      payload.messageTranslation,
      isTranslatable
    ),
    action_url: truncate(payload.action_url, MAX_VARCHAR),
    download_url: truncate(payload.download_url, MAX_VARCHAR),
    event_code: truncate(payload.event_code || null, MAX_EVENT_CODE),
    mobile_phone: truncate(payload.user.mobile_phone || null, MAX_VARCHAR),
    read_at: null,
    created_at: now,
    updated_at: now,
  }
}

export class NotificationInAppWorker {
  private readonly delay: (ms: number) => Promise<void>

  constructor(
    private readonly getConnection: GetConnection,
    private readonly store: InAppNotificationStore,
    private readonly isTranslatable: IsTranslatable,
    private readonly queue: string = IN_APP_NOTIFICATION_QUEUE,
    delay?: (ms: number) => Promise<void>
  ) {
    this.delay =
      delay ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)))
  }

  /** Stores one queued message. Throws only on storage errors (retryable). */
  async handle(content: string): Promise<HandleResult> {
    let payload: NotificationPublishPayload
    try {
      payload = JSON.parse(content)
    } catch {
      console.error(`[notification] invalid JSON on ${this.queue}, dropped`)
      return "skipped"
    }

    const row = buildInAppNotificationRow(payload, this.isTranslatable)
    if (!row) {
      console.warn(
        `[notification] payload without user_id/entity_id/type on ${this.queue}, dropped`
      )
      return "skipped"
    }

    if (
      row.event_code &&
      (await this.store.exists(row.event_code, row.user_id, row.type))
    ) {
      return "duplicate"
    }

    await this.store.insert(row)
    return "inserted"
  }

  async start(): Promise<void> {
    try {
      const connection = await this.getConnection()
      const channel = await connection.createChannel()
      await channel.assertQueue(this.queue, { durable: true })
      await channel.prefetch(PREFETCH)

      await channel.consume(
        this.queue,
        (msg) => {
          if (msg) void this.onMessage(channel, msg)
        },
        { noAck: false }
      )

      const restart = () => {
        setTimeout(() => void this.start(), RETRY_DELAY_MS)
      }
      channel.on("close", () => {
        console.log(`[notification] ${this.queue} channel closed, restarting`)
        restart()
      })
      channel.on("error", (err) => {
        console.error(`[notification] ${this.queue} channel error:`, err)
      })

      console.info(`[notification] in-app worker consuming ${this.queue}`)
    } catch (error) {
      console.error(`[notification] failed to start ${this.queue}`, error)
      setTimeout(() => void this.start(), RETRY_DELAY_MS)
    }
  }

  async onMessage(
    channel: Pick<amqp.Channel, "ack" | "nack">,
    msg: amqp.ConsumeMessage
  ): Promise<void> {
    try {
      await this.handle(msg.content.toString())
      channel.ack(msg)
    } catch (error) {
      // Storage failed (e.g. notification DB down): requeue after a pause
      // so the message is not lost and we do not spin on it.
      console.error(`[notification] failed to store notification:`, error)
      await this.delay(RETRY_DELAY_MS)
      channel.nack(msg, false, true)
    }
  }
}
