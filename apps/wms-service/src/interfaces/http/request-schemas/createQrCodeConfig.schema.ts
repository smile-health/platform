import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

export const createQrCodeConfigSchemaBody = z.object({
    createdBy: z
        .string({ error: typeMessage('createdBy is required') })
        .min(1, { message: 'createdBy is required' }),
    healthcareFacilityId: z
        .number({ error: typeMessage('healthcareFacilityId is required') })
        .int()
        .positive({ message: 'healthcareFacilityId must be a positive integer' }),
    wasteSourceId: z
        .number({ error: typeMessage('wasteSourceId is required') })
        .int()
        .positive({ message: 'wasteSourceId must be a positive integer' }),
    wasteClassificationId: z
        .number({ error: typeMessage('wasteClassificationId is required') })
        .int()
        .positive({ message: 'wasteClassificationId must be a positive integer' }),
    labelCount: z
        .number({ error: typeMessage('labelCount is required') })
        .int()
        .positive({ message: 'labelCount must be a positive integer' }),
});

export const createQrCodeConfigSchema = z.object({
    body: createQrCodeConfigSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
