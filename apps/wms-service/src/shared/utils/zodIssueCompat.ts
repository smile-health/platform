import type { core } from 'zod';

/**
 * Bentuk issue 422 yang dikirim ke klien. Dijaga sama dengan zod 3:
 * - `input` dari zod 4 dibuang supaya isi body request tidak dipantulkan balik ke klien;
 * - `received` (nama tipe ala zod 3) dikembalikan untuk issue `invalid_type`,
 *   karena klien web/mobile WMS masih membacanya.
 */
export type ValidationIssue = Omit<core.$ZodIssue, 'input'> & { received?: string };

export const zod3TypeName = (value: unknown): string => {
    if (value === undefined) return 'undefined';
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    if (value instanceof Date) return 'date';
    if (typeof value === 'number') return Number.isNaN(value) ? 'nan' : 'number';
    return typeof value;
};

export const toValidationIssues = (issues: readonly core.$ZodIssue[]): ValidationIssue[] =>
    issues.map((issue) => {
        const { input, ...rest } = issue as core.$ZodIssue & { input?: unknown };
        if (issue.code === 'invalid_type') {
            return { ...rest, received: zod3TypeName(input) } as ValidationIssue;
        }
        return rest as ValidationIssue;
    });
