import { Request, Response } from 'express';
import WasteStatusRepositoryImpl from '../../../infrastructure/database/repositories/WasteStatusRepositoryImpl';
import GetAllWasteStatusUseCase from '../../../application/use-cases/waste-status/GetAllUseCase';

const parseBooleanFlag = (value: unknown): boolean | undefined => {
    if (value === '1') return true;
    if (value === '0') return false;
    return undefined;
};

export async function getAllWasteStatus(req: Request, res: Response): Promise<void> {
    try {
        const { isTransporter, isTreatment, keyword } = req.query;

        const repo = new WasteStatusRepositoryImpl();
        const useCase = new GetAllWasteStatusUseCase(repo);

        const data = await useCase.execute(
            parseBooleanFlag(isTransporter),
            parseBooleanFlag(isTreatment),
            keyword?.toString(),
            (key: string) => req.t(key),
        );

        res.success(data);
    } catch (error) {
        console.error('Error retrieving waste status list:', error);
        if (error instanceof Error || typeof error === 'string') {
            res.error(error);
        } else {
            res.error(req.t('common.server-error'));
        }
    }
}
