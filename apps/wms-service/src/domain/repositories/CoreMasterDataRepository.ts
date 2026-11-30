/**
 * Master data owned by SMILE core (asset types, budget sources). WMS does not
 * keep its own copy; it reads and writes them on core with the caller's token.
 */
export type CoreMasterDataResource = 'asset-types' | 'budget-sources';

export type CoreListQuery = {
  page: number;
  paginate: number;
  keyword?: string;
};

export type CoreListResult = {
  data: any[];
  page: number;
  perPage: number;
  total: number;
  totalPage: number;
};

export type CoreCallOptions = {
  token: string;
  lang?: string;
};

export default interface CoreMasterDataRepository {
  list(
    resource: CoreMasterDataResource,
    query: CoreListQuery,
    options: CoreCallOptions,
  ): Promise<CoreListResult>;

  /** Returns null when core answers 404. */
  getById(resource: CoreMasterDataResource, id: number, options: CoreCallOptions): Promise<any | null>;

  create(resource: CoreMasterDataResource, body: Record<string, unknown>, options: CoreCallOptions): Promise<any>;

  update(
    resource: CoreMasterDataResource,
    id: number,
    body: Record<string, unknown>,
    options: CoreCallOptions,
  ): Promise<void>;
}
