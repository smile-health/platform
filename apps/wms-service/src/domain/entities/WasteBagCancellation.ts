export type WasteBagCancellationReason = 'WRONG_WEIGHT' | 'WRONG_CHARACTERISTIC';

/** Batas auto acknowledge oleh cron: kantong batal yang belum di-ack di-ack sistem setelah 47 jam. */
export const AUTO_ACKNOWLEDGE_AGE_HOURS = 47;

export default class WasteBagCancellation {
  public id?: number;
  public wasteBagId: number;
  public wasteBagQrCodeId: string;
  public healthcareFacilityId: number;
  public cancellationReason: WasteBagCancellationReason;
  public note?: string | null;
  public wasteCharacteristicIdSnapshot?: number | null;
  public wasteSourceIdSnapshot?: number | null;
  public weightInKgsSnapshot?: number | null;
  public cancelledBy: string;
  public cancelledAt?: Date;
  public acknowledgedBy?: string | null;
  public acknowledgedAt?: Date | null;
  public isAutoAcknowledged?: boolean;
  public correctedWasteBagId?: number | null;
  public correctedAt?: Date | null;

  constructor(data: {
    id?: number;
    wasteBagId: number;
    wasteBagQrCodeId: string;
    healthcareFacilityId: number;
    cancellationReason: WasteBagCancellationReason;
    note?: string | null;
    wasteCharacteristicIdSnapshot?: number | null;
    wasteSourceIdSnapshot?: number | null;
    weightInKgsSnapshot?: number | null;
    cancelledBy: string;
    cancelledAt?: Date;
    acknowledgedBy?: string | null;
    acknowledgedAt?: Date | null;
    isAutoAcknowledged?: boolean;
    correctedWasteBagId?: number | null;
    correctedAt?: Date | null;
  }) {
    this.id = data.id;
    this.wasteBagId = data.wasteBagId;
    this.wasteBagQrCodeId = data.wasteBagQrCodeId;
    this.healthcareFacilityId = data.healthcareFacilityId;
    this.cancellationReason = data.cancellationReason;
    this.note = data.note;
    this.wasteCharacteristicIdSnapshot = data.wasteCharacteristicIdSnapshot;
    this.wasteSourceIdSnapshot = data.wasteSourceIdSnapshot;
    this.weightInKgsSnapshot = data.weightInKgsSnapshot;
    this.cancelledBy = data.cancelledBy;
    this.cancelledAt = data.cancelledAt;
    this.acknowledgedBy = data.acknowledgedBy;
    this.acknowledgedAt = data.acknowledgedAt;
    this.isAutoAcknowledged = data.isAutoAcknowledged ?? false;
    this.correctedWasteBagId = data.correctedWasteBagId;
    this.correctedAt = data.correctedAt;
  }
}
