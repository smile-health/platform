import WasteStatus from '../entities/WasteStatus';

export default interface WasteStatusRepository {
    getAllWasteStatus(
        isTransporter?: boolean,
        isTreatment?: boolean,
        keyword?: string,
        translate?: (key: string) => string,
    ): Promise<WasteStatus[]>;
}
