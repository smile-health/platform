import CoreMasterDataRepository, { CoreCallOptions } from '../../../domain/repositories/CoreMasterDataRepository';
import {
  asText,
  coreUserName,
  MasterDataListParams,
  toCoreListQuery,
  toWmsPagination,
  WmsPagination,
} from './mappers';

// Budget sources are SMILE core master data (apps/core /budget-sources, linked
// to programs). WMS reads and writes them on core with the caller's token.

export type BudgetSourceView = {
  id: number;
  name: string;
  description: string;
  updatedAt: string;
  updatedBy: string;
};

export type BudgetSourceInput = {
  name: string;
  description?: string | null;
};

export function toBudgetSourceView(row: any): BudgetSourceView {
  return {
    id: Number(row?.id),
    name: asText(row?.name),
    description: asText(row?.description),
    updatedAt: asText(row?.updated_at),
    updatedBy: coreUserName(row?.user_updated_by),
  };
}

export class GetAllBudgetSourceUseCase {
  constructor(private readonly repo: CoreMasterDataRepository) {}

  async execute(
    params: MasterDataListParams,
    options: CoreCallOptions,
  ): Promise<{ data: BudgetSourceView[]; pagination: WmsPagination }> {
    const result = await this.repo.list('budget-sources', toCoreListQuery(params), options);
    return { data: result.data.map(toBudgetSourceView), pagination: toWmsPagination(result) };
  }
}

export class GetBudgetSourceByIdUseCase {
  constructor(private readonly repo: CoreMasterDataRepository) {}

  async execute(id: number, options: CoreCallOptions): Promise<BudgetSourceView | null> {
    const row = await this.repo.getById('budget-sources', id, options);
    return row ? toBudgetSourceView(row) : null;
  }
}

export class CreateBudgetSourceUseCase {
  constructor(private readonly repo: CoreMasterDataRepository) {}

  async execute(input: BudgetSourceInput, options: CoreCallOptions): Promise<BudgetSourceView> {
    // Not restricted to any program, same as creating it from SMILE global settings.
    const created = await this.repo.create(
      'budget-sources',
      { name: input.name, description: input.description ?? null, is_restricted: 0 },
      options,
    );
    return toBudgetSourceView(created);
  }
}

export class UpdateBudgetSourceUseCase {
  constructor(private readonly repo: CoreMasterDataRepository) {}

  /** Returns null when the budget source does not exist on core. */
  async execute(id: number, input: BudgetSourceInput, options: CoreCallOptions): Promise<BudgetSourceView | null> {
    const current = await this.repo.getById('budget-sources', id, options);
    if (!current) return null;

    // program_ids is left out on purpose: core only adds the programs it is
    // given, so omitting it keeps the existing program links untouched.
    await this.repo.update(
      'budget-sources',
      id,
      {
        name: input.name,
        description: input.description ?? null,
        is_restricted: Number(current.is_restricted ?? 0),
      },
      options,
    );
    const after = await this.repo.getById('budget-sources', id, options);
    return toBudgetSourceView(after ?? { ...current, ...input, id });
  }
}
