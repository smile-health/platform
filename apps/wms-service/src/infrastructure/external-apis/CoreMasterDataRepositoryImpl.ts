import { AxiosError } from 'axios';
import CoreMasterDataRepository, {
  CoreCallOptions,
  CoreListQuery,
  CoreListResult,
  CoreMasterDataResource,
} from '../../domain/repositories/CoreMasterDataRepository';
import { CoreApiError } from '../../shared/utils/coreApiError';
import { smileApiUrl } from '../../shared/utils/coreApi';
import smileBeHttp from './smileBeHttp';

const headers = ({ token, lang }: CoreCallOptions) => ({
  Authorization: `Bearer ${token}`,
  'accept-language': lang || 'id',
  Accept: 'application/json',
});

// Keep core's status and validation body so the WMS client sees the same 4xx.
const toCoreApiError = (error: unknown): unknown => {
  const err = error as AxiosError;
  if (err?.isAxiosError && err.response) {
    return new CoreApiError(err.response.status, err.response.data);
  }
  return error;
};

/** Calls SMILE core (/core/<resource>) through the internal service URL. */
export default class CoreMasterDataRepositoryImpl implements CoreMasterDataRepository {
  async list(
    resource: CoreMasterDataResource,
    query: CoreListQuery,
    options: CoreCallOptions,
  ): Promise<CoreListResult> {
    try {
      const response = await smileBeHttp.get(smileApiUrl(`/core/${resource}`), {
        params: query,
        headers: headers(options),
      });
      const body = response.data ?? {};
      return {
        data: Array.isArray(body.data) ? body.data : [],
        page: Number(body.page ?? query.page),
        perPage: Number(body.item_per_page ?? query.paginate),
        total: Number(body.total_item ?? 0),
        totalPage: Number(body.total_page ?? 0),
      };
    } catch (error) {
      throw toCoreApiError(error);
    }
  }

  async getById(resource: CoreMasterDataResource, id: number, options: CoreCallOptions) {
    try {
      const response = await smileBeHttp.get(smileApiUrl(`/core/${resource}/${id}`), {
        headers: headers(options),
      });
      return response.data ?? null;
    } catch (error) {
      if ((error as AxiosError)?.response?.status === 404) return null;
      throw toCoreApiError(error);
    }
  }

  async create(resource: CoreMasterDataResource, body: Record<string, unknown>, options: CoreCallOptions) {
    try {
      const response = await smileBeHttp.post(smileApiUrl(`/core/${resource}`), body, {
        headers: headers(options),
      });
      return response.data;
    } catch (error) {
      throw toCoreApiError(error);
    }
  }

  async update(
    resource: CoreMasterDataResource,
    id: number,
    body: Record<string, unknown>,
    options: CoreCallOptions,
  ): Promise<void> {
    try {
      await smileBeHttp.put(smileApiUrl(`/core/${resource}/${id}`), body, {
        headers: headers(options),
      });
    } catch (error) {
      throw toCoreApiError(error);
    }
  }
}
