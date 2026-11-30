import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

const createEntitySettingsSchemaBody = z.object({
    createdBy: z.string().min(1, { message: 'createdBy is required' }),
    entityId: z.number({ error: typeMessage('entiti id is required') }).positive().optional(),
    settingName: z.string({ error: typeMessage('setting name is required') }),
    settingValue: z.string({ error: typeMessage('settings value is reuired') }),
});

export const createEntitySettingsSchema = z.object({
    body: createEntitySettingsSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
