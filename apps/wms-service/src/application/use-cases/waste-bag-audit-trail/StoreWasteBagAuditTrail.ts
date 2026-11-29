import { AuditTrilStoreService } from '../../../domain/services/AuditTrailingService';
import { logMessage } from '../../../shared/types/rabbitmq';

export default class StoreWasteBagAuditTrailUseCase {
    constructor(private readonly auditTrilStoreService: AuditTrilStoreService) {}

    async execute(payload: logMessage): Promise<void> {
        try {
            // Pesan batch membawa wasteBagIds; keduanya menghasilkan satu baris
            // audit trail per bag, hanya jumlah statement-nya yang berbeda.
            if (Array.isArray(payload.metadata?.wasteBagIds)) {
                await this.auditTrilStoreService.storeAuditTrailBulk(payload);
                return;
            }

            await this.auditTrilStoreService.storeAuditTrail(payload);
        } catch (error) {
            console.error('Error storing audit trail:', error);
            throw new Error('Error storing audit trail ' + error);
        }
    }
}
