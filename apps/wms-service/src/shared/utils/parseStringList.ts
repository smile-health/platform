/**
 * Ubah query param daftar dipisah koma (mis. "A, B,,A") jadi array unik tanpa nilai kosong.
 * Selain string (undefined, array dari ?x=1&x=2, object) dianggap tidak ada.
 */
export function parseStringList(raw: unknown): string[] {
  if (typeof raw !== 'string') return [];
  const values = raw
    .split(',')
    .map((v) => v.trim())
    .filter((v) => v.length > 0);
  return [...new Set(values)];
}
