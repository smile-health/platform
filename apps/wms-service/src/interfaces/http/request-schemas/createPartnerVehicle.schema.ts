import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

export const createPartnerVehicleSchemaBody = z.object({
    createdBy: z
        .string({ error: typeMessage('createdBy is required') })
        .min(1, { message: 'createdBy is required' }),
    vehicleType: z.enum(
        [
            'BOX_TRUCK',
            'REFRIGERATED_BOX_TRUCK',
            'OPEN_BODY_TRUCK',
            'TANKER',
            'HAZARDOUS_MATERIAL_TRUCK',
            'RADIOACTIVE_MATERIAL_TRUCK',
            'FLATBED_TRUCK',
            'LOADER_TRUCK',
            'TRAILER',
            'VAN',
        ],
        {
            error: (iss) =>
            iss.input === undefined
                ? 'vehicleType is required'
                : typeof iss.input !== 'string'
                  ? `vehicleType must be either 'BOX_TRUCK',
                'REFRIGERATED_BOX_TRUCK',
                'OPEN_BODY_TRUCK',
                'TANKER',
                'HAZARDOUS_MATERIAL_TRUCK',
                'RADIOACTIVE_MATERIAL_TRUCK',
                'FLATBED_TRUCK',
                'LOADER_TRUCK',
                'TRAILER',
                'VAN',`
                  : undefined,
        },
    ),
    vehicleNumber: z.string({ error: typeMessage('vehicleNumber is required') }).min(1, {
        message: 'vehicleNumber is required',
    }),
    capacityInKgs: z.number({ error: typeMessage('capacityInKgs is required') }).int().positive({
        message: 'capacityInKgs must be a positive integer',
    }),
    entityId: z.number({ error: typeMessage('entityId is required') }).int().positive(),
});

export const createPartnerVehicleSchema = z.object({
    body: createPartnerVehicleSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
