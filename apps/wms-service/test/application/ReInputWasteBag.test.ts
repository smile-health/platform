import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Transaction } from 'sequelize';
import ReInputWasteBagUseCase from '../../src/application/use-cases/waste-bag-cancellation/ReInputWasteBag';
import CreateWasteUseCase from '../../src/application/use-cases/CreateWaste';
import CreateWasteDTO from '../../src/application/dtos/CreateWasteDTO';
import { WasteBagCancellationActorDTO } from '../../src/application/dtos/WasteBagCancellationDTO';
import WasteBag from '../../src/domain/entities/WasteBag';
import WasteBagCancellation from '../../src/domain/entities/WasteBagCancellation';
import WasteClassification from '../../src/domain/entities/WasteClassification';
import WasteBagCancellationRepository from '../../src/domain/repositories/WasteBagCancellationRepository';
import WasteClassificationRepository from '../../src/domain/repositories/WasteClassificationRepository';
import WasteBagQrCodeRepository from '../../src/domain/repositories/WasteBagQrCodeRepository';
import { WasteStatusUpdateService } from '../../src/domain/services/WasteStatusUpdateService';

// PIC1060-16818: re-input kantong batal salah karakteristik ditolak kalau karakteristiknya sama.

const OLD_QR = 'QR-OLD';
const NEW_QR = 'QR-NEW';
const HF = 10;
const OLD_CHARACTERISTIC = 5;

const actor = {
  role: 'operator',
  isHealthcareFacility: true,
  entityId: HF,
  userUuid: 'user-uuid',
} as WasteBagCancellationActorDTO;

const data = { wasteBagQrCodeId: NEW_QR, wasteClassificationId: 7 } as CreateWasteDTO;

const cancellation = (snapshot: number | null) =>
  new WasteBagCancellation({
    id: 1,
    wasteBagId: 99,
    wasteBagQrCodeId: OLD_QR,
    healthcareFacilityId: HF,
    cancellationReason: 'WRONG_CHARACTERISTIC',
    wasteCharacteristicIdSnapshot: snapshot,
    cancelledBy: 'user-uuid',
  });

type BuildOpts = {
  snapshot: number | null;
  newCharacteristic?: number;
  noClassification?: boolean;
  /** Faskes pemilik label pengganti; null = label tidak terdaftar. Default faskes user. */
  labelOwner?: number | null;
  /** Label pengganti sudah dipakai kantong aktif. */
  labelActive?: boolean;
  /** Label pengganti pernah dipakai kantong yang sudah di-soft delete. */
  labelUsed?: boolean;
  /** Pembatalan terakhir per QR di faskes user (QR lama dan/atau label pengganti). */
  latestByQr?: Record<string, WasteBagCancellation>;
  /** Kode yang dikembalikan repo dari dalam lock (mis. race). */
  repoResult?: string;
};

function build(opts: BuildOpts) {
  const classification = {
    wasteCharacteristicsId: opts.newCharacteristic ?? OLD_CHARACTERISTIC,
  } as WasteClassification;
  const calls = {
    getClassification: 0,
    reInput: 0,
    createArgs: [] as unknown[][],
    callbackResult: undefined as unknown,
  };
  const newBag = { wasteBagQrCodeId: NEW_QR } as WasteBag;

  const repo = {
    isQrCodeUsed: async () => opts.labelUsed ?? false,
    findLatestByQrCode: async (hf: number, qr: string) =>
      hf === HF ? (opts.latestByQr?.[qr] ?? null) : null,
    // Meniru repo: callback mengembalikan kode error -> transaksi di-rollback, kode diteruskan.
    reInputWasteBag: async (
      _prev: string,
      _hf: number,
      createNewBag: (t: Transaction, c: WasteBagCancellation) => Promise<WasteBag | string>,
    ) => {
      calls.reInput++;
      if (opts.repoResult) return opts.repoResult;
      const c = cancellation(opts.snapshot);
      const result = await createNewBag({} as Transaction, c);
      calls.callbackResult = result;
      return typeof result === 'string' ? result : { cancellation: c, wasteBag: result };
    },
  } as unknown as WasteBagCancellationRepository;
  const classificationRepository = {
    getWasteClassificationById: async () => {
      calls.getClassification++;
      return opts.noClassification ? null : classification;
    },
  } as unknown as WasteClassificationRepository;
  const createWaste = {
    executeWithOutcome: async (...args: unknown[]) => {
      calls.createArgs.push(args);
      return { wasteBag: newBag, created: true };
    },
  } as unknown as CreateWasteUseCase;
  const statusService = { logInfo: () => {} } as unknown as WasteStatusUpdateService;
  const qrCodeRepository = {
    getQrCodeOwnerFacilityId: async () => (opts.labelOwner === undefined ? HF : opts.labelOwner),
    hasActiveWasteBag: async () => opts.labelActive ?? false,
  } as unknown as WasteBagQrCodeRepository;

  const useCase = new ReInputWasteBagUseCase(
    repo,
    createWaste,
    statusService,
    classificationRepository,
    qrCodeRepository,
  );
  return { useCase, calls, classification };
}

