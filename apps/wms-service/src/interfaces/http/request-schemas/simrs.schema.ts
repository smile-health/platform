import { z } from 'zod';

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

// Rejects dates like 2024-02-30. Format errors are already reported by the regex below.
const isCalendarDate = (value: string) => {
  if (!DATE_FORMAT.test(value)) return true;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
};

const requiredDate = (field: string) =>
  z
    .string({ error: (iss) =>
            iss.code === 'invalid_type'
                ? iss.input === undefined
                    ? `${field} is required.`
                    : `${field} is invalid.`
                : undefined, })
    .trim()
    .min(1, { message: `${field} is required.` })
    .regex(DATE_FORMAT, { message: `${field} must be in YYYY-MM-DD format.` })
    .refine(isCalendarDate, { message: `${field} is not a valid date.` });

export const simrsDailyTransactionsQuery = z
  .object({
    start_date: requiredDate('start_date'),
    end_date: requiredDate('end_date'),
  })
  .refine((q) => q.start_date <= q.end_date, {
    message: 'end_date must be greater than or equal to start_date.',
    path: ['end_date'],
  });
