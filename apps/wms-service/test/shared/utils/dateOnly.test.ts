import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDateOnly } from '../../../src/shared/utils/dateOnly';

test('parseDateOnly menerima tanggal YYYY-MM-DD yang valid', () => {
  assert.equal(parseDateOnly('2026-11-03'), '2026-11-03');
  assert.equal(parseDateOnly(' 2024-02-29 '), '2024-02-29');
});

test('parseDateOnly menolak placeholder dan nilai kosong dari frontend', () => {
  for (const value of ['-', '', ' ', 'undefined', 'null', 'NaN', undefined, null]) {
    assert.equal(parseDateOnly(value as string | undefined), undefined, `value=${String(value)}`);
  }
});

test('parseDateOnly menolak format lain dan tanggal yang tidak ada', () => {
  for (const value of [
    '03-11-2026',
    '2026/11/03',
    '2026-11-03 00:00:00',
    '2026-13-01',
    '2026-02-30',
    '2025-02-29',
  ]) {
    assert.equal(parseDateOnly(value), undefined, `value=${value}`);
  }
});
