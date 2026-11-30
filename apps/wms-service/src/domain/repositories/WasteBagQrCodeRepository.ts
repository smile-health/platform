import WasteBagQrCode from '../entities/WasteBagQrCode';
import { Readable } from 'stream';

export default interface WasteBagQrCodeRepository {
  createWasteBagQrCode(WasteBagQrCode: WasteBagQrCode): Promise<number>;
  updateWasteBagQrCode(WasteBagQrCode: WasteBagQrCode): Promise<void | null>;
  deleteWasteBagQrCode(id: string, deletedBy?: number): Promise<boolean | string>;
  getWasteBagQrCodeById(id: string, entityId: number): Promise<WasteBagQrCode | null | string>;
  /** Label QR (sumber + klasifikasi) milik faskes ini, tanpa validasi pemakaian. */
  getWasteBagQrCodeLabel(qrCode: string, entityId: number): Promise<WasteBagQrCode | null>;
  /** Ada waste_bag aktif (belum soft delete) yang memakai QR ini. */
  hasActiveWasteBag(qrCode: string): Promise<boolean>;
  /** Label QR ini milik faskes lain (bukan entityId). */
  isQrCodeOfOtherFacility(qrCode: string, entityId: number): Promise<boolean>;
  /** Faskes pemilik label QR ini, null kalau label tidak ada. */
  getQrCodeOwnerFacilityId(qrCode: string): Promise<number | null>;
  getOneByWasteSourceId(id: number): Promise<number | undefined>;
  getAllWasteBagQrCodes(
    limit: number,
    page: number,
    entity_id: string | number | undefined,
    search?: string,
  ): Promise<{
    data: WasteBagQrCode[];
    pagination: {
      total: number;
      pages: number;
      currentPage: number;
      perPage: number;
    };
  }>;
  getWasteBagQrCodeAfterCreateByIds(ids: number[]): Promise<WasteBagQrCode[] | null>;
}
