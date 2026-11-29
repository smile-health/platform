import WasteStatusRepository from '../../../domain/repositories/WasteStatusRepository';
import WasteStatus from '../../../domain/entities/WasteStatus';

export default class GetAllWasteStatusUseCase {
    constructor(private readonly wasteStatusRepository: WasteStatusRepository) {}

    async execute(
        isTransporter?: boolean,
        isTreatment?: boolean,
        keyword?: string,
        translate?: (key: string) => string,
    ): Promise<WasteStatus[]> {
        try {
            return await this.wasteStatusRepository.getAllWasteStatus(
                isTransporter,
                isTreatment,
                keyword,
                translate,
            );
        } catch (error) {
            console.error('Error fetching waste status list:', error);
            throw new Error(error instanceof Error ? error.message : String(error));
        }
    }
}
