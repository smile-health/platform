import amqp from "amqplib";
import { logger } from "../logger.js";
import { GetConnection } from "./type.js";
import {
  IN_APP_NOTIFICATION_QUEUE,
  isInAppNotificationPayload,
  NotificationPublishPayload,
} from "./notification.js";
import { Context } from "hono";

export class Publisher {
  private channel: amqp.Channel | undefined = undefined;
  private assertedExchanges: Map<string, string> = new Map();
  private readonly maxChunkSize = 1048576 - 8192; // 1MB - 8KB overhead

  constructor(private getConnection: GetConnection) {}

  private async getChannel(): Promise<amqp.Channel> {
    if (this.channel) {
      return this.channel;
    }
    const connection = await this.getConnection();
    const channel = await connection.createChannel();
    this.channel = channel;

    channel.on("error", (err) => {
      logger.error(`Connection error: ${err}`);
      this.channel = undefined;
    });

    channel.on("close", () => {
      logger.info("RabbitMQ: Connection closed");
      this.channel = undefined;
    });

    return channel;
  }

  private async assertExchange(
    exchange: string,
    type: string = "fanout"
  ): Promise<void> {
    const existingType = this.assertedExchanges.get(exchange);
    if (existingType === type) {
      return; // Exchange already asserted with the same type
    }
    const channel = await this.getChannel();
    await channel.assertExchange(exchange, type, { durable: true });
    this.assertedExchanges.set(exchange, type);
  }

  public async publish<T>(
    exchange: string,
    message: T,
    type: string = "fanout"
  ): Promise<void> {
    await this.assertExchange(exchange, type);
    const channel = await this.getChannel();
    try {
      const messageBuffer = Buffer.from(JSON.stringify(message));
      
      // Validate message size against frame limit (1MB - some overhead for headers)
      const maxMessageSize = 4194304 - 8192; // 1MB - 8KB overhead
      if (messageBuffer.length > maxMessageSize) {
        throw new Error(`Message size (${messageBuffer.length} bytes) exceeds maximum frame size (${maxMessageSize} bytes). Consider splitting the message or reducing payload size.`);
      }

      channel.publish(exchange, "", messageBuffer, {
        persistent: true,
      });
      logger.info(`Message published to exchange: ${exchange}`);
    } catch (error) {
      // Handle frame size exceeded errors specifically
      if (error instanceof Error && error.message.includes('frame size exceeds')) {
        const enhancedError = new Error(`RabbitMQ frame size exceeded: ${error.message}. Consider reducing message payload size or implementing message chunking.`);
        logger.error(`Frame size error in publish: ${enhancedError.message}`);
        throw enhancedError;
      }
      logger.error(`Failed to publish message: ${error}`);
      throw error;
    }
  }

  public async close(): Promise<void> {
    if (this.channel) {
      await this.channel.close();
      this.channel = undefined;
    }
    this.assertedExchanges.clear();
  }

  /**
   * Queue a notification for the built-in in-app inbox (bell + notification
   * page). Every payload that targets a user (`user.user_id` + `type`) goes to
   * the in-app queue `firebase_notifications`; core's NotificationInAppWorker
   * stores it as a `notifications` row with media `fcm`, which is what the
   * core notification endpoints read.
   *
   * Push (FCM), WhatsApp, email and SMS delivery are not implemented in SMILE
   * Health: when the caller picked one of those channels we only log it and
   * still store the in-app row. Payloads without a target user (for example
   * the HTTP-worker callback) have no consumer, so they are logged and skipped
   * instead of piling up in a queue nobody reads.
   */
  public async publishNotification<T>(
    _c: Context | undefined,
    worker: string,
    payload: T
  ): Promise<void> {
    const notification = payload as unknown as NotificationPublishPayload;

    if (!isInAppNotificationPayload(notification)) {
      logger.info(
        `publishNotification: no in-app target for worker "${worker}", skipped (channel not implemented)`
      );
      return;
    }

    if (worker !== IN_APP_NOTIFICATION_QUEUE) {
      logger.info(
        `publishNotification: channel "${worker}" not implemented, storing in-app notification only (type ${notification.type})`
      );
    }

    const message = Buffer.from(
      JSON.stringify({ ...notification, worker: IN_APP_NOTIFICATION_QUEUE })
    );

    const maxMessageSize = 4194304 - 8192; // frame limit minus header overhead
    if (message.length > maxMessageSize) {
      throw new Error(
        `Notification size (${message.length} bytes) exceeds maximum frame size (${maxMessageSize} bytes).`
      );
    }

    try {
      const channel = await this.getChannel();
      await channel.assertQueue(IN_APP_NOTIFICATION_QUEUE, { durable: true });
      channel.sendToQueue(IN_APP_NOTIFICATION_QUEUE, message, {
        persistent: true,
      });
      logger.info(
        `In-app notification queued: ${notification.type} -> user ${notification.user.user_id}`
      );
    } catch (error) {
      logger.error(`Failed to queue in-app notification: ${error}`);
      throw error;
    }
  }

  private chunkMessage(message: any): { chunks: string[], messageId: string, totalChunks: number } {
    const messageString = JSON.stringify(message);
    const messageBuffer = Buffer.from(messageString);
    
    if (messageBuffer.length <= this.maxChunkSize) {
      return {
        chunks: [messageString],
        messageId: Math.random().toString(36).substring(2, 15),
        totalChunks: 1
      };
    }
    
    const chunks: string[] = [];
    const messageId = Math.random().toString(36).substring(2, 15);
    let offset = 0;
    
    while (offset < messageBuffer.length) {
      const chunkSize = Math.min(this.maxChunkSize, messageBuffer.length - offset);
      const chunk = messageBuffer.subarray(offset, offset + chunkSize).toString();
      chunks.push(chunk);
      offset += chunkSize;
    }
    
    return {
      chunks,
      messageId,
      totalChunks: chunks.length
    };
  }

  public async publishLargeMessage<T>(
    exchange: string,
    message: T,
    routingKey: string = "",
    type: string = "fanout"
  ): Promise<void> {
    const { chunks, messageId, totalChunks } = this.chunkMessage(message);
    
    if (totalChunks === 1) {
      // Single message, use regular publish
      await this.publish(exchange, message, type);
      return;
    }
    
    // Publish chunks with metadata
    for (let i = 0; i < chunks.length; i++) {
      const chunkMessage = {
        messageId,
        chunkIndex: i,
        totalChunks,
        data: chunks[i],
        isChunked: true
      };
      
      await this.publish(exchange, chunkMessage, type);
      logger.info(`Published chunk ${i + 1}/${totalChunks} for message ${messageId}`);
    }
  }

  public setMessage(c: Context, data: string) {
    const splitIndex = data.indexOf(", {");
    if (splitIndex === -1) return c.var.t(data) || data;

    const label = data.slice(0, splitIndex).trim();
    const jsonString = data.slice(splitIndex + 2).trim();

    try {
      const json = JSON.parse(jsonString);
      const t = c.var.t;

      const transformed = Object.fromEntries(
        Object.entries(json).map(([k, v]) => [
          k,
          typeof v === "string" ? t(v) : v,
        ])
      );

      return t(label, transformed);
    } catch (e) {
      return data;
    }
  }
}
