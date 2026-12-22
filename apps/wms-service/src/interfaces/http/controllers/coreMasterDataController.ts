import { masterDataLanguage } from '../../../shared/utils/masterDataLanguage';
import { Request, Response } from 'express';
import CoreMasterDataRepositoryImpl from '../../../infrastructure/external-apis/CoreMasterDataRepositoryImpl';
import {
  CreateAssetTypeUseCase,
  GetAllAssetTypeUseCase,
  GetAssetTypeByIdUseCase,
  UpdateAssetTypeUseCase,
} from '../../../application/use-cases/core-master-data/AssetTypeUseCases';
import {
  CreateBudgetSourceUseCase,
  GetAllBudgetSourceUseCase,
  GetBudgetSourceByIdUseCase,
  UpdateBudgetSourceUseCase,
} from '../../../application/use-cases/core-master-data/BudgetSourceUseCases';
import { CoreCallOptions } from '../../../domain/repositories/CoreMasterDataRepository';
import { CoreApiError } from '../../../shared/utils/coreApiError';
import { ClientErrorStatusCode } from '../../../shared/types/express';

// Asset types and budget sources live in SMILE core; these handlers serve the
// WMS web module's /asset-type and /budget-source pages by calling core.

function callOptions(req: Request, res: Response): CoreCallOptions | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.fail(req.t('common.missing-token'), { isValidationError: true });
    return null;
  }
  const acceptLanguage = (req.headers['accept-language'] as string | undefined)?.toLowerCase() || 'id';
  return { token: authHeader.split(' ')[1], lang: masterDataLanguage(acceptLanguage) };
}

function parseId(req: Request): number | null {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const toNumber = (value: unknown): number | undefined => {
  const n = Number(value);
  return value === undefined || value === '' || Number.isNaN(n) ? undefined : n;
};

function listParams(req: Request) {
  const { page, limit, paginate, search, keyword } = req.query;
  return {
    page: toNumber(page),
    limit: toNumber(limit ?? paginate),
    search: (search ?? keyword)?.toString(),
  };
}

function handleError(req: Request, res: Response, error: unknown): void {
  if (error instanceof CoreApiError) {
    if (error.status === 401) {
      res.fail('Invalid or expired token', { isUnauthorizedError: true });
      return;
    }
    if (error.status < 500) {
      res.fail(error.body, { statusCode: error.status as ClientErrorStatusCode });
      return;
    }
    res.error(error.message, { statusCode: 502 });
    return;
  }
  if (error instanceof Error || typeof error === 'string') {
    res.error(error);
  } else {
    res.error(req.t('common.server-error'));
  }
}

const repo = () => new CoreMasterDataRepositoryImpl();

export async function getAllAssetType(req: Request, res: Response): Promise<void> {
  const options = callOptions(req, res);
  if (!options) return;
  try {
    const result = await new GetAllAssetTypeUseCase(repo()).execute(listParams(req), options);
    res.success(result);
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function getAssetTypeById(req: Request, res: Response): Promise<void> {
  const options = callOptions(req, res);
  if (!options) return;
  const id = parseId(req);
  if (!id) {
    res.fail('Asset type not found', { isNotFoundError: true });
    return;
  }
  try {
    const data = await new GetAssetTypeByIdUseCase(repo()).execute(id, options);
    if (!data) {
      res.fail('Asset type not found', { isNotFoundError: true });
      return;
    }
    res.success(data);
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function createAssetType(req: Request, res: Response): Promise<void> {
  const options = callOptions(req, res);
  if (!options) return;
  try {
    const data = await new CreateAssetTypeUseCase(repo()).execute(req.body, options);
    res.success(data, { statusCode: 201 });
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function updateAssetType(req: Request, res: Response): Promise<void> {
  const options = callOptions(req, res);
  if (!options) return;
  const id = parseId(req);
  if (!id) {
    res.fail('Asset type not found', { isNotFoundError: true });
    return;
  }
  try {
    const data = await new UpdateAssetTypeUseCase(repo()).execute(id, req.body, options);
    if (!data) {
      res.fail('Asset type not found', { isNotFoundError: true });
      return;
    }
    res.success(data);
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function getAllBudgetSource(req: Request, res: Response): Promise<void> {
  const options = callOptions(req, res);
  if (!options) return;
  try {
    const result = await new GetAllBudgetSourceUseCase(repo()).execute(listParams(req), options);
    res.success(result);
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function getBudgetSourceById(req: Request, res: Response): Promise<void> {
  const options = callOptions(req, res);
  if (!options) return;
  const id = parseId(req);
  if (!id) {
    res.fail('Budget source not found', { isNotFoundError: true });
    return;
  }
  try {
    const data = await new GetBudgetSourceByIdUseCase(repo()).execute(id, options);
    if (!data) {
      res.fail('Budget source not found', { isNotFoundError: true });
      return;
    }
    res.success(data);
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function createBudgetSource(req: Request, res: Response): Promise<void> {
  const options = callOptions(req, res);
  if (!options) return;
  try {
    const data = await new CreateBudgetSourceUseCase(repo()).execute(req.body, options);
    res.success(data, { statusCode: 201 });
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function updateBudgetSource(req: Request, res: Response): Promise<void> {
  const options = callOptions(req, res);
  if (!options) return;
  const id = parseId(req);
  if (!id) {
    res.fail('Budget source not found', { isNotFoundError: true });
    return;
  }
  try {
    const data = await new UpdateBudgetSourceUseCase(repo()).execute(id, req.body, options);
    if (!data) {
      res.fail('Budget source not found', { isNotFoundError: true });
      return;
    }
    res.success(data);
  } catch (error) {
    handleError(req, res, error);
  }
}
