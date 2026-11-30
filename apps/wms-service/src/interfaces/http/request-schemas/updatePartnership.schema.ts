import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

const updatePartnershipSchemaBody = z.object({
    updatedBy: z
        .string({ error: typeMessage('updatedBy is required') })
        .min(1, { message: 'updatedBy is required' }),
    contractStartDate: z.coerce
        .date({
            error: (iss) =>
            iss.code === 'invalid_type'
                ? iss.input === undefined
                    ? 'Contract Start Date is required'
                    : 'Invalid start date format'
                : undefined,
        })
        .optional(),
    contractEndDate: z.coerce
        .date({
            error: (iss) =>
            iss.code === 'invalid_type'
                ? iss.input === undefined
                    ? 'Contract End Date is required'
                    : 'Invalid end date format'
                : undefined,
        })
        .optional(),
    contractId: z.string().min(1).optional(),
    partnershipStatus: z.enum(['PENDING', 'ACTIVE', 'SUSPENDED', 'TERMINATED', 'EXPIRED'], {
        message: `partnershipStatus must be one of 'PENDING','ACTIVE','SUSPENDED','TERMINATED','EXPIRED'`,
    }),
    providerType: z.enum(
        [
            'LANDFILLER',
            'TREATMENT_PROVIDER',
            'RECYCLER',
            'TREATMENT',
            'SPECIALIZED_TREATMENT_PROVIDER',
            'TRANSPORTER',
            'TRANSPORTER_RECYCLER',
            'TRANSPORTER_SPECIALIZED_TREATMENT_PROVIDER',
            'TRANSPORTER_LANDFILL',
            'TRANSPORTER_TREATMENT_PROVIDER',
            'TRANSPORTER_TREATMENT',
            'TRANSPORTER_GOVERNMENT',
            'TRANSPORTER_GOVERNMENT_WASTE_BANK'
        ],
        {
            message: `providerType must be one of 'LANDFILLER',
                'TREATMENT_PROVIDER', 'RECYCLER', 'SPECIALIZED_TREATMENT_PROVIDER', 'TRANSPORTER', 'TRANSPORTER_GOVERNMENT_WASTE_BANK' ,'TRANSPORTER_RECYCLER', 'TRANSPORTER_SPECIALIZED_TREATMENT_PROVIDER', 'TRANSPORTER_LANDFILL','TRANSPORTER_TREATMENT_PROVIDER', 'TRANSPORTER_GOVERNMENT'`,
        },
    ),
    hasIncinerator: z.boolean({ error: typeMessage('hasIncinerator is required') }).default(false),
    hasAutoclave: z.boolean({ error: typeMessage('hasAutoclave is required') }).default(false),
    consumerId: z.number({ error: typeMessage('consumerId is required') }).int().positive(),
    consumerType: z.enum(
        [
            'HEALTHCARE_FACILITY',
            'TRANSPORTER',
            'TRANSPORTER_RECYCLER',
            'TRANSPORTER_SPECIALIZED_TREATMENT_PROVIDER',
            'TRANSPORTER_LANDFILL',
            'TRANSPORTER_TREATMENT_PROVIDER',
        ],
        {
            message: `consumerType must be one of 'HEALTHCARE_FACILITY', 'TRANSPORTER', 'TRANSPORTER_RECYCLER', 'TRANSPORTER_SPECIALIZED_TREATMENT_PROVIDER', 'TRANSPORTER_LANDFILL', 'TRANSPORTER_TREATMENT_PROVIDER'.`,
        },
    ),
    wasteClassificationId: z
        .number({ error: typeMessage('wasteClassificationId is required') })
        .int()
        .positive()
        .optional(),
    providerId: z.number({ error: typeMessage('providerId is required') }).int().positive(),
    picName: z.string().optional(),
    picPosition: z.string().optional(),
    picPhoneNumber: z.string().optional(),
    pricePerKg: z.number().int().positive().optional(),
});

export const updatePartnershipSchema = z.object({
    body: updatePartnershipSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
