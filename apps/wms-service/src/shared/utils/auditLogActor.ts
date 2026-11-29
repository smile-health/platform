import { Request } from 'express';
import { AuditLogInput } from '../../infrastructure/queue/rabbitmq/auditLogPublisher';

/**
 * req.user is the same record as SMILE core's `users` row (WMS validates
 * tokens against SMILE core and mirrors it locally — see
 * handleValidateToken.ts), so actor_id lines up with SMILE's own users
 * table id space. actor_name/actor_role are still set explicitly as a
 * safety net instead of relying on the audit-log viewer's join.
 */
export function getAuditActor(
  req: Request,
): Pick<AuditLogInput, 'actor_id' | 'actor_name' | 'actor_role' | 'ip'> | null {
  if (!req.user?.id) return null;

  const name = [req.user.firstname, req.user.lastname].filter(Boolean).join(' ').trim();

  return {
    actor_id: req.user.id,
    actor_name: name || req.user.username || null,
    actor_role: req.user.role_label ?? null,
    ip: getClientIp(req),
  };
}

/**
 * `trust proxy` is not set on the app, so behind nginx/ingress `req.ip` is the
 * proxy. The left-most X-Forwarded-For hop is whatever the client sent, so take
 * the right-most one: the address our own proxy appended.
 */
function getClientIp(req: Request): string | null {
  const header = req.headers['x-forwarded-for'];
  const hops = (Array.isArray(header) ? header.join(',') : header ?? '')
    .split(',')
    .map((hop) => hop.trim())
    .filter(Boolean);
  return hops[hops.length - 1] || req.ip || null;
}
