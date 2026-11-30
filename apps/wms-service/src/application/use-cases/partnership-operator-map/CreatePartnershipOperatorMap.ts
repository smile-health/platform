import PartnershipOperatorMap from '../../../domain/entities/PartnershipOperatorMap';
import PartnershipOperatorMapRepository from '../../../domain/repositories/PartnershipOperatorMapRepository';
import CreatePartnershipOperatorMapDTO from '../../dtos/CreatePartnershipOperatorMapDTO';
import PartnershipRepository from '../../../domain/repositories/PartnershipRepository';

export default class CreatePartnershipOperatorMapUseCase {
    constructor(
        private readonly partnerOperator: PartnershipOperatorMapRepository,
        private readonly partnership: PartnershipRepository,
    ) {}

    async execute(data: CreatePartnershipOperatorMapDTO): Promise<PartnershipOperatorMap[] | string> {
        try {
            const { partnershipId, operatorId } = data;

            const primaryPartnership = await this.partnership.getPartnershipById(
                partnershipId.toString(),
                '',
            );

            if (!primaryPartnership) {
                return `No partnership for ID ${partnershipId}`;
            }

            // Partnerships are scoped per waste classification, so the same provider+consumer
            // relationship can span several rows. An operator represents the relationship, not
            // a single classification, so assign them to every ACTIVE partnership sharing this
            // provider+consumer pair instead of just the one partnershipId given.
            const siblingPartnershipIds =
                await this.partnership.getPartnershipIdsByProviderAndConsumer(
                    primaryPartnership.providerId,
                    primaryPartnership.consumerId,
                );

            // Single bulk existence check + single bulk insert, instead of one query per
            // sibling — a provider can have dozens of classification-scoped partnerships.
            const alreadyMappedPartnershipIds =
                await this.partnerOperator.findExistingOperatorPartnershipIds(
                    siblingPartnershipIds,
                    operatorId,
                );
            const alreadyMappedSet = new Set(alreadyMappedPartnershipIds);

            const toCreate = siblingPartnershipIds
                .filter((id) => !alreadyMappedSet.has(id))
                .map((id) => new PartnershipOperatorMap({ partnershipId: id, operatorId }));

            if (toCreate.length === 0) {
                throw new Error(
                    `OperatorId ${operatorId} already exists for every partnership with providerId ${primaryPartnership.providerId} and consumerId ${primaryPartnership.consumerId}`,
                );
            }

            await this.partnerOperator.bulkCreatePartnershipOperatorMap(toCreate);
            console.log('Partnership OperatorMap created successfully(execute):', toCreate);

            return toCreate;
        } catch (error) {
            console.error('Error creating waste source:', error);
            throw new Error(error instanceof Error ? error.message : String(error));
        }
    }
}
