import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

const schemaPatch = z.object({
    isIotEnable: z.boolean({ error: typeMessage('is_iot_enable is required') }),
});

export const patchHealthcareFacilityAssetSchema = z.object({
    body: schemaPatch,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
