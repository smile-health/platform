import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

const handoverTransportExternalWasteSchemaBody = z.object({
    wasteBagQrCodeIds: z
        .array(z.string().min(1, { message: 'wasteBagQrCodeId is required' }))
        .optional(),
    wasteTransportationGroupId: z
        .number()
        .min(1, { message: 'wasteBagQrCodeId is required' })
        .optional(),
    wasteTransportationExternalGroupIds: z
        .array(z.number().min(1, { message: 'wasteBagQrCodeId is required' }).optional())
        .optional(),
    // Mobile client sends this as a JSON-stringified array (e.g. "[18467,18460]") under the
    // singular key name, since multipart/form-data serializes every field as a string.
    wasteTransportationExternalGroupId: z.preprocess((val) => {
        if (Array.isArray(val)) return val;
        if (typeof val === 'number') return [val];
        if (typeof val === 'string') {
            try {
                const parsed = JSON.parse(val);
                return Array.isArray(parsed) ? parsed : [parsed];
            } catch {
                return val
                    .split(',')
                    .map((v) => Number(v.trim()))
                    .filter((n) => !isNaN(n));
            }
        }
        return val;
    }, z.array(z.number()).min(1, { message: 'wasteTransportationExternalGroupId is required' }).optional()),
    healthcareFacilityId: z.number().min(1, { message: 'wasteBagQrCodeId is required' }).optional(),
    transporterId: z.number().min(1, { message: 'wasteBagQrCodeId is required' }).optional(),
    handoverLattitude: z.number({ error: typeMessage('handoverLattitude must be a number') }).optional(),
    handoverLongitude: z.number({ error: typeMessage('handoverLongitude must be a number') }).optional(),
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
    treatmentId: z.number({ error: typeMessage('treatment id is required') }).optional(),
    entityId: z.number({ error: typeMessage('entityId id is required') }).optional(),
    treatmentLocationId: z.number({ error: typeMessage('treatmentLocationId id is required') }).optional(),
    isReadOnly: z
        .boolean({ error: typeMessage('isReadOnly must be a valid boolean') })
        .default(false)
        .optional(),
});

export const handoverTransportExternalWasteSchema = z.object({
    body: handoverTransportExternalWasteSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
