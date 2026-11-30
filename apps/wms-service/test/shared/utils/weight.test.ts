import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSameWeightKg, normalizeWeightKg } from '../../../src/shared/utils/weight';

test('normalizeWeightKg membulatkan ke 3 desimal dan menolak nilai kosong', () => {
  assert.equal(normalizeWeightKg(10.2), 10.2);
  assert.equal(normalizeWeightKg('10.200'), 10.2);
  assert.equal(normalizeWeightKg(1.23456), 1.235);
  assert.equal(normalizeWeightKg(0), 0);
  for (const value of [null, undefined, '', 'abc', NaN]) {
    assert.equal(normalizeWeightKg(value), null, `value=${String(value)}`);
  }
});

test('isSameWeightKg membandingkan berat sebagai angka', () => {
  assert.equal(isSameWeightKg(10.2, 10.2), true);
  assert.equal(isSameWeightKg(10.2, '10.200'), true);
  assert.equal(isSameWeightKg('10.2', 10.2), true);
  assert.equal(isSameWeightKg(0, 0), true);
  assert.equal(isSameWeightKg(10.2, 10.201), false);
  assert.equal(isSameWeightKg(10.2, 10.5), false);
});

test('isSameWeightKg tidak menganggap sama kalau salah satu berat kosong', () => {
  assert.equal(isSameWeightKg(undefined, 10.2), false);
  assert.equal(isSameWeightKg(10.2, null), false);
  assert.equal(isSameWeightKg(null, null), false);
});
