import { z } from 'zod';

const mobileHomePagetSchemaBody = z.object({
    startDate: z.coerce
        .date({
            error: (iss) =>
            iss.code === 'invalid_type'
                ? iss.input === undefined
                    ? 'startDate Date is required'
                    : 'Invalid end date format'
                : undefined,
        })
        .optional(),
    endDate: z.coerce
        .date({
            error: (iss) =>
            iss.code === 'invalid_type'
                ? iss.input === undefined
                    ? 'endDate Date is required'
                    : 'Invalid end date format'
                : undefined,
        })
        .optional(),
    wasteType: z.string().optional(),
    wasteGroup: z.string().optional(),
    wasteCharacteristics: z.string().optional(),
    wasteTreatment: z
      .enum(['in_temporary_storage', 'in_cold_storage', 'sterilised', 'incinerated'])
      .optional(),
    query: z.string().optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  });

export const mobileHomepageSchema = z.object({
    body: z.object({}).optional(),
    query: mobileHomePagetSchemaBody,
    params: z.object({}).optional(),
});
