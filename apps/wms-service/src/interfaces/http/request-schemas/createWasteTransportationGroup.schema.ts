import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

export const createWasteTransportationGroupSchemaBody = z.object({
    createdBy: z.string().min(1, { message: 'createdBy is required' }),
    wasteBagIds: z
        .array(z.number().int().positive(), {
            message: 'wasteBagIds must be an array of positive integers',
        })
        .nonempty({ message: 'wasteBagIds is required and must not be empty' }),
    totalBagsCount: z
        .number({ error: typeMessage('totalBagsCount is required') })
        .int()
        .positive({ message: 'totalBagsCount must be a positive integer' }),
    totalWeightInKgs: z
        .number({ error: typeMessage('totalWeightInKgs is required') })
        .positive({ message: 'totalWeightInKgs must be a positive integer' }),
    transporterVehicleId: z
        .number({ error: typeMessage('transporterVehicleId is required') })
        .int()
        .positive({ message: 'transporterVehicleId must be a positive integer' })
        .optional(),
    transporterOperatorId: z
        .number({ error: typeMessage('transporterOperatorId is required') })
        .int()
        .positive({ message: 'transporterOperatorId must be a positive integer' })
        .optional(),
    handoverLattitude: z.number({ error: typeMessage('handoverLattitude is required') }).optional(),
    handoverLongitude: z.number({ error: typeMessage('handoverLongitude is required') }).optional(),
    transportationStatus: z.enum(
        [
            'GENERATED',
            'CLASSIFIED',
            'SCALED',
            'STORED_FOR_TREATMENT',
            'STORED_FOR_TRANSPORT',
            'TREATED',
            'RESIDUE_CLASSIFIED',
            'RESIDUE_SCALED',
            'RESIDUE_STORED_FOR_TRANSPORT',
            'IN_TRANSIT',
            'DISPOSED',
        ],
        {
            message:
                "transportationStatus must be one of 'GENERATED', 'CLASSIFIED','SCALED', 'STORED_FOR_TREATMENT', 'STORED_FOR_TRANSPORT','TREATED', 'RESIDUE_CLASSIFIED', 'RESIDUE_SCALED', 'RESIDUE_STORED_FOR_TRANSPORT', 'IN_TRANSIT','DISPOSED'",
        },
    ),
});

export const createWasteTransportationGroupSchema = z.object({
    body: createWasteTransportationGroupSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
