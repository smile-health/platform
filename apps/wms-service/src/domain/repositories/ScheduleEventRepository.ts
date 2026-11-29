import ScheduledEvents from '../entities/ScheduledEvent';

export default interface ScheduledEventRepository {
    addEvent(event: ScheduledEvents): Promise<ScheduledEvents>;
    /** Simpan banyak event dalam satu bulkCreate. */
    addEvents(events: ScheduledEvents[]): Promise<void>;
    getEventsForProcessing(): Promise<ScheduledEvents[]>;
    getEventsForDailyProcessing(): Promise<ScheduledEvents[]>;
    updateEventsForProcessing(ids: number[]): Promise<void>;
    removeEvent(id: number, deletedBy?: number): Promise<boolean>;
    failEvent(id: number): Promise<boolean>;
}
