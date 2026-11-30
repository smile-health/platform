import WasteBagQrCode from '../../../domain/entities/WasteBagQrCode';
import WasteBagCancellation from '../../../domain/entities/WasteBagCancellation';
import WasteBagQrCodeRepository from '../../../domain/repositories/WasteBagQrCodeRepository';
import WasteBagCancellationRepository from '../../../domain/repositories/WasteBagCancellationRepository';
import { isOperator } from '../../../shared/utils/role';

export type ReweighScanError =
  | 'FORBIDDEN_ROLE'
  | 'FORBIDDEN_ENTITY_MISMATCH'
  | 'ALREADY_REGISTERED'
  | 'NOT_IN_REWEIGH_LIST'
  | 'CANCELLED_WRONG_CHARACTERISTIC'
  | 'CANCELLED_REPLACED'
  | 'NOT_FOUND';

export interface ReweighScanResult {
  wasteBagQrCode: WasteBagQrCode;
  cancellation: WasteBagCancellation;
}

/**
 * Scan QR untuk timbang ulang kantong yang dibatalkan karena salah berat (PIC1060-16821).
 * Kebalikan scan biasa: hanya valid kalau pembatalan terakhir QR ini di faskes ini WRONG_WEIGHT
 * dan QR-nya belum ditimbang ulang (belum ada kantong aktif).
 * Kode error dibedakan per kasus supaya pesannya benar (PIC1060-16828): label tidak ada ->
 * NOT_FOUND, tidak pernah dibatalkan -> NOT_IN_REWEIGH_LIST, batal salah karakteristik yang
 * menunggu -> CANCELLED_WRONG_CHARACTERISTIC (timbang ulang lewat label baru), salah
 * karakteristik yang sudah dikoreksi -> CANCELLED_REPLACED ("Kode QR ini telah dibatalkan.",
 * tanpa ajakan pakai QR baru karena penggantinya sudah ada; CANCELLED tetap milik scan biasa).
 */
export default class GetWasteBagQrCodeForReweighUseCase {
  constructor(
    private readonly qrCodeRepository: WasteBagQrCodeRepository,
    private readonly cancellationRepository: WasteBagCancellationRepository,
  ) {}

  async execute(
    qrCode: string,
    entityId: number,
    role: string,
  ): Promise<ReweighScanResult | ReweighScanError> {
    // Timbang ulang hanya oleh field user (Operator / Sanitarian), sama dengan /re-input.
    if (!isOperator(role)) return 'FORBIDDEN_ROLE';

    // Kepemilikan dulu, sebelum cek status kantong, supaya status QR faskes lain tidak bocor
    // (PIC1060-16827).
    const wasteBagQrCode = await this.qrCodeRepository.getWasteBagQrCodeLabel(qrCode, entityId);
    if (!wasteBagQrCode) {
      return (await this.qrCodeRepository.isQrCodeOfOtherFacility(qrCode, entityId))
        ? 'FORBIDDEN_ENTITY_MISMATCH'
        : 'NOT_FOUND';
    }

    // Sudah ditimbang ulang -> sudah keluar dari daftar Timbang Ulang.
    if (await this.qrCodeRepository.hasActiveWasteBag(qrCode)) return 'ALREADY_REGISTERED';

    // Pembatalan terakhir yang menentukan: QR salah berat yang sudah ditimbang ulang lalu
    // dibatalkan lagi karena salah karakteristik tidak boleh lewat sini.
    const cancellation = await this.cancellationRepository.findLatestByQrCode(entityId, qrCode);
    if (!cancellation) return 'NOT_IN_REWEIGH_LIST';
    if (cancellation.cancellationReason === 'WRONG_CHARACTERISTIC') {
      // Masih di daftar Timbang Ulang, tapi ditimbang ulang lewat scan label baru
      // (enter-weight/re-input), bukan lewat scan QR lama ini.
      return cancellation.correctedAt ? 'CANCELLED_REPLACED' : 'CANCELLED_WRONG_CHARACTERISTIC';
    }

    return { wasteBagQrCode, cancellation };
  }
}
