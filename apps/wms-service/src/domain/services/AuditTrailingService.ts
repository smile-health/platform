import { logMessage } from '../../shared/types/rabbitmq';
import WasteBagAuditTrail from '../entities/WasteBagAuditTrail';

export interface AuditTrilStoreService {
    storeAuditTrail(payload: logMessage): Promise<void>;
    /**
     * Tulis audit trail untuk banyak bag sekaligus (payload.metadata.wasteBagIds)
     * dengan satu bulkCreate. Tetap satu baris per bag.
     */
    storeAuditTrailBulk(payload: logMessage): Promise<void>;
    getAllWasteBagAuditTrails(
        limit: number,
        page: number,
        search?: string,
        wasteBagId?: string,
        healthcareFacilityId?: string,
        transporterId?: string,
        thirdPartyProviderId?: string,
    ): Promise<{
        data: WasteBagAuditTrail[];
        pagination: {
            total: number;
            pages: number;
            currentPage: number;
            perPage: number;
        };
    }>;
}
