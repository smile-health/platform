import { test } from 'node:test';
import assert from 'node:assert/strict';
import ScanWasteBagQrCodeUseCase from '../../src/application/use-cases/waste-bag-qr-code/ScanWasteBagQrCode';
import WasteBagCancellation from '../../src/domain/entities/WasteBagCancellation';
import WasteBagQrCode from '../../src/domain/entities/WasteBagQrCode';
import WasteBagQrCodeRepository from '../../src/domain/repositories/WasteBagQrCodeRepository';
import WasteBagCancellationRepository from '../../src/domain/repositories/WasteBagCancellationRepository';

const QR = '000817112026';
const HF = 10;
const OPERATOR = 'operator';
const label = { qrCode: QR } as WasteBagQrCode;

const wrongWeight = new WasteBagCancellation({
  id: 1,
  wasteBagId: 99,
  wasteBagQrCodeId: QR,
  healthcareFacilityId: HF,
  cancellationReason: 'WRONG_WEIGHT',
  cancelledBy: 'user-uuid',
});

function build(opts: {
  byId?: WasteBagQrCode | string | null;
  activeBag?: boolean;
  latest?: WasteBagCancellation | null;
}) {
  const calls = { byId: 0, findLatest: 0 };
  const qrRepo = {
    getWasteBagQrCodeById: async () => {
      calls.byId++;
      return opts.byId === undefined ? label : opts.byId;
    },
    hasActiveWasteBag: async () => opts.activeBag ?? false,
  } as unknown as WasteBagQrCodeRepository;
  const cancellationRepo = {
    findLatestByQrCode: async () => {
      calls.findLatest++;
      return opts.latest ?? null;
    },
  } as unknown as WasteBagCancellationRepository;
  return { useCase: new ScanWasteBagQrCodeUseCase(qrRepo, cancellationRepo), calls };
}

test('QR baru yang tidak pernah dibatalkan -> label', async () => {
  const { useCase } = build({ latest: null });
  assert.equal(await useCase.execute(QR, HF, OPERATOR), label);
});

test('sanitarian boleh scan', async () => {
  const { useCase } = build({ latest: null });
  assert.equal(await useCase.execute(QR, HF, 'sanitarian'), label);
});

test('role selain operator / sanitarian -> FORBIDDEN_ROLE tanpa validasi QR (PIC1060-16827)', async () => {
  for (const role of ['manager', 'admin', '']) {
    const { useCase, calls } = build({ latest: null });
    assert.equal(await useCase.execute(QR, HF, role), 'FORBIDDEN_ROLE', `role=${role}`);
    assert.equal(calls.byId, 0, `role=${role}`);
  }
});

test('QR salah berat yang belum ditimbang ulang -> CANCELLED (PIC1060-16821)', async () => {
  const { useCase } = build({ latest: wrongWeight });
  assert.equal(await useCase.execute(QR, HF, OPERATOR), 'CANCELLED');
});

test('QR pernah dibatalkan tapi sudah punya kantong aktif (radioaktif lewat masa simpan) -> label', async () => {
  const { useCase, calls } = build({ activeBag: true, latest: wrongWeight });
  assert.equal(await useCase.execute(QR, HF, OPERATOR), label);
  assert.equal(calls.findLatest, 0);
});

test('error dari validasi repository diteruskan apa adanya', async () => {
  for (const code of [
    'FORBIDDEN_ENTITY_MISMATCH',
    'ALREADY_REGISTERED',
    'RADIOACTIVE_STILL_IN_STORAGE',
    'CANCELLED',
    'NOT_FOUND',
  ]) {
    const { useCase, calls } = build({ byId: code, latest: wrongWeight });
    assert.equal(await useCase.execute(QR, HF, OPERATOR), code);
    assert.equal(calls.findLatest, 0, `code=${code}`);
  }
});
