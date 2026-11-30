import { getChannel } from './rabbitmq';
import { maskSensitiveFields } from '../../../shared/utils/auditLogMask';

// Same fanout exchange name as smile-platform/backend's
// packages/lib/rabbitmq/topic.ts TOPIC.AUDIT_LOG_CREATED — apps/core's
// AuditLogWorker already consumes it and inserts into its audit_logs table.
// Confirmed same RabbitMQ instance as SMILE backend (BA-337), different
// worker/consumer process — this repo just needs to publish, nothing else.
const AUDIT_LOG_TOPIC = 'audit-log.created';

export interface AuditLogMetadata {
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
}

export interface AuditLogInput {
  program_id?: number | null;
  actor_id: number;
  // WMS's req.user.id is the same numeric id as SMILE's users table (WMS
  // validates tokens against SMILE core and mirrors the user record
  // locally — see handleValidateToken.ts), so the reader's usual join
  // would normally resolve fine. Set anyway as a safety net (service
  // accounts, cache drift) — see audit_logs.actor_name, migration
  // 1783400000000 on smile-platform/backend.
  actor_name?: string | null;
  actor_role?: string | null;
  action: 'create' | 'update' | 'delete';
  module: string;
  entity_id?: number | null;
  metadata?: AuditLogMetadata | null;
  ip?: string | null;
}

export async function publishAuditLog(data: AuditLogInput): Promise<void> {
  try {
    const channel = getChannel();
    await channel.assertExchange(AUDIT_LOG_TOPIC, 'fanout', { durable: true });

    const maskedMetadata = data.metadata
      ? {
          before: maskSensitiveFields(data.metadata.before ?? null),
          after: maskSensitiveFields(data.metadata.after ?? null),
        }
      : data.metadata;

    const message = {
      headers: {},
      payload: { ...data, metadata: maskedMetadata },
    };

    channel.publish(AUDIT_LOG_TOPIC, '', Buffer.from(JSON.stringify(message)), {
      persistent: true,
    });
  } catch (err) {
    // Audit trail is best-effort: never fail the caller's actual business
    // operation just because the audit event couldn't be published.
    console.error('[AUDIT-LOG] Failed to publish audit event:', err);
  }
}
