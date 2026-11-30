import { Request, Response } from 'express';
import WasteBagRepositoryImpl from '../../../../infrastructure/database/repositories/WasteBagRepositoryImpl';
import WasteStatusUpdatePublisher from '../../../../infrastructure/queue/rabbitmq/publishers/WasteStatusUpdatePublisher';
import WasteClassificationRepositoryImpl from '../../../../infrastructure/database/repositories/WasteClassificationRepositoryImpl';
import CreateWasteUseCase from '../../../../application/use-cases/CreateWaste';
import CreateWasteDTO from '../../../../application/dtos/CreateWasteDTO';
import WasteBagCancellationRepositoryImpl from '../../../../infrastructure/database/repositories/WasteBagCancellationRepositoryImpl';
import ReInputWasteBagUseCase from '../../../../application/use-cases/waste-bag-cancellation/ReInputWasteBag';
import { reInputWasteSchema } from '../../request-schemas/enterWeight.schema';
import {
    WASTE_BAG_CANCELLATION_CODES,
    failWasteBagCancellation,
    getWasteBagCancellationActor,
} from '../wasteBagCancellationController';
import { isUnchangedCorrectionCode } from '../../../../shared/utils/wasteCorrection';
import WasteBagQrCodeRepositoryImpl from '../../../../infrastructure/database/repositories/WasteBagQrCodeRepoitoryImpl';

/** Kode error enter-weight yang dikembalikan sebagai 422 (sisanya 400). */
const isWasteValidationCode = (code: string): boolean =>
    isUnchangedCorrectionCode(code) || code === 'ALREADY_REGISTERED'; // PIC1060-16828

/** Re-input: label pengganti yang ditolak juga 422 (PIC1060-16848). */
const isReInputValidationCode = (code: string): boolean =>
    isWasteValidationCode(code) || code === 'QR_CODE_CANCELLED' || code === 'QR_CODE_NOT_FOUND';

export async function createWasteController(req: Request, res: Response) {
    try {
        const repo = new WasteBagRepositoryImpl();
        const wasteStatusUpdateRepo = new WasteStatusUpdatePublisher();
        const wasteClassification = new WasteClassificationRepositoryImpl();
        const useCase = new CreateWasteUseCase(
            repo,
            wasteStatusUpdateRepo,
            wasteClassification,
            new WasteBagCancellationRepositoryImpl(),
            new WasteBagQrCodeRepositoryImpl(),
        );

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.fail(req.t('common.missing-token'), {
                isValidationError: true,
            });
            return;
        }

        const token = authHeader?.split(' ')[1];

        const scaleMethod = req.body.scaleMethod === 'manual' ? 'MANUAL' : 'IOT';

        const iotMethod = req.body.scaleMethod === 'internet'
            ? 'INTERNET'
            : req.body.scaleMethod === 'bluetooth'
            ? 'BLUETOOTH'
            : undefined;

        const payload: CreateWasteDTO = {
            ...req.body,
            wasteGroupIds: req.body.sourceTreatmentGroupIds ?? req.body.wasteGroupIds,
            scaleMethod: scaleMethod,
            iotMethod: scaleMethod === 'IOT' ? iotMethod : undefined,
            weightInKgs: req.body.weight,
            wasteBagQrCodeId: req.body.qrCode,
            healthcareFacilityId: req.user?.entity.id,
            createdBy: req.user?.user_uuid,
            updatedBy: req.user?.user_uuid,
            user: {
                id: req.user?.id as number,
                email: req.user?.email as string,
                mobile_phone: req.user?.mobile_phone as string,
                fcm_token: req.user?.fcm_token as string,
                entity_id: req.user?.entity.id as number,
                province_id: Number(req.user?.entity.province_id),
                regency_id: Number(req.user?.entity.regency_id),
            },
            entity: {
                id: req.user?.entity.id as number,
                province_id: Number(req.user?.entity.province_id),
                regency_id: Number(req.user?.entity.regency_id),
            },
        };

        const isRadioActive = req.body?.isRadioActive === true ? true : false

        const role = req.user?.external_properties?.role?.type ?? '';
        const wasteBag = await useCase.execute(token, payload, isRadioActive, role);

        if (typeof wasteBag === 'string') {
            if (wasteBag === 'FORBIDDEN_ROLE' || wasteBag === 'FORBIDDEN_ENTITY_MISMATCH') {
                failWasteBagCancellation(req, res, wasteBag); // 403 (PIC1060-16827)
                return;
            }
            res.fail(req.t(`waste.error.${wasteBag}`), {
                message: req.t(`waste.error.${wasteBag}`),
                ...(isWasteValidationCode(wasteBag) && { isValidationError: true }),
            });
            return;
        }
        res.success(wasteBag);
    } catch (error) {
        console.error(error);
        if (error instanceof Error || typeof error === 'string') {
            res.error(error);
        } else {
            res.error(req.t('common.server-error'));
        }
    }
}

