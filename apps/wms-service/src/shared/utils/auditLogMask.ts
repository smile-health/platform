/**
 * Port of smile-platform/backend's packages/lib/audit-log/mask.ts — that
 * package isn't importable here (separate npm project, not part of the
 * Bun/Turborepo workspace). Keep the sensitive-key list and masking
 * behavior in sync with the source if either changes (BA-337).
 */
import { mask } from './mask';

const SENSITIVE_KEY_PATTERN =
  /(password|passwd|secret|token|otp|pin\b|nik|no_ktp|^ktp|npwp|ssn|passport|credit[_-]?card|card[_-]?number|cvv|bank[_-]?account|no[_-]?rekening|rekening|phone|mobile|whatsapp|wa_number|email|address|alamat|date_of_birth|tanggal_lahir|\bdob\b|keycloak_uuid|signature|fcm_token)/i;

const MAX_DEPTH = 10;

export function maskSensitiveFields<T>(value: T): T {
  return maskValue(value, 0) as T;
}

function maskValue(value: unknown, depth: number): unknown {
  if (value === null || value === undefined) return value;
  if (depth >= MAX_DEPTH) return value;
  // A Date has no own enumerable keys, so the object branch would turn it into {}.
  if (value instanceof Date) return value.toISOString();

  if (Array.isArray(value)) {
    return value.map((item) => maskValue(item, depth + 1));
  }

  if (typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      result[key] = SENSITIVE_KEY_PATTERN.test(key)
        ? maskEverything(val, depth + 1)
        : maskValue(val, depth + 1);
    }
    return result;
  }

  return value;
}

function maskEverything(value: unknown, depth: number): unknown {
  if (value === null || value === undefined) return value;
  if (depth >= MAX_DEPTH) return value;
  if (value instanceof Date) return mask(value.toISOString());

  if (Array.isArray(value)) {
    return value.map((item) => maskEverything(item, depth + 1));
  }

  if (typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      result[key] = maskEverything(val, depth + 1);
    }
    return result;
  }

  return mask(String(value));
}
