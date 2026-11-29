import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findInvalidBooleanParams } from '../../../src/shared/utils/parseBoolean';

// ISU-REG-04: nilai filter boolean di luar true/false ditolak, bukan diam-diam diabaikan.

test('findInvalidBooleanParams menerima true/false, parameter kosong, dan yang tidak dikirim', () => {
  const query = { isTreated: 'true', isDisposed: 'false', isActive: '' };
  assert.deepEqual(
    findInvalidBooleanParams(query, ['isTreated', 'isDisposed', 'isActive', 'isMissing']),
    [],
  );
});

test('findInvalidBooleanParams menolak nilai yang bukan boolean', () => {
  const query = { isTreated: 'abc', isDisposed: 'true', isActive: 'truee' };
  assert.deepEqual(findInvalidBooleanParams(query, ['isTreated', 'isDisposed', 'isActive']), [
    'isTreated',
    'isActive',
  ]);
});

test('findInvalidBooleanParams menerima 1/0, yes/no, on/off seperti parseBoolean', () => {
  const query = { a: '1', b: '0', c: 'yes', d: 'no', e: 'on', f: 'off', g: 'TRUE' };
  assert.deepEqual(findInvalidBooleanParams(query, ['a', 'b', 'c', 'd', 'e', 'f', 'g']), []);
});

test('findInvalidBooleanParams menolak parameter yang dikirim berulang', () => {
  const query = { isTreated: ['true', 'false'] };
  assert.deepEqual(findInvalidBooleanParams(query, ['isTreated']), ['isTreated']);
});
