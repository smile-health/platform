import { CoreListQuery, CoreListResult } from '../../../domain/repositories/CoreMasterDataRepository';

// Core only accepts these page sizes (packages/lib/types/paginate.ts).
const CORE_PAGE_SIZES = [10, 25, 50, 100];

export type MasterDataListParams = {
  page?: number;
  limit?: number;
  search?: string;
};

export type WmsPagination = {
  total: number;
  pages: number;
  currentPage: number;
  perPage: number;
};

export function toCoreListQuery({ page, limit, search }: MasterDataListParams): CoreListQuery {
  const safePage = Number.isInteger(page) && Number(page) > 0 ? Number(page) : 1;
  const wanted = Number.isInteger(limit) && Number(limit) > 0 ? Number(limit) : 10;
  const paginate = CORE_PAGE_SIZES.find((size) => size >= wanted) ?? 100;
  const keyword = search?.trim();
  return { page: safePage, paginate, ...(keyword ? { keyword } : {}) };
}

export function toWmsPagination(result: CoreListResult): WmsPagination {
  return {
    total: result.total,
    pages: result.totalPage,
    currentPage: result.page,
    perPage: result.perPage,
  };
}

/** Display name of a core user object ({ firstname, lastname, username }). */
export function coreUserName(user: unknown): string {
  if (!user || typeof user !== 'object') return '';
  const u = user as Record<string, unknown>;
  if (typeof u.fullname === 'string' && u.fullname.trim()) return u.fullname.trim();
  const name = [u.firstname, u.lastname].filter((v) => typeof v === 'string' && v).join(' ').trim();
  return name || (typeof u.username === 'string' ? u.username : '');
}

export const asText = (value: unknown): string =>
  value === null || value === undefined ? '' : String(value);

export function parseJsonObject(value: unknown): Record<string, unknown> | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  if (typeof value !== 'string' || !value) return undefined;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}
