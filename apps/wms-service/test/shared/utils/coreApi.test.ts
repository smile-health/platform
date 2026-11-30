import { test } from 'node:test';
import assert from 'node:assert/strict';
import { smileApiUrl, smileDisposalCancellationUrl } from '../../../src/shared/utils/coreApi';

const KEYS = ['CORE_API_URL', 'AUTH_URL', 'WMS_SELF_URL', 'SMILE_BE_URL', 'PORT', 'MAIN_API_URL'] as const;

function withEnv(env: Partial<Record<(typeof KEYS)[number], string>>, fn: () => void) {
  const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
  for (const k of KEYS) delete process.env[k];
  Object.assign(process.env, env);
  try {
    fn();
  } finally {
    for (const k of KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
}

test('smileApiUrl maps gateway prefixes to in-cluster services', () => {
  withEnv({ CORE_API_URL: 'http://core/', AUTH_URL: 'http://auth', PORT: '3000' }, () => {
    assert.equal(smileApiUrl('/core/users/7'), 'http://core/users/7');
    assert.equal(smileApiUrl('/core/users?entity_id=1'), 'http://core/users?entity_id=1');
    assert.equal(smileApiUrl('/auth/login'), 'http://auth/login');
    assert.equal(smileApiUrl('/wms/disposal/cancellation'), 'http://127.0.0.1:3000/api/v1/disposal/cancellation');
  });
});

test('smileApiUrl falls back to SMILE_BE_URL (on-prem mode)', () => {
  withEnv({ SMILE_BE_URL: 'https://api.example.test/' }, () => {
    assert.equal(smileApiUrl('/core/entities/1'), 'https://api.example.test/core/entities/1');
    assert.equal(smileApiUrl('/wms/disposal/cancellation'), 'https://api.example.test/wms/disposal/cancellation');
  });
});

test('smileApiUrl throws when nothing is configured', () => {
  withEnv({}, () => {
    assert.throws(() => smileApiUrl('/core/users/1'), /SMILE backend URL/);
  });
});

test('smileDisposalCancellationUrl targets SMILE main when MAIN_API_URL is set', () => {
  withEnv({ CORE_API_URL: 'http://core', MAIN_API_URL: 'http://smile-health-main/', PORT: '3000' }, () => {
    assert.equal(
      smileDisposalCancellationUrl(),
      'http://smile-health-main/api/wms/disposal/cancellation',
    );
  });
});

test('smileDisposalCancellationUrl keeps on-prem gateway path without MAIN_API_URL', () => {
  withEnv({ SMILE_BE_URL: 'https://api.example.test' }, () => {
    assert.equal(
      smileDisposalCancellationUrl(),
      'https://api.example.test/wms/disposal/cancellation',
    );
  });
});
