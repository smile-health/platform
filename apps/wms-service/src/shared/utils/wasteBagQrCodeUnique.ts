import { UniqueConstraintError } from 'sequelize';

/**
 * Insert waste_bag gagal karena QR sudah dipakai kantong lain (unique waste_bag_qr_code_id),
 * mis. dua request bersamaan dengan QR yang sama. Dipetakan ke ALREADY_REGISTERED supaya
 * response tidak 500 dan tidak membocorkan nama kolom (PIC1060-16828).
 */
export const isWasteBagQrCodeUniqueViolation = (error: unknown): boolean =>
  error instanceof UniqueConstraintError &&
  error.errors.some(
    (err) => err.path === 'waste_bag_qr_code_id' || err.path === 'wasteBagQrCodeId',
  );
