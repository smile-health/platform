import { z } from 'zod';

const coldStoreWasteSchemaBody = z.object({
    wasteBagQrCodeIds: z.array(z.string().min(1, { message: 'wasteBagQrCodeId is required' })),
    endTime: z.coerce
        .date({
            error: (iss) =>
            iss.code === 'invalid_type'
                ? iss.input === undefined
                    ? 'endTime is required'
                    : 'endTime date format'
                : undefined,
        })
        .optional(),
});

export const coldStoreWasteSchema = z.object({
    body: coldStoreWasteSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
