/**
 * Parses the comma-separated `entityIds` payload used by the bulk partner-vehicle endpoint.
 * Returns unique, positive, integer ids in first-seen order.
 */
export function parseEntityIdsCsv(raw: string | undefined | null): number[] {
  if (!raw) return [];

  const parsed = raw
    .split(',')
    .map((id) => Number(id.trim()))
    .filter((id) => Number.isInteger(id) && id > 0);

  return [...new Set(parsed)];
}