const corrected = (reason: 'WRONG_CHARACTERISTIC' | 'WRONG_WEIGHT', qr: string, correctedAt: Date | null) =>
  new WasteBagCancellation({
    id: 2,
    wasteBagId: 98,
    wasteBagQrCodeId: qr,
    healthcareFacilityId: HF,
    cancellationReason: reason,
    cancelledBy: 'user-uuid',
    correctedAt,
  });

test('karakteristik sama dengan snapshot -> WASTE_CHARACTERISTIC_UNCHANGED dari dalam transaksi, kantong tidak dibuat', async () => {
  const { useCase, calls } = build({ snapshot: OLD_CHARACTERISTIC });
  const result = await useCase.execute('token', OLD_QR, data, false, actor);
  assert.equal(result, 'WASTE_CHARACTERISTIC_UNCHANGED');
  // Kode dikembalikan dari callback, jadi repo me-rollback (corrected_* tetap NULL).
  assert.equal(calls.callbackResult, 'WASTE_CHARACTERISTIC_UNCHANGED');
  assert.equal(calls.createArgs.length, 0);
});

test('karakteristik beda -> kantong dibuat, classification diambil sekali dan diteruskan ke CreateWaste', async () => {
  const { useCase, calls, classification } = build({ snapshot: OLD_CHARACTERISTIC, newCharacteristic: 6 });
  const result = await useCase.execute('token', OLD_QR, data, false, actor);
  assert.equal(typeof result, 'object');
  assert.equal((result as { previousWasteBagQrCodeId: string }).previousWasteBagQrCodeId, OLD_QR);
  assert.equal(calls.getClassification, 1);
  assert.equal(calls.createArgs.length, 1);
  assert.equal(calls.createArgs[0][4], classification);
});

test('snapshot karakteristik kosong (data lama) -> tidak dicek, kantong dibuat', async () => {
  const { useCase, calls } = build({ snapshot: null });
  const result = await useCase.execute('token', OLD_QR, data, false, actor);
  assert.equal(typeof result, 'object');
  assert.equal(calls.createArgs.length, 1);
});

test('classification tidak ditemukan -> WASTE_CLASSIFICATION_NOT_FOUND, kantong tidak dibuat', async () => {
  const { useCase, calls } = build({ snapshot: OLD_CHARACTERISTIC, noClassification: true });
  const result = await useCase.execute('token', OLD_QR, data, false, actor);
  assert.equal(result, 'WASTE_CLASSIFICATION_NOT_FOUND');
  assert.equal(calls.createArgs.length, 0);
});

// PIC1060-16848: validasi label pengganti dan kantong lama yang sudah diganti, sebelum transaksi.

test('label pengganti = QR kantong lama -> QR_CODE_CANCELLED, repo tidak dipanggil (item 5)', async () => {
  const { useCase, calls } = build({ snapshot: OLD_CHARACTERISTIC, newCharacteristic: 6 });
  const result = await useCase.execute('token', OLD_QR, { ...data, wasteBagQrCodeId: OLD_QR }, false, actor);
  assert.equal(result, 'QR_CODE_CANCELLED');
  assert.equal(calls.reInput, 0);
});

