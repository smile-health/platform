import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UniqueConstraintError, ValidationErrorItem } from 'sequelize';
import { isWasteBagQrCodeUniqueViolation } from '../../src/shared/utils/wasteBagQrCodeUnique';

// PIC1060-16828: unique waste_bag_qr_code_id dari insert kantong dipetakan ke ALREADY_REGISTERED
// (422 di enter-weight), bukan 500 "Data creation failed: waste_bag_qr_code_id must be unique".

const uniqueError = (path: string) =>
  new UniqueConstraintError({
    errors: [
      new ValidationErrorItem(`${path} must be unique`, 'unique violation', path, '006717112026'),
    ],
  });

test('unique waste_bag_qr_code_id (nama kolom / atribut) -> dikenali', () => {
  assert.equal(isWasteBagQrCodeUniqueViolation(uniqueError('waste_bag_qr_code_id')), true);
  assert.equal(isWasteBagQrCodeUniqueViolation(uniqueError('wasteBagQrCodeId')), true);
});

test('unique kolom lain atau error biasa -> tidak dikenali (tetap dilempar)', () => {
  assert.equal(isWasteBagQrCodeUniqueViolation(uniqueError('bin_number')), false);
  assert.equal(isWasteBagQrCodeUniqueViolation(new Error('waste_bag_qr_code_id must be unique')), false);
  assert.equal(isWasteBagQrCodeUniqueViolation(null), false);
});
