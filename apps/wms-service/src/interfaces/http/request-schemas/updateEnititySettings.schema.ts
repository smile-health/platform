import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

const updateEntitySettingsSchemaBody = z.object({
    updatedBy: z.string().min(1, { message: 'updatedBy is required' }),
    entityId: z.number({ error: typeMessage('entiti id is required') }).positive().optional(),
    settingName: z.string({ error: typeMessage('setting name is required') }),
    settingValue: z.string({ error: typeMessage('settings value is reuired') }),
});

export const updateEntitySettingsSchema = z.object({
    body: updateEntitySettingsSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