export async function reInputWasteController(req: Request, res: Response) {
    try {
        const validated = reInputWasteSchema.safeParse({ body: req.body });
        if (!validated.success) {
            res.fail(JSON.parse(validated.error.toString()));
            return;
        }
        const body = validated.data.body;

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.fail(req.t('common.missing-token'), {
                isValidationError: true,
            });
            return;
        }

        const token = authHeader?.split(' ')[1];

        const repo = new WasteBagRepositoryImpl();
        const wasteStatusUpdateRepo = new WasteStatusUpdatePublisher();
        const wasteClassificationRepo = new WasteClassificationRepositoryImpl();
        const cancellationRepo = new WasteBagCancellationRepositoryImpl();
        const createWasteUseCase = new CreateWasteUseCase(
            repo,
            wasteStatusUpdateRepo,
            wasteClassificationRepo,
            cancellationRepo,
            new WasteBagQrCodeRepositoryImpl(),
        );
        const useCase = new ReInputWasteBagUseCase(
            cancellationRepo,
            createWasteUseCase,
            wasteStatusUpdateRepo,
            wasteClassificationRepo,
            new WasteBagQrCodeRepositoryImpl(),
        );

        const scaleMethod = body.scaleMethod === 'manual' ? 'MANUAL' : 'IOT';

        const iotMethod = body.scaleMethod === 'internet'
            ? 'INTERNET'
            : body.scaleMethod === 'bluetooth'
            ? 'BLUETOOTH'
            : undefined;

        const actor = getWasteBagCancellationActor(req);

        const payload = {
            ...body,
            wasteGroupIds: body.sourceTreatmentGroupIds ?? body.wasteGroupIds,
            scaleMethod: scaleMethod,
            iotMethod: scaleMethod === 'IOT' ? iotMethod : undefined,
            weightInKgs: body.weight,
            wasteBagQrCodeId: body.qrCode,
            healthcareFacilityId: req.user?.entity.id,
            createdBy: req.user?.user_uuid,
            updatedBy: req.user?.user_uuid,
            user: actor.user,
            entity: actor.entity,
        } as unknown as CreateWasteDTO;

        const wasteBag = await useCase.execute(
            token,
            body.previousWasteBagQrCodeId,
            payload,
            body.isRadioActive === true,
            actor,
        );

        if (typeof wasteBag === 'string') {
            if (WASTE_BAG_CANCELLATION_CODES.includes(wasteBag)) {
                failWasteBagCancellation(req, res, wasteBag);
                return;
            }
            res.fail(req.t(`waste.error.${wasteBag}`), {
                message: req.t(`waste.error.${wasteBag}`),
                ...(isReInputValidationCode(wasteBag) && { isValidationError: true }),
            });
            return;
        }
        res.success(wasteBag, { statusCode: 201 });
    } catch (error) {
        console.error(error);
        if (error instanceof Error || typeof error === 'string') {
            res.error(error);
        } else {
            res.error(req.t('common.server-error'));
        }
    }
}
