import WasteBagCancellationRepository, {
  PendingReInputFilter,
  PendingReInputWasteBag,
} from '../../../domain/repositories/WasteBagCancellationRepository';
import { paginationUtils, PaginationResult } from '../../../shared/utils/pagination';
import { WasteBagCancellationActorDTO } from '../../dtos/WasteBagCancellationDTO';

export default class ListWasteBagCancellationUseCase {
  constructor(private readonly repo: WasteBagCancellationRepository) {}

  async execute(
    actor: WasteBagCancellationActorDTO,
    filter: PendingReInputFilter,
    limit: number,
    page: number,
    lang?: string,
  ): Promise<PaginationResult<PendingReInputWasteBag>> {
    // Transporter / pengolah tidak pernah memegang kantong yang bisa dibatalkan.
    if (!actor.isHealthcareFacility) {
      const safe = paginationUtils.sanitizePaginationParams({ limit, page });
      return {
        data: [],
        pagination: paginationUtils.calculatePagination(0, safe.limit, safe.page),
      };
    }

    return this.repo.getAllPendingReInput(actor.entityId, filter, limit, page, lang);
  }
}
