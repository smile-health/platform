/**
 * Koreksi kantong batal ditolak karena nilainya sama dengan sebelumnya (PIC1060-16818).
 * Dikembalikan sebagai validation error (422) dengan teks `waste.error.<kode>`.
 */
export const UNCHANGED_CORRECTION_CODES = [
  'WASTE_WEIGHT_UNCHANGED',
  'WASTE_CHARACTERISTIC_UNCHANGED',
] as const;

export const isUnchangedCorrectionCode = (code: string): boolean =>
  (UNCHANGED_CORRECTION_CODES as readonly string[]).includes(code);
