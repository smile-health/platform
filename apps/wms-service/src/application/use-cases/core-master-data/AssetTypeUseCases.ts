import CoreMasterDataRepository, { CoreCallOptions } from '../../../domain/repositories/CoreMasterDataRepository';
import {
  asText,
  coreUserName,
  MasterDataListParams,
  parseJsonObject,
  toCoreListQuery,
  toWmsPagination,
  WmsPagination,
} from './mappers';

// Asset types are SMILE core master data (apps/core /asset-types: temperature
// and humidity thresholds, classifications, programs). WMS shows a simplified
// view of them; reads and writes go to core with the caller's token.

export type AssetTypeView = {
  id: number;
  name: string;
  description: string;
  minTemperature: string;
  maxTemperature: string;
  updatedAt: string;
  updatedBy: string;
};

export type AssetTypeInput = {
  name: string;
  description?: string | null;
};

export function toAssetTypeView(row: any): AssetTypeView {
  const threshold = Array.isArray(row?.temperature_thresholds) ? row.temperature_thresholds[0] : undefined;
  // List rows carry user_updated_by; the detail endpoint puts the user object in updated_by.
  const updatedBy = row?.user_updated_by ?? (typeof row?.updated_by === 'object' ? row.updated_by : undefined);
  return {
    id: Number(row?.id),
    name: asText(row?.name),
    description: asText(row?.description),
    minTemperature: asText(threshold?.min_temperature),
    maxTemperature: asText(threshold?.max_temperature),
    updatedAt: asText(row?.updated_at),
    updatedBy: coreUserName(updatedBy),
  };
}

export class GetAllAssetTypeUseCase {
  constructor(private readonly repo: CoreMasterDataRepository) {}

  async execute(
    params: MasterDataListParams,
    options: CoreCallOptions,
  ): Promise<{ data: AssetTypeView[]; pagination: WmsPagination }> {
    const result = await this.repo.list('asset-types', toCoreListQuery(params), options);
    return { data: result.data.map(toAssetTypeView), pagination: toWmsPagination(result) };
  }
}

export class GetAssetTypeByIdUseCase {
  constructor(private readonly repo: CoreMasterDataRepository) {}

  async execute(id: number, options: CoreCallOptions): Promise<AssetTypeView | null> {
    const row = await this.repo.getById('asset-types', id, options);
    return row ? toAssetTypeView(row) : null;
  }
}

export class CreateAssetTypeUseCase {
  constructor(private readonly repo: CoreMasterDataRepository) {}

  async execute(input: AssetTypeInput, options: CoreCallOptions): Promise<unknown> {
    // Core links temperatures by threshold id; the free-text min/max from the
    // WMS form cannot be mapped, so only name and description are sent.
    return this.repo.create(
      'asset-types',
      { name: input.name, description: input.description ?? null },
      options,
    );
  }
}

export class UpdateAssetTypeUseCase {
  constructor(private readonly repo: CoreMasterDataRepository) {}

  /** Returns null when the asset type does not exist on core. */
  async execute(id: number, input: AssetTypeInput, options: CoreCallOptions): Promise<AssetTypeView | null> {
    const current = await this.repo.getById('asset-types', id, options);
    if (!current) return null;

    // Core's PUT expects the full classification; resend what core has so a
    // name/description edit from WMS does not reset it.
    const body: Record<string, unknown> = {
      name: input.name,
      description: input.description ?? null,
      is_cce: current.is_cce ?? 0,
      is_warehouse: current.is_warehouse ?? 0,
      is_cce_warehouse: current.is_cce_warehouse ?? 0,
      is_temperature_adjustable: current.is_temperature_adjustable ?? 0,
      temperature_thresholds: (current.temperature_thresholds ?? [])
        .map((t: any) => ({ id: Number(t.temperature_threshold_id ?? t.id) }))
        .filter((t: { id: number }) => t.id > 0),
      humidity_thresholds: (current.humidity_thresholds ?? [])
        .map((h: any) => ({ id: Number(h.humidity_threshold_id ?? h.id) }))
        .filter((h: { id: number }) => h.id > 0)
        .slice(0, 1),
    };
    const externalProperties = parseJsonObject(current.external_properties);
    if (externalProperties) body.external_properties = externalProperties;

    await this.repo.update('asset-types', id, body, options);
    const updated = await this.repo.getById('asset-types', id, options);
    return toAssetTypeView(updated ?? { ...current, ...body, id });
  }
}
