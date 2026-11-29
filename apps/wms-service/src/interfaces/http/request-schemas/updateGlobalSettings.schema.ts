import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

const updateGlobalSettingsSchemaBody = z.object({
    createdBy: z.string().min(1, { message: 'createdBy is required' }),
    settingName: z.string({ error: typeMessage('setting name is required') }),
    settingValue: z.string({ error: typeMessage('settings value is reuired') }),
});

export const updateGlobalSettingsSchema = z.object({
    body: updateGlobalSettingsSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
