import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

export const createWasteBagTreatmentRequestSchemaBody = z.object({
    createdBy: z
        .string({ error: typeMessage('createdBy is required') })
        .min(1, { message: 'createdBy is required' }),
    requestStatus: z.enum(['PENDING', 'ACCEPTED', 'REJECTED'], {
        message: 'scaleMethod must be either PENDING OR ACCEPTED OR REJECTED',
    }),
    treatmentGroupId: z
        .number()
        .int()
        .positive({ message: 'treatmentGroupId must be a positive integer' }),
    requestCreatorId: z
        .number()
        .int()
        .positive({ message: 'requestCreatorId must be a positive integer' })
        .optional(),
    requestApproverId: z
        .number()
        .int()
        .positive({ message: 'requestApproverId must be a positive integer' })
        .optional(),
});

export const createWasteBagTreatmentRequestSchema = z.object({
    body: createWasteBagTreatmentRequestSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
