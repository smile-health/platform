import PartnerVehicle from '../../../domain/entities/PartnerVehicle';
import PartnerVehicleRepository from '../../../domain/repositories/PartnerVehicleRepository';
import CreatePartnerVehicletDTO, { CreateMultipleHealthcarePartnerVehicleDTO } from '../../dtos/CreatePartnerVehicleDTO';
import { parseEntityIdsCsv } from '../../../shared/utils/parseEntityIds';
import { getEntityNamesLabel } from '../../../infrastructure/external-apis/thirdPartyClient';

export default class CreateMultipleHealthcarePartnerVehicleUseCase {
    constructor(private readonly assetModelRepository: PartnerVehicleRepository) {}

    async execute(
        data: CreateMultipleHealthcarePartnerVehicleDTO,
        token: string,
    ): Promise<PartnerVehicle | { code: string; params: Record<string, string> }> {
        try {
            const {
                createdBy,
                vehicleType,
                vehicleNumber,
                capacityInKgs,
                entityId,
                entityIds,
                transporterId,
            } = data;

            const trimmedVehicleNumber = vehicleNumber.trim();
            const parsedEntityIds = parseEntityIdsCsv(entityIds);

            if (!parsedEntityIds.length) {
                throw new Error('Invalid entityIds format');
            }

            const conflictingEntityIds =
                await this.assetModelRepository.findConflictingEntityIdsByVehicleNumber(
                    trimmedVehicleNumber,
                    parsedEntityIds,
                );

            if (conflictingEntityIds.length) {
                return {
                    code: 'DUPLICATE_VEHICLE_NUMBER',
                    params: {
                        vehicle_number: trimmedVehicleNumber,
                        entity_names: await getEntityNamesLabel(conflictingEntityIds, token),
                    },
                };
            }

            const assetModel: PartnerVehicle = new PartnerVehicle({
                vehicleType,
                vehicleNumber: trimmedVehicleNumber,
                capacityInKgs,
                entityIds,
                entityId,
                createdBy,
                createdAt: new Date(),
                updatedBy: createdBy,
                updatedAt: new Date(),
                transporterId,
            });

            await this.assetModelRepository.createMultipleHealthcarePartnerVehicle(assetModel);
            console.log('Asset model created successfully:', assetModel);
            delete (assetModel as any).entityId;
            return assetModel;
        } catch (error) {
            console.error('Error creating Partner Vehicle:', error);

            throw new Error(error instanceof Error ? error.message : String(error));
        }
    }
}
