import WasteStatusRepository from '../../../domain/repositories/WasteStatusRepository';
import WasteStatus from '../../../domain/entities/WasteStatus';

// Statuses set by the transporter flow (waste-transport-external-group wasteStatus filter)
const TRANSPORTER_STATUSES = [
  'TRANSPORTATION_REQUEST_CREATED',
  'IN_TRANSIT',
  'HANDOVER_TO_TREATMENT',
];

// Statuses set by the treatment flow (waste-treatment-external-group wasteStatus filter)
const TREATMENT_STATUSES = [
  'HANDOVER_TO_TREATMENT',
];

const ALL_WASTE_STATUS_CODES = [
  ...TRANSPORTER_STATUSES,
  ...TREATMENT_STATUSES.filter((status) => !TRANSPORTER_STATUSES.includes(status)),
];

export default class WasteStatusRepositoryImpl implements WasteStatusRepository {
  async getAllWasteStatus(
    isTransporter?: boolean,
    isTreatment?: boolean,
    keyword?: string,
    translate?: (key: string) => string,
  ): Promise<WasteStatus[]> {
    const t = translate ?? ((key: string) => key);

    let result = ALL_WASTE_STATUS_CODES.map(
      (code) =>
        new WasteStatus(
          code,
          t(`waste-status.${code}`),
          TRANSPORTER_STATUSES.includes(code),
          TREATMENT_STATUSES.includes(code),
        ),
    );

    if (isTransporter === true && isTreatment === true) {
      // Transporter and treatment codes are mutually exclusive, so requiring both
      // would always return nothing — treat "both true" as "either" instead.
      result = result.filter((wasteStatus) => wasteStatus.isTransporter || wasteStatus.isTreatment);
    } else {
      if (isTransporter) {
        result = result.filter((wasteStatus) => wasteStatus.isTransporter === isTransporter);
      }

      if (isTreatment) {
        result = result.filter((wasteStatus) => wasteStatus.isTreatment === isTreatment);
      }
    }

    if (keyword) {
      const search = keyword.toLowerCase();
      result = result.filter((wasteStatus) => wasteStatus.name.toLowerCase().includes(search));
    }

    return result.sort((a, b) => a.name.localeCompare(b.name));
  }
}
