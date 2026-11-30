import { test } from 'node:test';
import assert from 'node:assert/strict';
import GetWasteBagQrCodeForReweighUseCase from '../../src/application/use-cases/waste-bag-qr-code/GetWasteBagQrCodeForReweigh';
import WasteBagCancellation, {
  WasteBagCancellationReason,
} from '../../src/domain/entities/WasteBagCancellation';
import WasteBagQrCode from '../../src/domain/entities/WasteBagQrCode';
import WasteBagQrCodeRepository from '../../src/domain/repositories/WasteBagQrCodeRepository';
import WasteBagCancellationRepository from '../../src/domain/repositories/WasteBagCancellationRepository';

const QR = '000817112026';
const HF = 10;

const cancellation = (reason: WasteBagCancellationReason) =>
  new WasteBagCancellation({
    id: 1,
    wasteBagId: 99,
    wasteBagQrCodeId: QR,
    healthcareFacilityId: HF,
    cancellationReason: reason,
    weightInKgsSnapshot: 10.2,
    cancelledBy: 'user-uuid',
  });

const label = { qrCode: QR } as WasteBagQrCode;

function build(opts: {
  activeBag?: boolean;
  latest?: WasteBagCancellation | null;
  label?: WasteBagQrCode | null;
  otherFacility?: boolean;
  calls?: { hasActive: number; findLatest: number };
}) {
  const qrRepo = {
    hasActiveWasteBag: async () => {
      if (opts.calls) opts.calls.hasActive++;
      return opts.activeBag ?? false;
    },
    getWasteBagQrCodeLabel: async () => (opts.label === undefined ? label : opts.label),
    isQrCodeOfOtherFacility: async () => opts.otherFacility ?? false,
  } as unknown as WasteBagQrCodeRepository;
  const cancellationRepo = {
    findLatestByQrCode: async () => {
      if (opts.calls) opts.calls.findLatest++;
      return opts.latest ?? null;
    },
  } as unknown as WasteBagCancellationRepository;
  return new GetWasteBagQrCodeForReweighUseCase(qrRepo, cancellationRepo);
}

test('QR salah berat yang belum ditimbang ulang -> label + data pembatalan', async () => {
  const latest = cancellation('WRONG_WEIGHT');
  const result = await build({ latest }).execute(QR, HF, 'operator');
  assert.deepEqual(result, { wasteBagQrCode: label, cancellation: latest });
});

test('QR yang sudah punya kantong aktif -> ALREADY_REGISTERED', async () => {
  const result = await build({ activeBag: true, latest: cancellation('WRONG_WEIGHT') }).execute(
    QR,
    HF,
    'operator',
  );
  assert.equal(result, 'ALREADY_REGISTERED');
});

test('sanitarian boleh scan timbang ulang', async () => {
  const latest = cancellation('WRONG_WEIGHT');
  const result = await build({ latest }).execute(QR, HF, 'sanitarian');
  assert.deepEqual(result, { wasteBagQrCode: label, cancellation: latest });
});

test('role selain operator / sanitarian -> FORBIDDEN_ROLE', async () => {
  for (const role of ['admin', 'manager', '']) {
    const result = await build({ latest: cancellation('WRONG_WEIGHT') }).execute(QR, HF, role);
    assert.equal(result, 'FORBIDDEN_ROLE', `role=${role}`);
  }
});

test('QR yang tidak pernah dibatalkan -> NOT_IN_REWEIGH_LIST', async () => {
  assert.equal(await build({ latest: null }).execute(QR, HF, 'operator'), 'NOT_IN_REWEIGH_LIST');
});

// PIC1060-16828: salah karakteristik punya pesan sendiri, bukan "tidak ada di daftar Timbang Ulang".
test('pembatalan terakhir salah karakteristik yang menunggu -> CANCELLED_WRONG_CHARACTERISTIC', async () => {
  const result = await build({ latest: cancellation('WRONG_CHARACTERISTIC') }).execute(QR, HF, 'operator');
  assert.equal(result, 'CANCELLED_WRONG_CHARACTERISTIC');
});

// PIC1060-16828 (revisi 27 Nov 2026): kantong sudah diganti label baru, jadi pesannya tanpa
// "Silakan gunakan kode QR baru". Kode sendiri supaya CANCELLED milik scan biasa tidak berubah.
test('salah karakteristik yang sudah dikoreksi pakai label baru -> CANCELLED_REPLACED', async () => {
  const latest = cancellation('WRONG_CHARACTERISTIC');
  latest.correctedWasteBagId = 100;
  latest.correctedAt = new Date();
  assert.equal(await build({ latest }).execute(QR, HF, 'operator'), 'CANCELLED_REPLACED');
});

test('QR tidak terdaftar (tanpa label & tanpa pembatalan) -> NOT_FOUND, bukan NOT_IN_REWEIGH_LIST', async () => {
  const calls = { hasActive: 0, findLatest: 0 };
  const result = await build({ label: null, latest: null, calls }).execute(QR, HF, 'operator');
  assert.equal(result, 'NOT_FOUND');
  assert.deepEqual(calls, { hasActive: 0, findLatest: 0 });
});

test('label QR tidak ada di mana pun -> NOT_FOUND', async () => {
  const result = await build({ latest: cancellation('WRONG_WEIGHT'), label: null }).execute(QR, HF, 'operator');
  assert.equal(result, 'NOT_FOUND');
});

test('QR faskes lain -> FORBIDDEN_ENTITY_MISMATCH sebelum cek status kantong (PIC1060-16827)', async () => {
  for (const activeBag of [true, false]) {
    const calls = { hasActive: 0, findLatest: 0 };
    const result = await build({ label: null, otherFacility: true, activeBag, calls }).execute(
      QR,
      HF,
      'operator',
    );
    assert.equal(result, 'FORBIDDEN_ENTITY_MISMATCH', `activeBag=${activeBag}`);
    assert.deepEqual(calls, { hasActive: 0, findLatest: 0 });
  }
});
