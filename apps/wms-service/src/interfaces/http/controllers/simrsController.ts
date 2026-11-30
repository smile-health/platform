import { Request, Response } from 'express';
import SimrsRepositoryImpl from '../../../infrastructure/database/repositories/SimrsRepositoryImpl';
import GetSimrsDailyTransactionsUseCase, {
  SimrsErrorCode,
} from '../../../application/use-cases/simrs/GetSimrsDailyTransactions';
import { SimrsActorDTO } from '../../../application/dtos/GetSimrsDailyTransactionsDTO';
import { simrsDailyTransactionsQuery } from '../request-schemas/simrs.schema';

/**
 * Response envelope for the SIMRS endpoints deliberately deviates from the platform's usual
 * {status, data} convention (res.success/res.fail): the contract agreed for PIC1060-16684 is
 * {code, message, data} with snake_case fields, which SIMRS already consumes from MeSmile.
 * Messages are fixed English strings for the same reason. Auth failures (missing/invalid token)
 * still come from the shared `authenticate` middleware in the platform format.
 */
const SIMRS_ERRORS: Record<SimrsErrorCode, { code: number; message: string }> = {
  FORBIDDEN_ROLE: { code: 403, message: 'Forbidden Access' },
  FORBIDDEN_FASYANKES: { code: 403, message: 'Forbidden Access to Fasyankes' },
  FASYANKES_NOT_FOUND: { code: 404, message: 'Fasyankes not found' },
};

function sendSimrs(res: Response, code: number, message: string, data: unknown) {
  res.status(code).json({ code, message, data });
}

function getSimrsActor(req: Request): SimrsActorDTO {
  const user = req.user!;
  return {
    role: user.external_properties?.role?.type ?? '',
    isSuperAdmin: Array.isArray(user.external_roles) && user.external_roles.includes('super_admin'),
    entityId: Number(user.entity?.id ?? user.entity_id),
    entityCode: user.entity?.code ? String(user.entity.code) : null,
    isHealthcareFacility: user.entity?.entity_type?.name === 'healthcare_facility',
  };
}

export async function getSimrsDailyTransactions(req: Request, res: Response): Promise<void> {
  try {
    const parsed = simrsDailyTransactionsQuery.safeParse(req.query);
    if (!parsed.success) {
      const errors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? 'query');
        (errors[field] ??= []).push(issue.message);
      }
      sendSimrs(res, 422, 'Unprocessable Entities', { errors });
      return;
    }

    const useCase = new GetSimrsDailyTransactionsUseCase(new SimrsRepositoryImpl());
    const result = await useCase.execute(getSimrsActor(req), {
      fasyankesCode: req.params.fasyankesCode.trim(),
      startDate: parsed.data.start_date,
      endDate: parsed.data.end_date,
    });

    if (typeof result === 'string') {
      const error = SIMRS_ERRORS[result];
      sendSimrs(res, error.code, error.message, null);
      return;
    }

    sendSimrs(res, 200, 'Success Get Detail Aggregate By Daily', result);
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : req.t('common.server-error');
    sendSimrs(res, 500, message, null);
  }
}
