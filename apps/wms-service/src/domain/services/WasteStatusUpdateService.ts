export interface WasteStatusUpdateService {
    logInfo(message: string, event: string, metadata?: Record<string, unknown>): void;
    logInfoAsync(message: string, event: string, metadata?: Record<string, unknown>): Promise<void>
    /**
     * Terbitkan satu pesan untuk banyak waste bag sekaligus, bukan satu pesan
     * per bag. Consumer-nya tetap menulis satu baris audit trail / scheduled
     * event per bag, jadi bentuk datanya tidak berubah.
     */
    logInfoBatch(
        message: string,
        event: string,
        wasteBagIds: string[],
        metadata?: Record<string, unknown>,
    ): Promise<void>;
    logError(error: Error, event: string, metadata?: Record<string, unknown>): void;
}
