import { z } from 'zod';
import { typeMessage } from '../../../shared/utils/zodMessage';
import { AUTO_ACKNOWLEDGE_AGE_HOURS } from '../../../domain/entities/WasteBagCancellation';

export const createWasteBagCancellationSchemaBody = z.object({
  wasteBagQrCodeId: z.string().min(1, { message: 'wasteBagQrCodeId is required' }),
  cancellationReason: z.enum(['WRONG_WEIGHT', 'WRONG_CHARACTERISTIC'], {
    message: 'cancellationReason must be either WRONG_WEIGHT or WRONG_CHARACTERISTIC',
  }),
  note: z.string().max(100, { message: 'note max input 100 character' }).nullish(),
});

export const createWasteBagCancellationSchema = z.object({
  body: createWasteBagCancellationSchemaBody,
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

// Kosong (`?cancellationReason=`) = tanpa filter, supaya pilihan "Semua" di FE tidak 422.
const optionalCancellationReason = z.preprocess(
  (v) => (v === '' ? undefined : v),
  z
    .enum(['WRONG_WEIGHT', 'WRONG_CHARACTERISTIC'], {
      message: 'cancellationReason must be either WRONG_WEIGHT or WRONG_CHARACTERISTIC',
    })
    .optional(),
);

/** Filter list & count "perlu input ulang". page/limit/search tetap longgar seperti sebelumnya. */
export const wasteBagCancellationListQuery = z.object({
  search: z.string().trim().optional(),
  cancellationReason: optionalCancellationReason,
});

export const wasteBagCancellationListSchema = z.object({
  body: z.object({}).optional(),
  query: wasteBagCancellationListQuery,
  params: z.object({}).optional(),
});

export const wasteBagCancellationCountQuery = z.object({
  cancellationReason: optionalCancellationReason,
});

export const wasteBagCancellationCountSchema = z.object({
  body: z.object({}).optional(),
  query: wasteBagCancellationCountQuery,
  params: z.object({}).optional(),
});

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be in YYYY-MM-DD format' });
const optionalId = z.string().regex(/^\d+$/, { message: 'id must be numeric' }).optional();

export const wasteBagCancellationHistoryQuery = z
  .object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().optional().default(10),
    startDate: dateString.optional(),
    endDate: dateString.optional(),
    provinceId: optionalId,
    regencyId: optionalId,
    healthcareFacilityId: optionalId.transform((v) => (v ? Number(v) : undefined)),
    wasteBagQrCodeId: z.string().trim().min(1).optional(),
    status: z
      .enum(['ACKNOWLEDGED', 'UNACKNOWLEDGED'], {
        message: 'status must be either ACKNOWLEDGED or UNACKNOWLEDGED',
      })
      .optional(),
  })
  .refine((q) => !q.startDate || !q.endDate || q.startDate <= q.endDate, {
    message: 'endDate must be greater than or equal to startDate',
    path: ['endDate'],
  });

export const wasteBagCancellationHistorySchema = z.object({
  body: z.object({}).optional(),
  query: wasteBagCancellationHistoryQuery,
  params: z.object({}).optional(),
});

export const triggerAutoAcknowledgeSchemaBody = z
  .object({
    ageHours: z
      .number({ error: typeMessage('ageHours must be a number') })
      .positive({ message: 'ageHours must be greater than 0' })
      .optional()
      .default(AUTO_ACKNOWLEDGE_AGE_HOURS),
  })
  .prefault({});

export const triggerAutoAcknowledgeSchema = z.object({
  body: triggerAutoAcknowledgeSchemaBody,
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});
