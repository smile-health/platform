import EntityRepository from '../../../domain/repositories/PartnershipRepository';
import WasteBagRepository from '../../../domain/repositories/WasteBagRepository';
import DeleteEntityDTO from '../../dtos/DeletePartnershipDTO';

export default class DeleteWasteSourceUseCase {
    constructor(
        private readonly model: EntityRepository,
        private readonly wasteBagRepository: WasteBagRepository,
    ) {}

    async execute(data: DeleteEntityDTO): Promise<boolean | string> {
        try {
            const { id } = data;

            if (!id) {
                throw new Error('ID is required to delete a waste source');
            }

            const partnership = await this.model.findPartnershipByCondition({ id });

            if (!partnership) {
                return false;
            }

            const hasWasteBag = await this.wasteBagRepository.existsWasteBagForPartnership({
                healthcareFacilityId: partnership.consumerId,
                wasteClassificationId: partnership.wasteClassificationId,
                providerId: partnership.providerId,
                isTransportLeg: partnership.transporterId == null,
            });

            if (hasWasteBag) {
                return 'ALREADY_EXIST_IN_WASTE_BAG';
            }

            return await this.model.deletePartnership(id.toString(), data.deletedBy);
        } catch (error) {
            console.error('Error deleting waste source:', error);
            throw new Error(error instanceof Error ? error.message : String(error));
        }
    }
}
