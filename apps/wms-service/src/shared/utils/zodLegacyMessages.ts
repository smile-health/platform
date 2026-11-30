import { z } from 'zod';

/**
 * Pesan bawaan zod 3 dipertahankan setelah upgrade ke zod 4, supaya teks error
 * validasi yang diterima frontend (422 `data[].message`) tidak berubah.
 * Hanya berlaku untuk issue tanpa pesan khusus; pesan dari schema tetap menang.
 */
const parsedType = (input: unknown): string => {
  if (input === null) return 'null';
  if (Array.isArray(input)) return 'array';
  if (typeof input === 'number' && Number.isNaN(input)) return 'nan';
  if (input instanceof Date) return 'date';
  if (input instanceof Map) return 'map';
  if (input instanceof Set) return 'set';
  if (input instanceof Promise) return 'promise';
  return typeof input;
};

const joinValues = (values: readonly unknown[]): string =>
  values.map((v) => (typeof v === 'string' ? `'${v}'` : String(v))).join(' | ');

const sizeUnit = (origin: string, count: number, kind: 'least' | 'most'): string => {
  if (origin === 'string')
    return `String must contain ${kind === 'least' ? 'at least' : 'at most'} ${count} character(s)`;
  if (origin === 'array')
    return `Array must contain ${kind === 'least' ? 'at least' : 'at most'} ${count} element(s)`;
  return '';
};

export const legacyErrorMessage = (issue: any): string | undefined => {
  switch (issue.code) {
    case 'invalid_type':
      return issue.input === undefined
        ? 'Required'
        : `Expected ${issue.expected}, received ${parsedType(issue.input)}`;
    case 'invalid_value': {
      if (issue.input === undefined) return 'Required';
      if (Array.isArray(issue.values) && issue.values.length > 1) {
        return typeof issue.input === 'string'
          ? `Invalid enum value. Expected ${joinValues(issue.values)}, received '${issue.input}'`
          : `Expected ${joinValues(issue.values)}, received ${parsedType(issue.input)}`;
      }
      return `Invalid literal value, expected ${JSON.stringify(issue.values?.[0])}`;
    }
    case 'too_small': {
      if (issue.origin === 'number' || issue.origin === 'int') {
        return issue.inclusive
          ? `Number must be greater than or equal to ${issue.minimum}`
          : `Number must be greater than ${issue.minimum}`;
      }
      return sizeUnit(issue.origin, Number(issue.minimum), 'least') || undefined;
    }
    case 'too_big': {
      if (issue.origin === 'number' || issue.origin === 'int') {
        return issue.inclusive
          ? `Number must be less than or equal to ${issue.maximum}`
          : `Number must be less than ${issue.maximum}`;
      }
      return sizeUnit(issue.origin, Number(issue.maximum), 'most') || undefined;
    }
    case 'invalid_union':
      return 'Invalid input';
    case 'invalid_format':
      return `Invalid ${issue.format}`;
    default:
      return undefined;
  }
};

z.config({ customError: legacyErrorMessage });
