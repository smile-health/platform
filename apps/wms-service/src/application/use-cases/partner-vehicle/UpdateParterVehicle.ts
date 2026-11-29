import PartnerVehicle from '../../../domain/entities/PartnerVehicle';
import PartnerVehicleRepository from '../../../domain/repositories/PartnerVehicleRepository';
import UpdatePartnerVehicleDTO from '../../dtos/UpdatePartnerVehicleDTO';
import { getEntityNamesLabel } from '../../../infrastructure/external-apis/thirdPartyClient';

export default class UpdatePartnerVehicleUseCase {
    constructor(private readonly assetModelRepository: PartnerVehicleRepository) {}

    async execute(
        data: UpdatePartnerVehicleDTO,
        token: string,
    ): Promise<PartnerVehicle | null | { code: string; params: Record<string, string> }> {
        try {
            const { id, updatedBy, vehicleType, vehicleNumber, capacityInKgs, entityId } = data;

            if (!id) {
                throw new Error('ID is required to update an Partner Vehicle');
            }

            const existingPartnerVehicle = await this.assetModelRepository.getPartnerVehicleById(
                id.toString(),
            );
            if (!existingPartnerVehicle) {
                return null;
            }

            const nextVehicleNumber = (
                vehicleNumber ?? existingPartnerVehicle.vehicleNumber
            ).trim();
            const nextEntityId = entityId ?? existingPartnerVehicle.entityId;

            const conflictingEntityIds =
                await this.assetModelRepository.findConflictingEntityIdsByVehicleNumber(
                    nextVehicleNumber,
                    [nextEntityId],
                    id,
                );

            if (conflictingEntityIds.length) {
                return {
                    code: 'DUPLICATE_VEHICLE_NUMBER',
                    params: {
                        vehicle_number: nextVehicleNumber,
                        entity_names: await getEntityNamesLabel(conflictingEntityIds, token),
                    },
                };
            }

            const updatedPartnerVehicle: PartnerVehicle = new PartnerVehicle({
                ...existingPartnerVehicle,
                updatedBy: updatedBy,
                updatedAt: new Date(),
                vehicleType: vehicleType ?? existingPartnerVehicle.vehicleType,
                vehicleNumber: nextVehicleNumber,
                capacityInKgs: capacityInKgs ?? existingPartnerVehicle.capacityInKgs,
                entityId: nextEntityId,
            });

            return await this.assetModelRepository.updatePartnerVehicle(updatedPartnerVehicle);
        } catch (error) {
            console.error('Error updating Partner Vehicle:', error);
            throw new Error(error instanceof Error ? error.message : String(error));
        }
    }
}
