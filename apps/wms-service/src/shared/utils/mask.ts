/**
 * Port of smile-platform/backend's packages/lib/masking.ts (same reason as
 * auditLogMask.ts — not importable across the two separate npm projects).
 */
export function mask(input: string): string {
  const str = String(input ?? '');
  const len = str.length;

  if (len <= 2) return str;

  let n = Math.floor(len / 4);
  if (n < 1) n = 1;
  n = Math.min(n, Math.floor(len / 2));

  const start = str.slice(0, n);
  const end = str.slice(len - n);
  const middleLen = Math.max(len - 2 * n, 0);

  return start + '*'.repeat(middleLen) + end;
}
