import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../../src/shared/utils/zodLegacyMessages';
import { validateRequest } from '../../../src/interfaces/http/middlewares/validateRequest';
import { createWasteSchema } from '../../../src/interfaces/http/request-schemas/createWaste.schema';
import { createPartnerVehicleSchema } from '../../../src/interfaces/http/request-schemas/createPartnerVehicle.schema';
import { createManualScaleRequestSchema } from '../../../src/interfaces/http/request-schemas/manualScaleRequest.schema';
import { triggerAutoAcknowledgeSchemaBody } from '../../../src/interfaces/http/request-schemas/wasteBagCancellation.schema';
import { AUTO_ACKNOWLEDGE_AGE_HOURS } from '../../../src/domain/entities/WasteBagCancellation';

const issuesOf = (schema: any, input: unknown) => {
  const r = schema.safeParse(input);
  assert.equal(r.success, false);
  return r.error.issues.map((i: any) => ({ path: i.path.join('.'), message: i.message }));
};
const messageAt = (issues: { path: string; message: string }[], path: string) =>
  issues.filter((i) => i.path === path).map((i) => i.message);

const validWaste = {
  wasteSourceId: 1,
  wasteClassificationId: 2,
  scaleMethod: 'MANUAL',
  weightInKgs: 1.5,
  wasteBagQrCodeId: 'QR-1',
};
const wrap = (body: unknown) => ({ body, query: {}, params: {} });

test('pesan default zod 3 dipertahankan untuk field wajib dan salah tipe', () => {
  const issues = issuesOf(
    createWasteSchema,
    wrap({ ...validWaste, wasteSourceId: undefined, wasteBagQrCodeId: 5 }),
  );
  assert.deepEqual(messageAt(issues, 'body.wasteSourceId'), ['Required']);
  assert.deepEqual(messageAt(issues, 'body.wasteBagQrCodeId'), [
    'Expected string, received number',
  ]);
});

test('pesan khusus number({ message }) hanya untuk salah tipe, bukan untuk check .positive()', () => {
  const wrongType = issuesOf(createWasteSchema, wrap({ ...validWaste, weightInKgs: 'abc' }));
  assert.deepEqual(messageAt(wrongType, 'body.weightInKgs'), ['weightInKgs must be a number']);

  const negative = issuesOf(createWasteSchema, wrap({ ...validWaste, weightInKgs: -2 }));
  assert.deepEqual(messageAt(negative, 'body.weightInKgs'), [
    'wasteInKgs must be a positive number',
  ]);

  const missing = issuesOf(createWasteSchema, wrap({ ...validWaste, weightInKgs: undefined }));
  assert.deepEqual(messageAt(missing, 'body.weightInKgs'), ['Required']);
});

test('check berantai tanpa pesan sendiri memakai pesan bawaan, bukan pesan tipe', () => {
  const issues = issuesOf(createWasteSchema, wrap({ ...validWaste, wasteClassificationId: -1 }));
  assert.deepEqual(messageAt(issues, 'body.wasteClassificationId'), [
    'wasteClassificationId must be a positive integer',
  ]);
});

test('enum: undefined, salah tipe, dan nilai salah', () => {
  const base = { vehicleNumber: 'B 1 X', entityId: 1 };
  const missing = issuesOf(createPartnerVehicleSchema, wrap({ ...base }));
  assert.deepEqual(messageAt(missing, 'body.vehicleType'), ['vehicleType is required']);

  const wrongType = issuesOf(createPartnerVehicleSchema, wrap({ ...base, vehicleType: 5 }));
  assert.match(
    messageAt(wrongType, 'body.vehicleType')[0],
    /^vehicleType must be either 'BOX_TRUCK'/,
  );

  const wrongValue = issuesOf(createPartnerVehicleSchema, wrap({ ...base, vehicleType: 'KAPAL' }));
  assert.match(
    messageAt(wrongValue, 'body.vehicleType')[0],
    /^Invalid enum value\. Expected 'BOX_TRUCK' \|/,
  );
  assert.match(messageAt(wrongValue, 'body.vehicleType')[0], /received 'KAPAL'$/);
});

test('coerce.date dengan required_error/invalid_type_error lama', () => {
  const ok = createManualScaleRequestSchema.safeParse(
    wrap({ approvalType: 'TIME_BOUND', validUntil: '2026-12-01' }),
  );
  assert.equal(ok.success, true);
  const bad = issuesOf(
    createManualScaleRequestSchema,
    wrap({ approvalType: 'TIME_BOUND', validUntil: 'bukan-tanggal' }),
  );
  assert.deepEqual(messageAt(bad, 'body.validUntil'), ['Invalid end date format']);
});

test('default pada objek tetap menerapkan default field di dalamnya (prefault)', () => {
  assert.deepEqual(triggerAutoAcknowledgeSchemaBody.parse(undefined), {
    ageHours: AUTO_ACKNOWLEDGE_AGE_HOURS,
  });
  assert.deepEqual(triggerAutoAcknowledgeSchemaBody.parse({}), {
    ageHours: AUTO_ACKNOWLEDGE_AGE_HOURS,
  });
  assert.deepEqual(triggerAutoAcknowledgeSchemaBody.parse({ ageHours: 5 }), { ageHours: 5 });
});

test('validateRequest: gagal -> res.fail dengan array issue (path, message) dan status validasi', () => {
  let failed: any;
  let nextCalled = false;
  const res: any = { fail: (data: unknown, opt: unknown) => (failed = { data, opt }) };
  const req: any = { body: { ...validWaste, weightInKgs: 'abc' }, query: {}, params: {} };
  validateRequest(createWasteSchema)(req, res, () => (nextCalled = true));

  assert.equal(nextCalled, false);
  assert.deepEqual(failed.opt, { isValidationError: true });
  assert.ok(Array.isArray(failed.data));
  const item = failed.data.find((i: any) => i.path.join('.') === 'body.weightInKgs');
  assert.equal(item.message, 'weightInKgs must be a number');
  assert.equal(item.code, 'invalid_type');
});

test('validateRequest: sukses meneruskan req.body hasil parse dan memanggil next', () => {
  let nextCalled = false;
  const req: any = { body: { ...validWaste, tidakDikenal: 'dibuang' }, query: {}, params: {} };
  validateRequest(createWasteSchema)(req, {} as any, () => (nextCalled = true));
  assert.equal(nextCalled, true);
  assert.equal(req.body.tidakDikenal, undefined);
  assert.equal(req.body.weightInKgs, 1.5);
});
