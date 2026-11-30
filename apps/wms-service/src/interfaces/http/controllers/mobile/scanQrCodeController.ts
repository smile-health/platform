import { Request, Response } from 'express';
import WasteBagQrCodeRepositoryImpl from '../../../../infrastructure/database/repositories/WasteBagQrCodeRepoitoryImpl';
import ScanWasteBagQrCodeUseCase from '../../../../application/use-cases/waste-bag-qr-code/ScanWasteBagQrCode';
import GetWasteBagQrCodeForReweighUseCase from '../../../../application/use-cases/waste-bag-qr-code/GetWasteBagQrCodeForReweigh';
import { getWasteSourceName } from '../../../../shared/utils/formating';
import HealthcareFacilityAssetImpl from '../../../../infrastructure/database/repositories/HealthcareFacilityAssetImpl';
import GetHealthcareFacilityAssetModel from '../../../../application/use-cases/healthcare-facility-asset/GetHealthcareFacilityAsset';
import GetActiveHealthcareWasteScaleAssetsUseCase from '../../../../application/use-cases/healthcare-asset/GetActiveHealthcareWasteScaleAssets';
import HealthcareAssetImpl from '../../../../infrastructure/database/repositories/HealthcareAssetImpl';
import WasteBagCancellationRepositoryImpl from '../../../../infrastructure/database/repositories/WasteBagCancellationRepositoryImpl';
import WasteBagQrCode from '../../../../domain/entities/WasteBagQrCode';
import { failWasteBagCancellation } from '../wasteBagCancellationController';

const toScaleOption = (asset: any) => ({ id: asset.id, name: asset.assetId });

/**
 * Timbangan faskes untuk form enter-weight. Sumber ikut IS_ASSET_NEW, dan hanya sumber itu
 * yang dipanggil: sumber lain memanggil API eksternal yang hasilnya tidak dipakai.
 */
async function getScaleAssetIds(req: Request, entityId: number, token: string) {
  if (process.env.IS_ASSET_NEW === 'true') {
    const useCaseHealthcareAsset = new GetActiveHealthcareWasteScaleAssetsUseCase(
      new HealthcareAssetImpl(),
    );
    const healthcareScaleAssets = await useCaseHealthcareAsset.execute(entityId, token);
    return (healthcareScaleAssets ?? []).map(toScaleOption);
  }

  const { page, search, manufacturerId, isIotEnable, assetStatus } = req.query;
  const useCaseAssetHf = new GetHealthcareFacilityAssetModel(new HealthcareFacilityAssetImpl());
  const hfScaleAssets = await useCaseAssetHf.executeAll(
    100,
    Number(page?.toString()),
    token.toString(),
    search?.toString(),
    req.user?.entity.id,
    'SCALE',
    Number(manufacturerId?.toString()),
    Number(isIotEnable?.toString()),
    assetStatus?.toString(),
  );
  return (hfScaleAssets?.data ?? []).map(toScaleOption);
}

/** Role / faskes ditolak -> 403 (pesan sama dengan modul pembatalan); selain itu 422. */
function failScan(req: Request, res: Response, code: string) {
  if (code === 'FORBIDDEN_ROLE' || code === 'FORBIDDEN_ENTITY_MISMATCH') {
    failWasteBagCancellation(req, res, code);
    return;
  }
  res.fail(req.t(`waste-bag-qrcode.error.${code}`), { isValidationError: true });
}

