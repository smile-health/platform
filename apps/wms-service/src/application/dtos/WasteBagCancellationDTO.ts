import { WasteBagCancellationReason } from '../../domain/entities/WasteBagCancellation';

/** User yang sedang login, diambil dari token (req.user). */
export interface WasteBagCancellationActorDTO {
  userId: number;
  userUuid: string;
  name: string;
  role: string;
  entityId: number;
  entityName: string;
  isHealthcareFacility: boolean;
  isSuperAdmin: boolean;
  entityType: string;
  /** entities.province_id / regency_id apa adanya (varchar), untuk scope wilayah. */
  entityProvinceId: string | null;
  entityRegencyId: string | null;
  user: {
    id: number;
    email: string;
    mobile_phone: string;
    fcm_token: string;
    entity_id: number;
    province_id?: number;
    regency_id?: number;
  };
  entity: {
    id: number;
    province_id?: number;
    regency_id?: number;
  };
}

export interface CancelWasteBagDTO {
  wasteBagQrCodeId: string;
  cancellationReason: WasteBagCancellationReason;
  note?: string | null;
}
