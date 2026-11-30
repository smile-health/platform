import PartnerVehicle from '../../../domain/entities/PartnerVehicle';
import PartnerVehicleRepository from '../../../domain/repositories/PartnerVehicleRepository';
import CreatePartnerVehicletDTO from '../../dtos/CreatePartnerVehicleDTO';
import { getEntityNamesLabel } from '../../../infrastructure/external-apis/thirdPartyClient';

export default class CreatePartnerVehicleUseCase {
    constructor(private readonly assetModelRepository: PartnerVehicleRepository) {}

    async execute(
        data: CreatePartnerVehicletDTO,
        token: string,
    ): Promise<PartnerVehicle | { code: string; params: Record<string, string> }> {
        try {
            const {
                createdBy,
                vehicleType,
                vehicleNumber,
                capacityInKgs,
                entityId,
                transporterId,
            } = data;

            const trimmedVehicleNumber = vehicleNumber.trim();

            const conflictingEntityIds =
                await this.assetModelRepository.findConflictingEntityIdsByVehicleNumber(
                    trimmedVehicleNumber,
                    [entityId],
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
                entityId,
                createdBy,
                createdAt: new Date(),
                updatedBy: createdBy,
                updatedAt: new Date(),
                transporterId,
            });

            await this.assetModelRepository.createPartnerVehicle(assetModel);
            console.log('Asset model created successfully:', assetModel);
            return assetModel;
        } catch (error) {
            console.error('Error creating Partner Vehicle:', error);

            throw new Error(error instanceof Error ? error.message : String(error));
        }
    }
}