test('kantong lama sudah diganti label baru -> PREVIOUS_WASTE_BAG_REPLACED (item 4)', async () => {
  const { useCase, calls } = build({
    snapshot: OLD_CHARACTERISTIC,
    newCharacteristic: 6,
    latestByQr: { [OLD_QR]: corrected('WRONG_CHARACTERISTIC', OLD_QR, new Date()) },
  });
  assert.equal(await useCase.execute('token', OLD_QR, data, false, actor), 'PREVIOUS_WASTE_BAG_REPLACED');
  assert.equal(calls.reInput, 0);
});

test('race: lolos cek awal tapi repo menemukan sudah dikoreksi -> PREVIOUS_WASTE_BAG_ALREADY_CORRECTED tetap', async () => {
  const { useCase } = build({
    snapshot: OLD_CHARACTERISTIC,
    repoResult: 'PREVIOUS_WASTE_BAG_ALREADY_CORRECTED',
  });
  assert.equal(
    await useCase.execute('token', OLD_QR, data, false, actor),
    'PREVIOUS_WASTE_BAG_ALREADY_CORRECTED',
  );
});

test('label pengganti milik faskes lain -> FORBIDDEN_ENTITY_MISMATCH, tidak dibuat (item 2)', async () => {
  const { useCase, calls } = build({ snapshot: OLD_CHARACTERISTIC, newCharacteristic: 6, labelOwner: HF + 1 });
  assert.equal(await useCase.execute('token', OLD_QR, data, false, actor), 'FORBIDDEN_ENTITY_MISMATCH');
  assert.equal(calls.reInput, 0);
});

test('label pengganti tidak terdaftar -> QR_CODE_NOT_FOUND', async () => {
  const { useCase, calls } = build({ snapshot: OLD_CHARACTERISTIC, newCharacteristic: 6, labelOwner: null });
  assert.equal(await useCase.execute('token', OLD_QR, data, false, actor), 'QR_CODE_NOT_FOUND');
  assert.equal(calls.reInput, 0);
});

test('label pengganti dipakai kantong aktif -> ALREADY_REGISTERED (item 3)', async () => {
  const { useCase, calls } = build({ snapshot: OLD_CHARACTERISTIC, newCharacteristic: 6, labelActive: true });
  assert.equal(await useCase.execute('token', OLD_QR, data, false, actor), 'ALREADY_REGISTERED');
  assert.equal(calls.reInput, 0);
});

test('label pengganti = QR batal salah berat yang menunggu timbang ulang -> QR_CODE_CANCELLED (item 1)', async () => {
  const { useCase, calls } = build({
    snapshot: OLD_CHARACTERISTIC,
    newCharacteristic: 6,
    latestByQr: { [NEW_QR]: corrected('WRONG_WEIGHT', NEW_QR, null) },
  });
  assert.equal(await useCase.execute('token', OLD_QR, data, false, actor), 'QR_CODE_CANCELLED');
  assert.equal(calls.reInput, 0);
});

test('label pengganti pernah dipakai kantong yang sudah dihapus -> QR_CODE_CANCELLED', async () => {
  const { useCase, calls } = build({ snapshot: OLD_CHARACTERISTIC, newCharacteristic: 6, labelUsed: true });
  assert.equal(await useCase.execute('token', OLD_QR, data, false, actor), 'QR_CODE_CANCELLED');
  assert.equal(calls.reInput, 0);
});

test('kantong lama sudah diganti DAN label pengganti faskes lain -> 403 dulu (kepemilikan sebelum status)', async () => {
  const { useCase } = build({
    snapshot: OLD_CHARACTERISTIC,
    labelOwner: HF + 1,
    latestByQr: { [OLD_QR]: corrected('WRONG_CHARACTERISTIC', OLD_QR, new Date()) },
  });
  assert.equal(await useCase.execute('token', OLD_QR, data, false, actor), 'FORBIDDEN_ENTITY_MISMATCH');
});
