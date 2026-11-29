import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

export const createEntityLocationSchemaBody = z.object({
    createdBy: z
        .string({ error: typeMessage('createdBy is required') })
        .min(1, { message: 'createdBy cannot be empty' })
        .optional(),
    entityId: z
        .number({ error: typeMessage('entityId is required') })
        .int({ message: 'entityId must be an integer' })
        .positive({ message: 'entityId must be a positive number' })
        .optional(),
    locationName: z
        .string({ error: typeMessage('locationName is required') })
        .min(1, { message: 'locationName cannot be empty' }),
    latitude: z
        .number({ error: typeMessage('latitude is required') })
        .min(-90, { message: 'latitude must be >= -90' })
        .max(90, { message: 'latitude must be <= 90' }),
    longitude: z
        .number({ error: typeMessage('longitude is required') })
        .min(-180, { message: 'longitude must be >= -180' })
        .max(180, { message: 'longitude must be <= 180' }),
    distanceLimitInMeters: z
        .number({ error: typeMessage('distanceLimitInMeters must be a number') })
        .positive({ message: 'distanceLimitInMeters must be a positive number' })
        .optional(),
    address: z.string().optional(),
    provinceId: z
        .number({ error: typeMessage('provinceId must be a number') })
        .int({ message: 'provinceId must be an integer' })
        .positive({ message: 'provinceId must be a positive number' })
        .optional(),
    cityId: z
        .number({ error: typeMessage('cityId must be a number') })
        .int({ message: 'cityId must be an integer' })
        .positive({ message: 'cityId must be a positive number' })
        .optional(),
    provinceName: z.string().optional(),
    cityName: z.string().optional(),
});

export const createEntityLocationSchema = z.object({
    body: createEntityLocationSchemaBody,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
});
