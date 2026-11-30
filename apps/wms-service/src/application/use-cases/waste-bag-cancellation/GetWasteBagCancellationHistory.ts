import WasteBagCancellationRepository, {
  WasteBagCancellationHistoryFilter,
} from '../../../domain/repositories/WasteBagCancellationRepository';
import { paginationUtils } from '../../../shared/utils/pagination';
import { isAdmin, isSuperAdmin } from '../../../shared/utils/role';
import { WasteBagCancellationActorDTO } from '../../dtos/WasteBagCancellationDTO';
import { formatWasteBagCancellationDetail } from './GetWasteBagCancellationDetail';

export default class GetWasteBagCancellationHistoryUseCase {
  constructor(private readonly repo: WasteBagCancellationRepository) {}

  async execute(
    actor: WasteBagCancellationActorDTO,
    filter: WasteBagCancellationHistoryFilter,
    limit: number,
    page: number,
    lang?: string,
  ) {
    if (!actor.isSuperAdmin && !isSuperAdmin(actor.role) && !isAdmin(actor.role)) {
      return 'FORBIDDEN_ROLE';
    }

    const scoped = this.applyScope(actor, filter);
    if (!scoped) {
      const safe = paginationUtils.sanitizePaginationParams({ limit, page });
      return {
        data: [],
        pagination: paginationUtils.calculatePagination(0, safe.limit, safe.page),
      };
    }

    const result = await this.repo.getHistory(scoped, limit, page, lang);

    return {
      data: result.data.map((item) => ({
        ...formatWasteBagCancellationDetail(item, lang),
        healthcareFacility: { id: item.healthcareFacilityId, name: item.healthcareFacilityName },
      })),
      pagination: result.pagination,
    };
  }

  /**
   * Sama dengan list waste-bag: selain super admin, data dikunci ke entitas user sendiri
   * sehingga filter provinsi/kabupaten/faskes lain diabaikan. null = tidak berhak melihat data.
   */
  private applyScope(
    actor: WasteBagCancellationActorDTO,
    filter: WasteBagCancellationHistoryFilter,
  ): WasteBagCancellationHistoryFilter | null {
    if (actor.isSuperAdmin || isSuperAdmin(actor.role)) return filter;
    if (!actor.entityId) return null;

    return {
      ...filter,
      provinceId: undefined,
      regencyId: undefined,
      healthcareFacilityId: actor.entityId,
    };
  }
}
