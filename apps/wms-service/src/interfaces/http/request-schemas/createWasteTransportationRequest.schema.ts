import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

export const createWasteTransportationRequestSchemaBody = z.object({
    createdBy: z.string().min(1, { message: 'createdBy is required' }),
    requestStatus: z
        .enum(['PENDING', 'ACCEPTED', 'REJECTED'], {
            message: 'requestStatus must be one of PENDING, ACCEPTED, or REJECTED',
        })
        .optional(),
    transportationGroupId: z
        .number({ error: typeMessage('transportationGroupId is required') })
        .int()
        .positive({
            message: 'transportationGroupId must be a positive integer',
        }),
    requestCreatorId: z
        .number({ error: typeMessage('requestCreatorId is required') })
        .int()
        .positive({
            message: 'requestCreatorId must be a positive integer',
        })
        .optional(),
    requestApproverId: z
        .number({ error: typeMessage('requestApproverId is required') })
        .int()
        .positive({
            message: 'requestApproverId must be a positive integer',
        })
        .optional(),
});

export const createWasteTransportationRequestSchema = z.object({
    body: createWasteTransportationRequestSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
