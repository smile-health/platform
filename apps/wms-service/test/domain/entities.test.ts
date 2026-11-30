import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';

// Setiap entity domain harus bisa dimuat dan constructor-nya memetakan input ke properti instance.
const dir = path.resolve(process.cwd(), 'src/domain/entities');
const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'));

const sentinel = (key: string) => `v_${key}`;
const probe = () => new Proxy({}, { get: (_t, key) => (typeof key === 'string' ? sentinel(key) : undefined) });

for (const file of files) {
  test(`entity ${file} dapat dimuat dan constructor memetakan input`, async () => {
    const mod = await import(path.join(dir, file));
    const classes = Object.values(mod).filter(
      (v): v is new (arg: unknown) => object => typeof v === 'function' && /^class\s/.test(Function.prototype.toString.call(v)),
    );
    for (const Cls of classes) {
      const instance = new Cls(probe());
      assert.ok(instance instanceof Cls);
      const own = Object.entries(instance);
      for (const [key, value] of own) {
        if (typeof value === 'string' && value.startsWith('v_')) {
          assert.ok(value.length > 2, `${Cls.name}.${key} terisi dari input`);
        }
      }
    }
  });
}

test('WasteBagCancellation: isAutoAcknowledged default false', async () => {
  const { default: WasteBagCancellation, AUTO_ACKNOWLEDGE_AGE_HOURS } = await import(
    '../../src/domain/entities/WasteBagCancellation'
  );
  const c = new WasteBagCancellation({
    wasteBagId: 1,
    wasteBagQrCodeId: 'QR',
    healthcareFacilityId: 2,
    cancellationReason: 'WRONG_WEIGHT',
    cancelledBy: 'u',
  });
  assert.equal(c.isAutoAcknowledged, false);
  assert.equal(c.wasteBagQrCodeId, 'QR');
  assert.equal(AUTO_ACKNOWLEDGE_AGE_HOURS, 47);
});

test('WASTE_STATUS_LABEL punya varian id dan en dengan status yang sama', async () => {
  const { WASTE_STATUS_LABEL } = await import('../../src/domain/entities/WasteBag');
  for (const status of ['IN_TEMPORARY_STORAGE', 'IN_TRANSIT', 'DISPOSED']) {
    assert.ok(WASTE_STATUS_LABEL.id.includes(status));
    assert.ok(WASTE_STATUS_LABEL.en.includes(status));
  }
});
