const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

// Returns the input when it is a real calendar date in "YYYY-MM-DD" form, otherwise undefined.
// Query filters such as `startDate=-` (sent by the frontend when the date picker is empty) must be
// treated as "no filter"; passing them on produces 'NaN-NaN-NaN' and MySQL 8 rejects the query (1525).
export function parseDateOnly(value?: string | null): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  const match = DATE_ONLY_RE.exec(trimmed);
  if (!match) return undefined;

  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;

  return isRealDate ? trimmed : undefined;
}
