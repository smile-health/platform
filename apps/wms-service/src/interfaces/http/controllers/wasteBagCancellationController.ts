import { masterDataLanguage } from '../../../shared/utils/masterDataLanguage';
import { Request, Response } from 'express';
import WasteBagCancellationRepositoryImpl from '../../../infrastructure/database/repositories/WasteBagCancellationRepositoryImpl';
import WasteStatusUpdatePublisher from '../../../infrastructure/queue/rabbitmq/publishers/WasteStatusUpdatePublisher';
import { NotificationPublisher } from '../../../infrastructure/queue/rabbitmq/publishers/NotificationPublisher';
import CancelWasteBagUseCase from '../../../application/use-cases/waste-bag-cancellation/CancelWasteBag';
import ListWasteBagCancellationUseCase from '../../../application/use-cases/waste-bag-cancellation/ListWasteBagCancellation';
import CountWasteBagCancellationUseCase from '../../../application/use-cases/waste-bag-cancellation/CountWasteBagCancellation';
import GetWasteBagCancellationDetailUseCase from '../../../application/use-cases/waste-bag-cancellation/GetWasteBagCancellationDetail';
import GetWasteBagCancellationHistoryUseCase from '../../../application/use-cases/waste-bag-cancellation/GetWasteBagCancellationHistory';
import AcknowledgeWasteBagCancellationUseCase from '../../../application/use-cases/waste-bag-cancellation/AcknowledgeWasteBagCancellation';
import { WasteBagCancellationActorDTO } from '../../../application/dtos/WasteBagCancellationDTO';
import {
  createWasteBagCancellationSchemaBody,
  triggerAutoAcknowledgeSchemaBody,
  wasteBagCancellationCountQuery,
  wasteBagCancellationHistoryQuery,
  wasteBagCancellationListQuery,
} from '../request-schemas/wasteBagCancellation.schema';
import { autoAcknowledgeWasteBagCancellationScheduler } from '../../schedulers/jobs/autoAcknowledgeWasteBagCancellationScheduler';

/** `id` atau tanpa header → 'id'; bahasa lain → 'en'. */
const getLang = (req: Request): 'en' | 'id' =>
  masterDataLanguage(req.headers['accept-language']);

const FORBIDDEN_CODES = ['FORBIDDEN_ENTITY_MISMATCH', 'FORBIDDEN_ROLE'];
const NOT_FOUND_CODES = ['CANCELLATION_NOT_FOUND'];

export const WASTE_BAG_CANCELLATION_CODES = [
  'WASTE_BAG_NOT_FOUND',
  'FORBIDDEN_ENTITY_MISMATCH',
  'FORBIDDEN_ROLE',
  'INVALID_WASTE_BAG_STATUS',
  'WASTE_BAG_ALREADY_GROUPED',
  'CANCELLATION_NOT_FOUND',
  'ACKNOWLEDGE_EXPIRED',
  'PREVIOUS_WASTE_BAG_NOT_CANCELLED',
  'PREVIOUS_WASTE_BAG_ALREADY_CORRECTED',
  'PREVIOUS_WASTE_BAG_REPLACED',
];

/** Kirim kode error pembatalan dengan HTTP status sesuai §5. */
export function failWasteBagCancellation(req: Request, res: Response, code: string) {
  const message = req.t(`waste-bag-cancellation.error.${code}`);
  res.fail(message, {
    isForbiddenError: FORBIDDEN_CODES.includes(code),
    isNotFoundError: NOT_FOUND_CODES.includes(code),
    statusCode: 422,
  });
}

export function getWasteBagCancellationActor(req: Request): WasteBagCancellationActorDTO {
  const user = req.user!;
  return {
    userId: user.id,
    userUuid: user.user_uuid,
    name: [user.firstname, user.lastname].filter(Boolean).join(' '),
    role: user.external_properties?.role?.type ?? '',
    entityId: Number(user.entity?.id),
    entityName: user.entity?.name,
    isHealthcareFacility: user.entity?.entity_type?.name === 'healthcare_facility',
    isSuperAdmin: Array.isArray(user.external_roles) && user.external_roles.includes('super_admin'),
    entityType: user.entity?.entity_type?.name ?? '',
    entityProvinceId: user.entity?.province_id ? String(user.entity.province_id) : null,
    entityRegencyId: user.entity?.regency_id ? String(user.entity.regency_id) : null,
    user: {
      id: user.id,
      email: user.email,
      mobile_phone: user.mobile_phone,
      fcm_token: user.fcm_token as string,
      entity_id: user.entity?.id,
      province_id: Number(user.entity?.province_id),
      regency_id: Number(user.entity?.regency_id),
    },
    entity: {
      id: user.entity?.id,
      province_id: Number(user.entity?.province_id),
      regency_id: Number(user.entity?.regency_id),
    },
  };
}

