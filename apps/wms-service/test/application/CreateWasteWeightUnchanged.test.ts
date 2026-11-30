import { test, mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import CreateWasteUseCase from '../../src/application/use-cases/CreateWaste';
import CreateWasteDTO from '../../src/application/dtos/CreateWasteDTO';
import WasteBag from '../../src/domain/entities/WasteBag';
import WasteClassification from '../../src/domain/entities/WasteClassification';
import WasteBagRepository from '../../src/domain/repositories/WasteBagRepository';
import WasteClassificationRepository from '../../src/domain/repositories/WasteClassificationRepository';
import WasteBagCancellationRepository from '../../src/domain/repositories/WasteBagCancellationRepository';
import WasteBagQrCodeRepository from '../../src/domain/repositories/WasteBagQrCodeRepository';
import { WasteStatusUpdateService } from '../../src/domain/services/WasteStatusUpdateService';
import WasteBagModel from '../../src/infrastructure/database/models/WasteBagModel';

// PIC1060-16818: input biasa QR yang dibebaskan pembatalan salah berat ditolak kalau beratnya sama.

const QR = '000817112026';
const HF = 10;
const classification = { minimunDecayDay: 0, tempStorageMaxHours: 48 } as WasteClassification;

const data = (weightInKgs: number) =>
  ({
    healthcareFacilityId: HF,
    wasteClassificationId: 7,
    wasteBagQrCodeId: QR,
    weightInKgs,
    createdBy: 'user-uuid',
  }) as CreateWasteDTO;

afterEach(() => mock.restoreAll());

function build(
  previousWeight: number | null,
  qrOwner: number | null = HF,
  activeBag: Record<string, unknown> | null = null,
) {
  // Panggilan findOne pertama = kantong aktif dengan QR ini; sisanya (soft-deleted) tidak ada.
  let findOneCalls = 0;
  mock.method(WasteBagModel, 'findOne', async () => (findOneCalls++ === 0 ? activeBag : null));

  const calls = { createWasteBag: 0, getClassification: 0 };
  const wasteBagRepository = {
    createWasteBag: async (bag: WasteBag) => {
      calls.createWasteBag++;
      return bag;
    },
  } as unknown as WasteBagRepository;
  const classificationRepository = {
    getWasteClassificationById: async () => {
      calls.getClassification++;
      return classification;
    },
  } as unknown as WasteClassificationRepository;
  const cancellationRepository = {
    findLatestWrongWeightSnapshotKg: async () => previousWeight,
  } as unknown as WasteBagCancellationRepository;
  const statusService = { logInfo: () => {} } as unknown as WasteStatusUpdateService;
  const qrCodeRepository = {
    getQrCodeOwnerFacilityId: async () => qrOwner,
  } as unknown as WasteBagQrCodeRepository;

  const useCase = new CreateWasteUseCase(
    wasteBagRepository,
    statusService,
    classificationRepository,
    cancellationRepository,
    qrCodeRepository,
  );
  return { useCase, calls };
}

test('berat sama dengan snapshot salah berat (10.200 = 10,2) -> WASTE_WEIGHT_UNCHANGED, kantong tidak dibuat', async () => {
  const { useCase, calls } = build(10.2);
  assert.equal(await useCase.executeWithOutcome('token', data(10.2), false), 'WASTE_WEIGHT_UNCHANGED');
  assert.equal(await useCase.executeWithOutcome('token', data(10.200), false), 'WASTE_WEIGHT_UNCHANGED');
  assert.equal(calls.createWasteBag, 0);
});

test('berat beda dengan snapshot salah berat -> kantong dibuat', async () => {
  const { useCase, calls } = build(10.2);
  const outcome = await useCase.executeWithOutcome('token', data(10.25), false);
  assert.equal(typeof outcome, 'object');
  assert.equal(calls.createWasteBag, 1);
});

test('QR tanpa pembatalan salah berat -> kantong dibuat', async () => {
  const { useCase, calls } = build(null);
  const outcome = await useCase.executeWithOutcome('token', data(10.2), false);
  assert.equal(typeof outcome, 'object');
  assert.equal(calls.createWasteBag, 1);
});

test('classification dari pemanggil dipakai, tidak di-query ulang', async () => {
  const { useCase, calls } = build(null);
  await useCase.executeWithOutcome('token', data(10.2), false, undefined, classification);
  assert.equal(calls.getClassification, 0);
});

// PIC1060-16827: POST /mobile/enter-weight (execute) cek role dan pemilik label QR dulu.

test('enter-weight: role selain operator / sanitarian -> FORBIDDEN_ROLE, kantong tidak dibuat', async () => {
  for (const role of ['manager', 'admin', '']) {
    const { useCase, calls } = build(null);
    assert.equal(await useCase.execute('token', data(2.7), false, role), 'FORBIDDEN_ROLE', `role=${role}`);
    assert.equal(calls.createWasteBag, 0);
  }
});

test('enter-weight: label QR milik faskes lain -> FORBIDDEN_ENTITY_MISMATCH, kantong tidak dibuat', async () => {
  const { useCase, calls } = build(null, HF + 1);
  assert.equal(await useCase.execute('token', data(2.7), false, 'sanitarian'), 'FORBIDDEN_ENTITY_MISMATCH');
  assert.equal(calls.getClassification, 0);
  assert.equal(calls.createWasteBag, 0);
});

test('enter-weight: label QR tidak ada -> QR_CODE_NOT_FOUND, kantong tidak dibuat', async () => {
  const { useCase, calls } = build(null, null);
  assert.equal(await useCase.execute('token', data(2.7), false, 'operator'), 'QR_CODE_NOT_FOUND');
  assert.equal(calls.createWasteBag, 0);
});

test('enter-weight: operator dengan label faskes sendiri -> kantong dibuat', async () => {
  const { useCase, calls } = build(null);
  const outcome = await useCase.execute('token', data(2.7), false, 'operator');
  assert.equal(typeof outcome, 'object');
  assert.equal(calls.createWasteBag, 1);
});

// PIC1060-16828: QR yang sudah punya kantong aktif ditolak sebelum insert, bukan 500 unique constraint.

const fakeActiveBag = () => {
  const state = { saved: 0 };
  const bag = {
    set: () => {},
    save: async () => {
      state.saved++;
    },
    get: () => ({ wasteBagQrCodeId: QR }),
  };
  return { bag, state };
};

test('QR sudah punya kantong aktif (koreksi kedua) -> ALREADY_REGISTERED, kantong tidak dibuat', async () => {
  const { bag } = fakeActiveBag();
  const { useCase, calls } = build(10.2, HF, bag);
  assert.equal(await useCase.execute('token', data(2.9), false, 'sanitarian'), 'ALREADY_REGISTERED');
  assert.equal(calls.createWasteBag, 0);
});

test('radioaktif dengan kantong aktif -> tetap update kantong lama (bukan ALREADY_REGISTERED)', async () => {
  const { bag, state } = fakeActiveBag();
  const { useCase, calls } = build(null, HF, bag);
  const outcome = await useCase.executeWithOutcome('token', data(2.9), true);
  assert.equal(typeof outcome, 'object');
  assert.equal((outcome as { created: boolean }).created, false);
  assert.equal(state.saved, 1);
  assert.equal(calls.createWasteBag, 0);
});
