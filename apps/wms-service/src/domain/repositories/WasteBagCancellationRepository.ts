import type { Transaction } from 'sequelize';
import WasteBag from '../entities/WasteBag';
import WasteBagCancellation, { WasteBagCancellationReason } from '../entities/WasteBagCancellation';
import { PaginationResult } from '../../shared/utils/pagination';

export type CancelWasteBagInput = {
  wasteBagQrCodeId: string;
  healthcareFacilityId: number;
  cancellationReason: WasteBagCancellationReason;
  note?: string | null;
  cancelledBy: string;
  /** users.id, karena waste_bag.deleted_by bertipe BIGINT. */
  deletedBy: number;
};

export type CancelWasteBagError =
  | 'WASTE_BAG_NOT_FOUND'
  | 'FORBIDDEN_ENTITY_MISMATCH'
  | 'INVALID_WASTE_BAG_STATUS'
  | 'WASTE_BAG_ALREADY_GROUPED';

export type ReInputWasteBagError =
  | 'PREVIOUS_WASTE_BAG_NOT_CANCELLED'
  | 'FORBIDDEN_ENTITY_MISMATCH'
  | 'PREVIOUS_WASTE_BAG_ALREADY_CORRECTED';

export type WasteBagCancellationDetail = WasteBagCancellation & {
  wasteCharacteristicName: string | null;
  wasteCharacteristicParentName: string | null;
  wasteTypeName: string | null;
  wasteSourceName: string | null;
  cancelledByName: string | null;
  acknowledgedByName: string | null;
  correctedWasteBagQrCodeId: string | null;
};

export type WasteBagCancellationAckStatus = 'ACKNOWLEDGED' | 'UNACKNOWLEDGED';

export type WasteBagCancellationHistoryFilter = {
  startDate?: string;
  endDate?: string;
  provinceId?: string;
  regencyId?: string;
  healthcareFacilityId?: number;
  wasteBagQrCodeId?: string;
  status?: WasteBagCancellationAckStatus;
};

export type WasteBagCancellationHistoryItem = WasteBagCancellationDetail & {
  healthcareFacilityName: string | null;
};

/** Filter opsional list & count "perlu input ulang". */
export type PendingReInputFilter = {
  /** Cocok sebagian dengan QR asli. */
  search?: string;
  cancellationReason?: WasteBagCancellationReason;
};

/** Item list "perlu input ulang": data kantong lama + ringkasan pembatalannya. */
export type PendingReInputWasteBag = WasteBag & {
  cancellation: {
    id: number;
    cancellationReason: WasteBagCancellationReason;
    note: string | null;
    cancelledAt: Date;
  };
};

/** Detail + wilayah faskes, untuk cek akses admin wilayah. */
export type WasteBagCancellationDetailWithFacility = WasteBagCancellationHistoryItem & {
  healthcareFacilityProvinceId: string | null;
  healthcareFacilityRegencyId: string | null;
};

export default interface WasteBagCancellationRepository {
  cancelWasteBag(input: CancelWasteBagInput): Promise<WasteBagCancellation | CancelWasteBagError>;
  deleteScheduledEventsByWasteBag(wasteBagQrCodeId: string, deletedBy: number): Promise<void>;
  getAllPendingReInput(
    healthcareFacilityId: number,
    filter: PendingReInputFilter,
    limit: number,
    page: number,
    lang?: string,
  ): Promise<PaginationResult<PendingReInputWasteBag>>;
  countPendingReInput(healthcareFacilityId: number, filter?: PendingReInputFilter): Promise<number>;
  getHistory(
    filter: WasteBagCancellationHistoryFilter,
    limit: number,
    page: number,
    lang?: string,
  ): Promise<PaginationResult<WasteBagCancellationHistoryItem>>;
  getById(id: number): Promise<WasteBagCancellation | null>;
  getDetailById(id: number, lang?: string): Promise<WasteBagCancellationDetailWithFacility | null>;
  getUserName(userUuid: string): Promise<string | null>;
  acknowledge(id: number, acknowledgedBy: string): Promise<void>;
  /** QR sudah pernah dipakai kantong mana pun, termasuk yang sudah soft delete. */
  isQrCodeUsed(wasteBagQrCodeId: string): Promise<boolean>;
  /**
   * Berat (kg) pembatalan salah berat terakhir untuk QR asli ini di faskes ini, untuk cek
   * berat tidak berubah. null kalau tidak ada pembatalan salah berat / snapshot kosong.
   */
  findLatestWrongWeightSnapshotKg(
    healthcareFacilityId: number,
    wasteBagQrCodeId: string,
  ): Promise<number | null>;
  /** Pembatalan terakhir (alasan apa pun) untuk QR ini di faskes ini. */
  findLatestByQrCode(
    healthcareFacilityId: number,
    wasteBagQrCodeId: string,
  ): Promise<WasteBagCancellation | null>;
  /**
   * Lock baris pembatalan, validasi, jalankan createNewBag di transaksi yang sama,
   * lalu tandai kantong lama sudah dikoreksi. Rollback kalau createNewBag gagal
   * (mengembalikan kode error).
   */
  reInputWasteBag(
    previousWasteBagQrCodeId: string,
    healthcareFacilityId: number,
    createNewBag: (
      transaction: Transaction,
      cancellation: WasteBagCancellation,
    ) => Promise<WasteBag | string>,
  ): Promise<
    { cancellation: WasteBagCancellation; wasteBag: WasteBag } | ReInputWasteBagError | string
  >;
}
