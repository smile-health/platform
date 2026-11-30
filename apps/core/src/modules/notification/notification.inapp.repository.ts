import { notificationDb as db } from "@/common/infrastructure/database/index.js"
import {
  InAppNotificationRow,
  InAppNotificationStore,
} from "./notification.worker.js"

/** Writes in-app notifications into the notification database. */
export class NotificationInAppRepository implements InAppNotificationStore {
  async exists(eventCode: string, userId: number, type: string) {
    const row = await db
      .selectFrom("notifications")
      .select("id")
      .where("event_code", "=", eventCode)
      .where("user_id", "=", userId)
      .where("type", "=", type)
      .executeTakeFirst()

    return !!row
  }

  async insert(row: InAppNotificationRow) {
    await db.insertInto("notifications").values(row).execute()
  }
}
