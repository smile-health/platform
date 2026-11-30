import { test, mock, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import redis from '../../src/infrastructure/cache/redis.client';
import smileBeHttp from '../../src/infrastructure/external-apis/smileBeHttp';
import HealthcareAssetModel from '../../src/infrastructure/database/models/HealthcareAssetModel';
import HealthcareAssetImpl from '../../src/infrastructure/database/repositories/HealthcareAssetImpl';
import HealthcareAsset from '../../src/domain/entities/HealthcareAsset';

// Daftar timbangan aktif per faskes di-cache di Redis supaya scan QR tidak memanggil
// GET /core/asset-inventories setiap kali (bottleneck loadtest BA-994).

const ENV_URL = process.env.SMILE_BE_URL;
process.env.SMILE_BE_URL = 'http://core.test';

afterEach(() => {
  mock.restoreAll();
  delete process.env.SCALE_ASSET_CACHE_TTL;
});
after(() => {
  process.env.SMILE_BE_URL = ENV_URL;
  redis.disconnect();
});

/** Redis palsu berbasis Map; mencatat TTL dan key yang dihapus. */
function fakeRedis(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  const sets: { key: string; ttl: unknown }[] = [];
  const dels: string[] = [];
  mock.method(redis, 'get', async (key: string) => store.get(key) ?? null);
  mock.method(redis, 'set', async (key: string, value: string, _ex: string, ttl: unknown) => {
    store.set(key, value);
    sets.push({ key, ttl });
    return 'OK';
  });
  mock.method(redis, 'del', async (...keys: string[]) => {
    keys.forEach((k) => {
      dels.push(k);
      store.delete(k);
    });
    return keys.length;
  });
  return { store, sets, dels };
}

function stubSources(inventory: unknown = { data: [{ id: 11 }, { id: 12 }] }) {
  const httpCalls: any[] = [];
  mock.method(smileBeHttp, 'get', async (...a: any[]) => {
    httpCalls.push(a);
    return { data: inventory };
  });
  mock.method(HealthcareAssetModel, 'findAll', async () => [{ id: 11, assetId: 'TB-11' }]);
  return httpCalls;
}

test('cache miss: ambil dari core + DB, simpan ke Redis per faskes dengan TTL default 300 detik', async () => {
  const { store, sets } = fakeRedis();
  const httpCalls = stubSources();

  const result = await new HealthcareAssetImpl().getActiveHealthcareWasteScaleAssets(7, 'tok');

  assert.deepEqual(result, [
    { id: 11, assetId: 'TB-11' },
    { id: 12, assetId: null },
  ]);
  assert.equal(httpCalls.length, 1);
  assert.deepEqual(sets, [{ key: 'wms:scale_assets:7', ttl: 300 }]);
  assert.deepEqual(JSON.parse(store.get('wms:scale_assets:7')!), result);
});

test('cache hit: tidak memanggil core maupun DB', async () => {
  const cached = [{ id: 11, assetId: 'TB-11' }];
  fakeRedis({ 'wms:scale_assets:7': JSON.stringify(cached) });
  const httpCalls = stubSources();
  const findAll = HealthcareAssetModel.findAll as unknown as ReturnType<typeof mock.fn>;

  const result = await new HealthcareAssetImpl().getActiveHealthcareWasteScaleAssets(7, 'tok');

  assert.deepEqual(result, cached);
  assert.equal(httpCalls.length, 0);
  assert.equal(findAll.mock.callCount(), 0);
});

test('TTL bisa diatur lewat SCALE_ASSET_CACHE_TTL', async () => {
  process.env.SCALE_ASSET_CACHE_TTL = '60';
  const { sets } = fakeRedis();
  stubSources();
  await new HealthcareAssetImpl().getActiveHealthcareWasteScaleAssets(7, 'tok');
  assert.equal(sets[0].ttl, 60);
});

test('respons core tanpa array data tidak di-cache', async () => {
  const { sets } = fakeRedis();
  stubSources({});
  const result = await new HealthcareAssetImpl().getActiveHealthcareWasteScaleAssets(7, 'tok');
  assert.equal(result, undefined);
  assert.equal(sets.length, 0);
});

test('core error: error diteruskan dan tidak ada yang di-cache', async () => {
  const { sets } = fakeRedis();
  mock.method(smileBeHttp, 'get', async () => {
    throw new Error('503 upstream reset');
  });
  mock.method(HealthcareAssetModel, 'findAll', async () => []);
  await assert.rejects(
    new HealthcareAssetImpl().getActiveHealthcareWasteScaleAssets(7, 'tok'),
    /503 upstream reset/,
  );
  assert.equal(sets.length, 0);
});

test('Redis mati: tetap ambil dari sumber, tidak melempar error', async () => {
  mock.method(redis, 'get', async () => {
    throw new Error('ECONNREFUSED');
  });
  mock.method(redis, 'set', async () => {
    throw new Error('ECONNREFUSED');
  });
  const httpCalls = stubSources();
  const result = await new HealthcareAssetImpl().getActiveHealthcareWasteScaleAssets(7, 'tok');
  assert.equal(httpCalls.length, 1);
  assert.equal(result.length, 2);
});

const asset = (over: Partial<ConstructorParameters<typeof HealthcareAsset>[0]> = {}) =>
  new HealthcareAsset({
    id: 11,
    assetId: 'TB-11',
    assetTypeName: 'Waste Scale',
    healthcareFacilityId: 7,
    assetWorkingStatusName: 1,
    status: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...over,
  } as any);

test('createHealthcareAsset menghapus cache faskes aset itu', async () => {
  const { dels } = fakeRedis();
  mock.method(HealthcareAssetModel, 'create', async () => ({}));
  await new HealthcareAssetImpl().createHealthcareAsset(asset());
  assert.deepEqual(dels, ['wms:scale_assets:7']);
});

test('updateHealthcareAsset menghapus cache faskes lama dan baru', async () => {
  const { dels } = fakeRedis();
  mock.method(HealthcareAssetModel, 'findByPk', async () => ({ healthcareFacilityId: 5 }));
  mock.method(HealthcareAssetModel, 'update', async () => [1]);
  await new HealthcareAssetImpl().updateHealthcareAsset(asset({ healthcareFacilityId: 7 }), 'tok');
  assert.deepEqual(dels.sort(), ['wms:scale_assets:5', 'wms:scale_assets:7']);
});
