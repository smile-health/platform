import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

const followUpTransportWasteSchemaBody = z.object({
    wasteBagQrCodeIds: z.array(z.string().min(1, { message: 'wasteBagQrCodeId is required' })),
    handoverLattitude: z.number({ error: typeMessage('handoverLattitude is required') }).optional(),
    handoverLongitude: z.number({ error: typeMessage('handoverLongitude is required') }).optional(),
    providerType: z.string({ error: typeMessage('providerType is required') }),
    transporterVehicleId: z
        .number({ error: typeMessage('transporterVehicleId is required') })
        .int()
        .positive({ message: 'transporterVehicleId must be a positive integer' })
        .optional(),
    transporterOperatorId: z.string({ error: typeMessage('transporterOperatorId is required') }).optional(),
    startTime: z.preprocess(
        (val) => {
            if (typeof val === 'string' || typeof val === 'number') {
                const date = new Date(val);
                return isNaN(date.getTime()) ? undefined : date;
            }
            return val;
        },
        z.date({
            message: 'treatmentStartTime must be a valid date',
        }),
    ),
    endTime: z.preprocess(
        (val) => {
            if (typeof val === 'string' || typeof val === 'number') {
                const date = new Date(val);
                return isNaN(date.getTime()) ? undefined : date;
            }
            return val;
        },
        z.date({
            message: 'treatmentEndTime must be a valid date',
        }),
    ),
    treatmentProviderId: z
        .number({ error: typeMessage('treatmentProviderId is required') })
        .int()
        .positive({ message: 'treatmentProviderId must be a positive integer' })
        .optional(),
    treatmentOperatorId: z.string({ error: typeMessage('treatmentOperatorId is required') }).optional(),
    isReadOnly: z.boolean({ error: typeMessage('hasIncinerator is required') }).default(false),
});

export const followUpTransportWasteSchema = z.object({
    body: followUpTransportWasteSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
