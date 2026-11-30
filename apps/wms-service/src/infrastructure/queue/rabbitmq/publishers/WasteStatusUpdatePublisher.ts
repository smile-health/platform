import rabbitmqConfig from '../../../../config/rabbitmq.config';
import { WasteStatusUpdateService } from '../../../../domain/services/WasteStatusUpdateService';
import { logMessage } from '../../../../shared/types/rabbitmq';
import { getChannel } from '../rabbitmq';
import { perfScope } from '../../../../shared/utils/perf';

// Dicek saat dipanggil, bukan saat module di-load, karena NODE_ENV berasal dari
// dotenv.config() di server.ts.
const isDevelopment = () => process.env.NODE_ENV === 'development';

export default class WasteStatusUpdatePublisher implements WasteStatusUpdateService {
    logInfo(message: string, event: string, metadata?: Record<string, unknown>): void {
        const log: logMessage = {
            level: 'INFO',
            message,
            event,
            timestamp: new Date().toISOString(),
            metadata,
        };

        const channel = getChannel();

        if (isDevelopment()) console.log('[RABBITMQ] publishing log', log);

        channel.publish(
            rabbitmqConfig.EXCHANGE,
            rabbitmqConfig.WASTE_STATUS_UPDATE.ROUTING_KEY,
            Buffer.from(JSON.stringify(log)),
            {
                persistent: true,
            },
        );

        channel.waitForConfirms();
    }

    async logInfoAsync(message: string, event: string, metadata?: Record<string, unknown>): Promise<void> {
        const log: logMessage = {
            level: 'INFO',
            message,
            event,
            timestamp: new Date().toISOString(),
            metadata,
        };

        const channel = getChannel();

        if (isDevelopment()) console.log('[RABBITMQ] publishing log', log);

        channel.publish(
            rabbitmqConfig.EXCHANGE,
            rabbitmqConfig.WASTE_STATUS_UPDATE.ROUTING_KEY,
            Buffer.from(JSON.stringify(log)),
            {
                persistent: true,
            },
        );

        await channel.waitForConfirms();
    }

    async logInfoBatch(
        message: string,
        event: string,
        wasteBagIds: string[],
        metadata?: Record<string, unknown>,
    ): Promise<void> {
        if (wasteBagIds.length === 0) return;

        const log: logMessage = {
            level: 'INFO',
            message,
            event,
            timestamp: new Date().toISOString(),
            metadata: { ...metadata, wasteBagIds },
        };

        const channel = getChannel();

        if (isDevelopment()) {
            console.log('[RABBITMQ] publishing batch log', event, wasteBagIds.length);
        }

        channel.publish(
            rabbitmqConfig.EXCHANGE,
            rabbitmqConfig.WASTE_STATUS_UPDATE.ROUTING_KEY,
            Buffer.from(JSON.stringify(log)),
            {
                persistent: true,
            },
        );

        // Satu kali saja untuk seluruh batch. logInfo memanggil ini per bag
        // tanpa await, yang menyisakan promise menggantung sebanyak jumlah bag.
        //
        // Catatan: channel-nya dipakai bersama seluruh proses, jadi ini ikut
        // menunggu confirm milik pesan lain yang masih menggantung.
        const perf = perfScope('mq');
        await channel.waitForConfirms();
        perf.mark('waitForConfirms');
    }

    logError(error: Error, event: string, metadata?: Record<string, unknown>): void {
        const log: logMessage = {
            level: 'ERROR',
            message: error.message || 'An error occurred',
            event,
            timestamp: new Date().toISOString(),
            metadata,
        };
        const channel = getChannel();

        channel.publish(
            rabbitmqConfig.EXCHANGE,
            rabbitmqConfig.WASTE_STATUS_UPDATE.ROUTING_KEY,
            Buffer.from(JSON.stringify(log)),
            {
                persistent: true,
            },
        );
    }
}
