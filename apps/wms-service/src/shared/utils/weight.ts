/**
 * Berat kg dibulatkan 3 desimal, sama dengan cara WasteBagRepositoryImpl.createWasteBag
 * menyimpannya. null kalau kosong / bukan angka.
 */
export const normalizeWeightKg = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = parseFloat(String(value));
  if (!Number.isFinite(parsed)) return null;
  return Number(parsed.toFixed(3));
};

/** Dua berat dianggap sama kalau nilainya sama setelah dibulatkan 3 desimal (10.2 = 10.200). */
export const isSameWeightKg = (a: unknown, b: unknown): boolean => {
  const left = normalizeWeightKg(a);
  const right = normalizeWeightKg(b);
  if (left === null || right === null) return false;
  return Math.round(left * 1000) === Math.round(right * 1000);
};
