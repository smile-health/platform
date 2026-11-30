import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

export const updatePartnershipOperatorMapSchemaBody = z.object({
    partnershipId: z
        .number({ error: typeMessage('partnershipId is required') })
        .int()
        .positive({ message: 'partnershipId must be a positive integer' }),
    operatorId: z.string({ error: typeMessage('operatorId is required') }).max(36),
});

export const updatePartnershipOperatorMapSchema = z.object({
    body: updatePartnershipOperatorMapSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
