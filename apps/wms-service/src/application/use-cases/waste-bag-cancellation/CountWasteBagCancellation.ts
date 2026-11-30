import WasteBagCancellationRepository, {
  PendingReInputFilter,
} from '../../../domain/repositories/WasteBagCancellationRepository';
import { WasteBagCancellationActorDTO } from '../../dtos/WasteBagCancellationDTO';

export default class CountWasteBagCancellationUseCase {
  constructor(private readonly repo: WasteBagCancellationRepository) {}

  async execute(
    actor: WasteBagCancellationActorDTO,
    filter: PendingReInputFilter = {},
  ): Promise<{ total: number }> {
    if (!actor.isHealthcareFacility) return { total: 0 };
    return { total: await this.repo.countPendingReInput(actor.entityId, filter) };
  }
}
