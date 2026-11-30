import WasteBagQrCode from '../../../domain/entities/WasteBagQrCode';
import WasteBagQrCodeRepository from '../../../domain/repositories/WasteBagQrCodeRepository';
import WasteBagCancellationRepository from '../../../domain/repositories/WasteBagCancellationRepository';
import { isOperator } from '../../../shared/utils/role';

/**
 * Scan QR di menu Pindai mobile (GET /mobile/scan-qr-code/:id).
 * Hanya Operator / Sanitarian; QR faskes lain -> FORBIDDEN_ENTITY_MISMATCH (PIC1060-16827).
 * Validasi umum QR ada di getWasteBagQrCodeById (dipakai juga detail QR web). Aturan khusus
 * scan ditaruh di sini supaya web tidak ikut berubah (PIC1060-16821): QR yang pernah dibatalkan
 * dan belum punya kantong aktif ditolak. Salah berat membebaskan QR di waste_bag
 * (`<qr>_deleted_<id>`), jadi hanya terlihat di waste_bag_cancellation; QR itu di-scan lewat
 * GET /mobile/scan-qr-code/re-weigh/:id.
 */
export default class ScanWasteBagQrCodeUseCase {
  constructor(
    private readonly qrCodeRepository: WasteBagQrCodeRepository,
    private readonly cancellationRepository: WasteBagCancellationRepository,
  ) {}

  async execute(
    qrCode: string,
    entityId: number,
    role: string,
  ): Promise<WasteBagQrCode | null | string> {
    if (!isOperator(role)) return 'FORBIDDEN_ROLE';

    const data = await this.qrCodeRepository.getWasteBagQrCodeById(qrCode, entityId);
    if (data === null || typeof data === 'string') return data;

    // Kantong aktif ada (mis. radioaktif yang masa simpannya sudah lewat): biarkan lolos.
    if (await this.qrCodeRepository.hasActiveWasteBag(qrCode)) return data;

    const cancellation = await this.cancellationRepository.findLatestByQrCode(entityId, qrCode);
    if (cancellation) return 'CANCELLED';

    return data;
  }
}
