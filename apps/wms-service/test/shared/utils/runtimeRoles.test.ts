import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isConsumerEnabled, isSchedulerEnabled } from '../../../src/shared/utils/runtimeRoles';

// BA-979: pod export memakai image yang sama dengan pod API, tapi scheduler dan consumer dimatikan.

test('scheduler dan consumer aktif secara default (env tidak di-set)', () => {
  assert.equal(isSchedulerEnabled({}), true);
  assert.equal(isConsumerEnabled({}), true);
});

test('nilai false mematikan scheduler dan consumer', () => {
  for (const v of ['false', 'FALSE', '0', 'no', 'off', ' false ']) {
    assert.equal(isSchedulerEnabled({ ENABLE_SCHEDULERS: v }), false, v);
    assert.equal(isConsumerEnabled({ ENABLE_CONSUMERS: v }), false, v);
  }
});

test('nilai true atau tidak dikenali tetap aktif', () => {
  for (const v of ['true', '1', 'yes', '', 'abc']) {
    assert.equal(isSchedulerEnabled({ ENABLE_SCHEDULERS: v }), true, v);
    assert.equal(isConsumerEnabled({ ENABLE_CONSUMERS: v }), true, v);
  }
});

test('flag scheduler dan consumer independen', () => {
  const env = { ENABLE_SCHEDULERS: 'false', ENABLE_CONSUMERS: 'true' };
  assert.equal(isSchedulerEnabled(env), false);
  assert.equal(isConsumerEnabled(env), true);
});
