import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';

const idParams = z.object({
  id: z.coerce
    .number({ error: typeMessage('id must be a positive integer') })
    .int()
    .positive({ message: 'id must be a positive integer' }),
});

const nameDescription = {
  name: z
    .string({ error: typeMessage('name is required') })
    .trim()
    .min(1, { message: 'name is required' })
    .max(255, { message: 'name must be at most 255 characters' }),
  description: z.string().max(255, { message: 'description must be at most 255 characters' }).nullish(),
  // Sent by the WMS web form; the user comes from the token, so these are ignored.
  createdBy: z.string().nullish(),
  updatedBy: z.string().nullish(),
};

const optionalTemperature = z.union([z.string(), z.number()]).nullish();

const assetTypeBody = z.object({
  ...nameDescription,
  minTemperature: optionalTemperature,
  maxTemperature: optionalTemperature,
});

const budgetSourceBody = z.object(nameDescription);

export const createAssetTypeSchema = z.object({
  body: assetTypeBody,
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateAssetTypeSchema = z.object({
  body: assetTypeBody,
  query: z.object({}).optional(),
  params: idParams,
});

export const createBudgetSourceSchema = z.object({
  body: budgetSourceBody,
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateBudgetSourceSchema = z.object({
  body: budgetSourceBody,
  query: z.object({}).optional(),
  params: idParams,
});