function toWasteBagDetails(req: Request, data: WasteBagQrCode) {
  const isTreated = data.wasteSource?.sourceType === 'INTERNAL_TREATMENT';

  const acceptLang = req.headers['accept-language'];
  const isID = acceptLang?.toLowerCase() === 'id';

  return {
    waste_code: data.qrCode,
    source_type: data.wasteSource?.sourceType,
    waste_source_id: data.wasteSource?.id,
    waste_source: getWasteSourceName(data.wasteSource),
    waste_type: isID
      ? data.wasteClassification?.wasteType.name
      : data.wasteClassification?.wasteType.nameEn,
    waste_type_en: data.wasteClassification?.wasteType.nameEn,
    waste_group: isID
      ? data.wasteClassification?.wasteGroup.name
      : data.wasteClassification?.wasteGroup.nameEn,
    waste_group_en: data.wasteClassification?.wasteGroup.nameEn,
    waste_characteristic: isID
      ? data.wasteClassification?.wasteCharacteristics.name
      : data.wasteClassification?.wasteCharacteristics.nameEn,
    waste_characteristic_en: data.wasteClassification?.wasteCharacteristics.nameEn,
    waste_classification_id: data.wasteClassification?.id,
    cold_storage_max_time: data.wasteClassification?.coldStorageMaxHours + ' Hours',
    temp_storage_max_time: data.wasteClassification?.tempStorageMaxHours + ' Hours',
    scheduledStorageEndDatetime: data.scheduledStorageEndDatetime,
    minimunDecayDay: data.wasteClassification?.minimunDecayDay + ' Days',
    is_treated: isTreated,
    created_at: data.createdAt,
  };
}

export async function scanQrCode(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    if (!id) {
      res.fail('ID parameter is required');
      return;
    }

    const entityId = req.user?.entity?.id;
    if (!entityId) {
      res.fail('entityId is required');
      return;
    }

    const useCase = new ScanWasteBagQrCodeUseCase(
      new WasteBagQrCodeRepositoryImpl(),
      new WasteBagCancellationRepositoryImpl(),
    );

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.fail(req.t('common.missing-token'), {
        isValidationError: true,
      });
      return;
    }

    const token = authHeader?.split(' ')[1];

    // Validasi dulu: QR yang ditolak tidak perlu memanggil API timbangan.
    const role = req.user?.external_properties?.role?.type ?? '';
    const data = await useCase.execute(id, Number(entityId), role);

    if (data === null) {
      res.fail(req.t('waste-bag-qrcode.error.NOT_FOUND'));
      return;
    } else if (typeof data === 'string') {
      failScan(req, res, data);
      return;
    }

    const scaleAssetIds = await getScaleAssetIds(req, entityId, token);

    res.success({
      waste_bag_details: toWasteBagDetails(req, data),
      scale_asset_ids: scaleAssetIds,
    });
  } catch (error) {
    console.error('Error in get detail data dashboard:', error);
    res.error(error instanceof Error ? error.message : 'Unknown error occurred');
  }
}

/**
 * GET /api/v1/mobile/scan-qr-code/re-weigh/:id (PIC1060-16821)
 * Scan untuk timbang ulang kantong batal salah berat. Hanya valid kalau QR ada di
 * daftar Timbang Ulang (pembatalan terakhir WRONG_WEIGHT, belum ada kantong aktif).
 * Response sama dengan scan biasa + data pembatalan.
 */
export async function scanQrCodeForReweigh(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const entityId = req.user?.entity?.id;
    if (!entityId) {
      res.fail('entityId is required');
      return;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.fail(req.t('common.missing-token'), { isValidationError: true });
      return;
    }
    const token = authHeader.split(' ')[1];

    const useCase = new GetWasteBagQrCodeForReweighUseCase(
      new WasteBagQrCodeRepositoryImpl(),
      new WasteBagCancellationRepositoryImpl(),
    );

    // Validasi dulu: QR yang ditolak tidak perlu memanggil API timbangan.
    const role = req.user?.external_properties?.role?.type ?? '';
    const result = await useCase.execute(id, Number(entityId), role);
    if (typeof result === 'string') {
      failScan(req, res, result);
      return;
    }

    const scaleAssetIds = await getScaleAssetIds(req, entityId, token);

    res.success({
      waste_bag_details: toWasteBagDetails(req, result.wasteBagQrCode),
      scale_asset_ids: scaleAssetIds,
      cancellation: {
        id: result.cancellation.id,
        previous_weight_in_kgs:
          result.cancellation.weightInKgsSnapshot != null
            ? Number(result.cancellation.weightInKgsSnapshot)
            : null,
        cancelled_at: result.cancellation.cancelledAt,
        note: result.cancellation.note ?? null,
      },
    });
  } catch (error) {
    console.error('Error in scan qr code for reweigh:', error);
    res.error(error instanceof Error ? error.message : 'Unknown error occurred');
  }
}
