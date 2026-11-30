import DisposalRepository from '../../../domain/repositories/DisposalRepository';

export default class GetDisposalByIdUseCase {
    constructor(private readonly repo: DisposalRepository) {}

    /** entityId limits the lookup to one facility (non super admin callers). */
    async execute(id: number, entityId?: number): Promise<any | null> {
        if (!Number.isInteger(id) || id <= 0) return null;
        return this.repo.getDisposalById(id, entityId);
    }
}