function handleError(req: Request, res: Response, error: unknown) {
  console.error(error);
  if (error instanceof Error || typeof error === 'string') {
    res.error(error);
  } else {
    res.error(req.t('common.server-error'));
  }
}

export async function createWasteBagCancellation(req: Request, res: Response): Promise<void> {
  try {
    const body = createWasteBagCancellationSchemaBody.parse(req.body);
    const useCase = new CancelWasteBagUseCase(
      new WasteBagCancellationRepositoryImpl(),
      new WasteStatusUpdatePublisher(),
      new NotificationPublisher(),
    );

    const result = await useCase.execute(body, getWasteBagCancellationActor(req));

    if (typeof result === 'string') {
      failWasteBagCancellation(req, res, result);
      return;
    }

    res.success(result, { statusCode: 201 });
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function getAllWasteBagCancellation(req: Request, res: Response): Promise<void> {
  try {
    const { limit, page } = req.query;
    const { search, cancellationReason } = wasteBagCancellationListQuery.parse(req.query);
    const useCase = new ListWasteBagCancellationUseCase(new WasteBagCancellationRepositoryImpl());

    const result = await useCase.execute(
      getWasteBagCancellationActor(req),
      { search: search || undefined, cancellationReason },
      Number(limit?.toString()),
      Number(page?.toString()),
      getLang(req),
    );

    res.success(result.data, { pagination: result.pagination });
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function getWasteBagCancellationHistory(req: Request, res: Response): Promise<void> {
  try {
    const { limit, page, ...filter } = wasteBagCancellationHistoryQuery.parse(req.query);
    const useCase = new GetWasteBagCancellationHistoryUseCase(
      new WasteBagCancellationRepositoryImpl(),
    );

    const result = await useCase.execute(
      getWasteBagCancellationActor(req),
      filter,
      limit,
      page,
      getLang(req),
    );

    if (typeof result === 'string') {
      failWasteBagCancellation(req, res, result);
      return;
    }

    res.success(result.data, { pagination: result.pagination });
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function countWasteBagCancellation(req: Request, res: Response): Promise<void> {
  try {
    const { cancellationReason } = wasteBagCancellationCountQuery.parse(req.query);
    const useCase = new CountWasteBagCancellationUseCase(new WasteBagCancellationRepositoryImpl());
    res.success(await useCase.execute(getWasteBagCancellationActor(req), { cancellationReason }));
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function getWasteBagCancellationDetail(req: Request, res: Response): Promise<void> {
  try {
    const useCase = new GetWasteBagCancellationDetailUseCase(
      new WasteBagCancellationRepositoryImpl(),
    );
    const result = await useCase.execute(
      Number(req.params.id),
      getWasteBagCancellationActor(req),
      getLang(req),
    );

    if (typeof result === 'string') {
      failWasteBagCancellation(req, res, result);
      return;
    }

    res.success(result);
  } catch (error) {
    handleError(req, res, error);
  }
}

export async function acknowledgeWasteBagCancellation(req: Request, res: Response): Promise<void> {
  try {
    const useCase = new AcknowledgeWasteBagCancellationUseCase(
      new WasteBagCancellationRepositoryImpl(),
      new NotificationPublisher(),
    );
    const result = await useCase.execute(
      Number(req.params.id),
      getWasteBagCancellationActor(req),
      getLang(req),
    );

    if (typeof result === 'string') {
      failWasteBagCancellation(req, res, result);
      return;
    }

    res.success(result);
  } catch (error) {
    handleError(req, res, error);
  }
}

/** Jalankan job auto acknowledge secara manual. Hanya super admin. */
export async function triggerAutoAcknowledgeWasteBagCancellation(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    if (!getWasteBagCancellationActor(req).isSuperAdmin) {
      failWasteBagCancellation(req, res, 'FORBIDDEN_ROLE');
      return;
    }

    const { ageHours } = triggerAutoAcknowledgeSchemaBody.parse(req.body);
    const total = await autoAcknowledgeWasteBagCancellationScheduler(ageHours);

    res.success({ ageHours, total });
  } catch (error) {
    handleError(req, res, error);
  }
}
