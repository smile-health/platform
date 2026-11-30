import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAssetDongleSchema } from '../../../src/interfaces/http/request-schemas/createAssetDongle.schema';
import { createAssetManufacturerSchema } from '../../../src/interfaces/http/request-schemas/createAssetManufacturer.schema';
import { createGlobalSettingsSchema } from '../../../src/interfaces/http/request-schemas/createGlobalSettings.schema';
import { pickUprTransportWasteSchema } from '../../../src/interfaces/http/request-schemas/pickupWasteTransport.schema';

const parse = (schema: any, body: unknown) => schema.safeParse({ body, query: {}, params: {} });
const paths = (r: any) => r.error.issues.map((i: any) => i.path.join('.'));

test('createAssetDongle: assetId is required and non-empty', () => {
  assert.equal(parse(createAssetDongleSchema, { assetId: 'A-1' }).success, true);
  const empty = parse(createAssetDongleSchema, { assetId: '' });
  assert.equal(empty.success, false);
  assert.deepEqual(paths(empty), ['body.assetId']);
  assert.equal(empty.error.issues[0].message, 'assetId is required');
  assert.deepEqual(paths(parse(createAssetDongleSchema, {})), ['body.assetId']);
});

test('createAssetManufacturer: name/createdBy required, description capped at 255', () => {
  assert.equal(parse(createAssetManufacturerSchema, { createdBy: 'u', name: 'ACME' }).success, true);
  assert.equal(parse(createAssetManufacturerSchema, { createdBy: 'u', name: 'ACME', description: 'x'.repeat(255) }).success, true);
  const tooLong = parse(createAssetManufacturerSchema, { createdBy: 'u', name: 'ACME', description: 'x'.repeat(256) });
  assert.deepEqual(paths(tooLong), ['body.description']);
  assert.deepEqual(paths(parse(createAssetManufacturerSchema, { createdBy: '', name: '' })).sort(), ['body.createdBy', 'body.name']);
});

test('createGlobalSettings: both setting fields must be strings', () => {
  assert.equal(parse(createGlobalSettingsSchema, { createdBy: 'u', settingName: 'a', settingValue: 'b' }).success, true);
  const bad = parse(createGlobalSettingsSchema, { createdBy: 'u', settingName: 1, settingValue: 2 });
  assert.equal(bad.success, false);
  assert.deepEqual(paths(bad).sort(), ['body.settingName', 'body.settingValue']);
});

test('pickupWasteTransport: dates are coerced from strings, invalid or missing dates rejected, isReadOnly passthrough', () => {
  const ok = parse(pickUprTransportWasteSchema, { startTime: '2026-01-02T03:04:05Z', endTime: 1767225600000 });
  assert.equal(ok.success, true);
  assert.ok(ok.data.body.startTime instanceof Date);
  assert.equal(ok.data.body.startTime.toISOString(), '2026-01-02T03:04:05.000Z');
  assert.ok(ok.data.body.endTime instanceof Date);
  assert.equal(ok.data.body.isReadOnly, false); // zod 4: .default(false).optional() fills the default
  assert.equal(parse(pickUprTransportWasteSchema, { startTime: '2026-01-01', endTime: '2026-01-02', isReadOnly: true }).data.body.isReadOnly, true);

  const bad = parse(pickUprTransportWasteSchema, { startTime: 'not a date', endTime: '2026-01-02' });
  assert.equal(bad.success, false);
  assert.deepEqual(paths(bad), ['body.startTime']);
  assert.deepEqual(paths(parse(pickUprTransportWasteSchema, {})).sort(), ['body.endTime', 'body.startTime']);

  const neg = parse(pickUprTransportWasteSchema, { startTime: '2026-01-01', endTime: '2026-01-02', transporterVehicleId: -3 });
  assert.deepEqual(paths(neg), ['body.transporterVehicleId']);
});
