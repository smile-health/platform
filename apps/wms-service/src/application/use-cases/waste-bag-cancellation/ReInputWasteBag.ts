import WasteBag from '../../../domain/entities/WasteBag';
import WasteBagCancellationRepository from '../../../domain/repositories/WasteBagCancellationRepository';
import WasteClassificationRepository from '../../../domain/repositories/WasteClassificationRepository';
import WasteBagQrCodeRepository from '../../../domain/repositories/WasteBagQrCodeRepository';
import { checkQrCodeLabelOwner } from '../waste-bag-qr-code/checkQrCodeLabelOwner';
import { WasteStatusUpdateService } from '../../../domain/services/WasteStatusUpdateService';
import { isOperator } from '../../../shared/utils/role';
import CreateWasteDTO from '../../dtos/CreateWasteDTO';
import { WasteBagCancellationActorDTO } from '../../dtos/WasteBagCancellationDTO';
import CreateWasteUseCase from '../CreateWaste';

export default class ReInputWasteBagUseCase {
  constructor(
    private readonly repo: WasteBagCancellationRepository,
    private readonly createWasteUseCase: CreateWasteUseCase,
    private readonly wasteStatusUpdateService: WasteStatusUpdateService,
    private readonly wasteClassificationRepository: WasteClassificationRepository,
    private readonly wasteBagQrCodeRepository: WasteBagQrCodeRepository,
  ) {}

  async execute(
    token: string,
    previousWasteBagQrCodeId: string,
    data: CreateWasteDTO,
    isRadioActive: boolean,
    actor: WasteBagCancellationActorDTO,
  ): Promise<(WasteBag & { previousWasteBagQrCodeId: string }) | string> {
    if (!isOperator(actor.role)) return 'FORBIDDEN_ROLE';
    if (!actor.isHealthcareFacility) return 'FORBIDDEN_ENTITY_MISMATCH';

    // Label pengganti dulu: kepemilikannya dicek sebelum status kantong apa pun (PIC1060-16827).
    const invalid =
      (await this.validateReplacementLabel(
        data.wasteBagQrCodeId,
        previousWasteBagQrCodeId,
        actor.entityId,
      )) ?? (await this.validatePreviousWasteBag(previousWasteBagQrCodeId, actor.entityId));
    if (invalid) return invalid;

    const result = await this.repo.reInputWasteBag(
      previousWasteBagQrCodeId,
      actor.entityId,
      async (transaction, cancellation) => {
        // Classification diambil sekali di sini lalu diteruskan ke CreateWaste (3 join).
        const classification = await this.wasteClassificationRepository.getWasteClassificationById(
          Number(data.wasteClassificationId),
        );
        if (!classification) return 'WASTE_CLASSIFICATION_NOT_FOUND';

        // Karakteristik baru tidak boleh sama dengan karakteristik kantong yang dibatalkan.
        // Dicek di sini (baris pembatalan sudah di-lock) supaya kode error me-rollback transaksi.
        if (
          cancellation.wasteCharacteristicIdSnapshot != null &&
          Number(classification.wasteCharacteristicsId) ===
            Number(cancellation.wasteCharacteristicIdSnapshot)
        ) {
          return 'WASTE_CHARACTERISTIC_UNCHANGED';
        }

        const outcome = await this.createWasteUseCase.executeWithOutcome(
          token,
          data,
          isRadioActive,
          transaction,
          classification,
        );
        return typeof outcome === 'string' ? outcome : outcome.wasteBag;
      },
    );

    if (typeof result === 'string') return result;

    try {
      this.wasteStatusUpdateService.logInfo(
        `Waste bag re-input, replaces ${previousWasteBagQrCodeId}`,
        'WASTE_BAG_CORRECTED',
        {
          wasteBagId: result.wasteBag.wasteBagQrCodeId,
          healthcareFacilityId: result.cancellation.healthcareFacilityId,
          wasteStatus: 'IN_TEMPORARY_STORAGE',
          updatedBy: actor.userUuid,
          user: actor.user,
          entity: actor.entity,
        },
      );
    } catch (error) {
      console.error('Error publishing waste bag re-input audit trail:', error);
    }

    return { ...result.wasteBag, previousWasteBagQrCodeId };
  }

  /**
   * Kantong lama yang sudah diganti label baru -> "Kode QR ini telah dibatalkan." (PIC1060-16848).
   * Cek tanpa lock; kalau dua request lolos bersamaan, request kedua tetap ditolak di dalam lock
   * repo dengan PREVIOUS_WASTE_BAG_ALREADY_CORRECTED (keputusan PM 20 Nov 2026). Kantong lama
   * faskes lain tidak ketemu di sini (filter faskes), jadi tetap 403 dari repo.
   */
  private async validatePreviousWasteBag(
    previousWasteBagQrCodeId: string,
    entityId: number,
  ): Promise<string | null> {
    const latest = await this.repo.findLatestByQrCode(entityId, previousWasteBagQrCodeId);
    const replaced =
      latest?.cancellationReason === 'WRONG_CHARACTERISTIC' &&
      Boolean(latest.correctedWasteBagId || latest.correctedAt);
    return replaced ? 'PREVIOUS_WASTE_BAG_REPLACED' : null;
  }

  /**
   * Label pengganti wajib label baru milik faskes user (PIC1060-16848). Mencegah juga cabang
   * radioaktif CreateWaste yang meng-update kantong existing alih-alih membuat kantong baru.
   */
  private async validateReplacementLabel(
    qrCode: string,
    previousWasteBagQrCodeId: string,
    entityId: number,
  ): Promise<string | null> {
    if (qrCode === previousWasteBagQrCodeId) return 'QR_CODE_CANCELLED';

    // Kepemilikan dulu, aturan yang sama dengan enter-weight.
    const notOwned = await checkQrCodeLabelOwner(this.wasteBagQrCodeRepository, qrCode, entityId);
    if (notOwned) return notOwned;

    if (await this.wasteBagQrCodeRepository.hasActiveWasteBag(qrCode)) return 'ALREADY_REGISTERED';

    // Tidak ada kantong aktif, tapi pernah dipakai: kantong yang di-soft delete, atau QR batal
    // salah berat yang dibebaskan dari waste_bag dan hanya tercatat di waste_bag_cancellation
    // (masih menunggu timbang ulang, jangan sampai koreksinya hilang).
    if (
      (await this.repo.isQrCodeUsed(qrCode)) ||
      (await this.repo.findLatestByQrCode(entityId, qrCode))
    ) {
      return 'QR_CODE_CANCELLED';
    }
    return null;
  }
}
