import ScheduledEvent from '../../../domain/entities/ScheduledEvent';
import ScheduledEventRepository from '../../../domain/repositories/ScheduleEventRepository';
import { logMessage } from '../../../shared/types/rabbitmq';

// add more here for waste storage (cold or not)
const SCHEDULABLE_EVENTS: string[] = [
    'WASTE_BAG_INTERNAL_LANDFILL_STARTED',
    'WASTE_BAG_COLD_STORED_STARTED',
    'WASTE_BAG_INCINERATION_STARTED',
    'WASTE_BAG_STERILISED_STARTED',
    'WASTE_BAG_FOLLOW_UP_TO_TRANSPORTER',
    'WASTE_BAG_HANDOVER_TO_TRANSPORTER',
    'WASTE_BAG_FOLLOW_UP_TO_TRANSPORTER_EXTERNAL',
    'WASTE_BAG_HANDOVER_TO_TRANSPORTER_EXTERNAL',
    'WASTE_BAG_PICKUP_TO_TRANSPORTER_EXTERNAL',
    'WASTE_BAG_HANDOVER_TO_TREATMENT_EXTERNAL',
    'WASTE_BAG_RECEIVING_TO_TREATMENT_EXTERNAL',
    'WASTE_BAG_STERILISED_EXTERNAL_STARTED',
    'WASTE_BAG_INCENERATES_EXTERNAL_STARTED',
    'WASTE_BAG_LANDFILLED_EXTERNAL_STARTED',
    'WASTE_BAG_ALREADY_RECEIVED',
];

export default class ScheduleEventForWasteStatusUpdateUseCase {
    constructor(private readonly scheduledEventRepository: ScheduledEventRepository) {}

    /** Event type yang memang perlu dijadwalkan. */
    private isSchedulable(event: string): boolean {
        return SCHEDULABLE_EVENTS.includes(event);
    }

    async execute(data: logMessage) {
        const wasteBagIds = data.metadata?.wasteBagIds as string[] | undefined;

        // Jalur batch: satu pesan untuk banyak bag. Tetap ditulis satu baris per
        // bag dengan metadata yang bentuknya sama seperti jalur tunggal, supaya
        // ProcessScheduledEventUseCase (yang membaca metadata.wasteBagId) tidak
        // perlu ikut berubah.
        if (Array.isArray(wasteBagIds)) {
            if (!this.isSchedulable(data.event) || wasteBagIds.length === 0) return;

            // wasteBagIds sengaja dibuang dari metadata per baris: kolomnya
            // varchar(1000), dan ratusan id tidak akan muat.
            const { wasteBagIds: _ignored, ...shared } = data.metadata!;

            const events = wasteBagIds.map(
                (wasteBagId) =>
                    new ScheduledEvent({
                        eventType: data.event,
                        scheduledAt:
                            (data.metadata!.treatmentEndTime as Date) ??
                            (data.metadata!.endTime as Date),
                        createdBy: data.metadata!.createdBy as string,
                        metadata: JSON.stringify({ ...shared, wasteBagId }),
                    }),
            );

            await this.scheduledEventRepository.addEvents(events);
            return;
        }

        if (this.isSchedulable(data.event)) {
            let event: ScheduledEvent = new ScheduledEvent({
                eventType: data.event,
                scheduledAt:
                    (data.metadata!.treatmentEndTime as Date) ?? (data.metadata!.endTime as Date),
                createdBy: data.metadata!.createdBy as string,
                metadata: JSON.stringify(data.metadata),
            });
            const scheduledEvent = await this.scheduledEventRepository.addEvent(event);
            return scheduledEvent;
        }
    }
}
