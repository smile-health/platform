// Pass-through use cases: each must hand every argument to its repository method in order,
// return the repository result untouched, and surface repository failures to the caller.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import C0 from '../../../src/application/use-cases/GetAllWasteBag';
import C1 from '../../../src/application/use-cases/ListFollowUpTreatment';
import C2 from '../../../src/application/use-cases/bast-disposal/ConfirmBast';
import C3 from '../../../src/application/use-cases/bast-disposal/GetDisposal';
import C4 from '../../../src/application/use-cases/dashboard-activity/GetActivityManualScaleForEntities';
import C5 from '../../../src/application/use-cases/dashboard-activity/GetActivitySummariesForEntities';
import C6 from '../../../src/application/use-cases/dashboard-activity/GetActivitySummariesForEntitiesExport';
import C7 from '../../../src/application/use-cases/dashboard-activity/GetUserActivitySummary';
import C8 from '../../../src/application/use-cases/dashboard/GetSummaryThisDay';
import C9 from '../../../src/application/use-cases/dashboard/GetSummaryWasteHierarchy';
import C10 from '../../../src/application/use-cases/dashboard/GetSummaryWasteHierarchyByCity';
import C11 from '../../../src/application/use-cases/dashboard/GetSummaryWasteHierarchyByProvince';
import C12 from '../../../src/application/use-cases/dashboard/GetWasteCharacteristicsSummary';
import C13 from '../../../src/application/use-cases/dashboard/GetWasteGroupByAdminHealthcareFacility';
import C14 from '../../../src/application/use-cases/dashboard/GetWasteGroupByTransporter';
import C15 from '../../../src/application/use-cases/dashboard/GetWasteGroupByTreatment';
import C16 from '../../../src/application/use-cases/dashboard/GetWasteGroupDetailsByAction';
import C17 from '../../../src/application/use-cases/entities/GetAllEntitiesUseCase';
import C18 from '../../../src/application/use-cases/entities/GetEntitiesByIdUseCase';
import C19 from '../../../src/application/use-cases/export-excel/LogBookExportExcelUseCase';
import C20 from '../../../src/application/use-cases/export-excel/LogBookExportPdfUseCase';
import C21 from '../../../src/application/use-cases/export-excel/WasteBagExportExcelUseCase';
import C22 from '../../../src/application/use-cases/export-excel/WasteCharacteristicsExportExcelUseCase';
import C23 from '../../../src/application/use-cases/export-excel/WasteExternalExcelUseCase';
import C24 from '../../../src/application/use-cases/export-excel/WasteGroupExportExcelUseCase';
import C25 from '../../../src/application/use-cases/export-excel/WasteRecordCharacteristicsExportExcelUseCase';
import C26 from '../../../src/application/use-cases/export-excel/WasteSourceExportExcelUseCase';
import C27 from '../../../src/application/use-cases/export-excel/WasteTrackingAllExportExcelUseCase';
import C28 from '../../../src/application/use-cases/manual-scale-request/GetAllUseCase';
import C33 from '../../../src/application/use-cases/partner-vehicle/DeletePartnerVehicle';
import C34 from '../../../src/application/use-cases/partner-vehicle/ExportPartnerVehicleToExcel';
import C35 from '../../../src/application/use-cases/partner-vehicle/GetAllPartnerVehicle';
import C36 from '../../../src/application/use-cases/partner-vehicle/GetPartnerVehicle';
import C37 from '../../../src/application/use-cases/partnership-operator-map/DeletePartnershipOperatorMap';
import C38 from '../../../src/application/use-cases/partnership-operator-map/GetOperatorsFromOperatorMap';
import C39 from '../../../src/application/use-cases/partnership-operator-map/GetPartnershipOperatorMap';
import C40 from '../../../src/application/use-cases/partnership-operator-map/GetPartnershipOperatorMapsByThirdpartyAdmin';
import C41 from '../../../src/application/use-cases/partnership/FindOneThirdParty';
import C42 from '../../../src/application/use-cases/partnership/GetHasMultiplePartnership';
import C43 from '../../../src/application/use-cases/partnership/GetHealthcareByThirdPartyAdmin';
import C44 from '../../../src/application/use-cases/partnership/GetPartnershipByThirdPartyAdmin';
import C45 from '../../../src/application/use-cases/partnership/GetPatrnership';
import C46 from '../../../src/application/use-cases/partnership/GetPatrnershipByUserId';
import C47 from '../../../src/application/use-cases/partnership/GetWasteClassificationByConsumerIdAndProviderId';
import C48 from '../../../src/application/use-cases/partnership/GetWasteClassificationByHealthcare';
import C49 from '../../../src/application/use-cases/qr-code-config/DeleteQrCodeConfig';
import C50 from '../../../src/application/use-cases/qr-code-config/GetAllQrCodeConfig';
import C51 from '../../../src/application/use-cases/qr-code-config/GetQrCodeConfig';
import C52 from '../../../src/application/use-cases/region/GetDistanceLimit';
import C53 from '../../../src/application/use-cases/region/GetRegion';
import C54 from '../../../src/application/use-cases/schedule-event/ScheduleEventForManualScaleUseCase';
import C55 from '../../../src/application/use-cases/schedule-event/ScheduleEventForPartnershipUseCase';
import C56 from '../../../src/application/use-cases/user-fcm-token/CreateOrUpdate';
import C57 from '../../../src/application/use-cases/user-fcm-token/GetByIdentity';
import C58 from '../../../src/application/use-cases/user-role/GetUserRole';
import C59 from '../../../src/application/use-cases/users/GetUsersById';
import C60 from '../../../src/application/use-cases/waste-bag-audit-trail/GetAllWasteBagAuditTrail';
import C61 from '../../../src/application/use-cases/waste-bag-cancellation/CountWasteBagCancellation';
import C62 from '../../../src/application/use-cases/waste-bag-cancellation/ListWasteBagCancellation';
import C63 from '../../../src/application/use-cases/waste-bag-qr-code/DeleteWasteBagQrCode';
import C64 from '../../../src/application/use-cases/waste-bag-qr-code/GetAllWasteBagQrCode';
import C65 from '../../../src/application/use-cases/waste-bag-qr-code/GetWasteBagQrCode';
import C66 from '../../../src/application/use-cases/waste-bag/GetWasteBagByWasteStatus';
import C67 from '../../../src/application/use-cases/waste-bag/GetWasteBagDetailsInternalTreatment';
import C68 from '../../../src/application/use-cases/waste-bag/GetWasteBagHistory';
import C69 from '../../../src/application/use-cases/waste-bag/GetWasteBagLogBook';
import C70 from '../../../src/application/use-cases/waste-bag/GetWasteBagSummaryByCharacteristics';
import C71 from '../../../src/application/use-cases/waste-bag/GetWasteBagSummaryByWasteStatus';
import C72 from '../../../src/application/use-cases/waste-bag/GetWasteGroupDetails';
import C73 from '../../../src/application/use-cases/waste-bag/GetWasteSourceSummary';
import C74 from '../../../src/application/use-cases/waste-hierarchy/ExplanationOfWasteClassification';
import C75 from '../../../src/application/use-cases/waste-status/GetAllUseCase';
import C76 from '../../../src/application/use-cases/waste-treatment-external-group/GetAllUseCase';
import C77 from '../../../src/application/use-cases/waste-treatment-external-group/GetById';
import C78 from '../../../src/application/use-cases/wastebag-monitoring-dashboard/GetEntityWasteBagSummaryByCharacteristics';
import C79 from '../../../src/application/use-cases/wastebag-monitoring-dashboard/GetEntityWasteBagSummaryByCharacteristicsExport';
import C80 from '../../../src/application/use-cases/wastebag-monitoring-dashboard/GetEntityWasteBagSummaryByGroup';
import C81 from '../../../src/application/use-cases/wastebag-monitoring-dashboard/GetEntityWasteBagSummaryChart';
import C82 from '../../../src/application/use-cases/wastebag-monitoring-dashboard/GetMonthlyWasteBagSummaryChart';
import C83 from '../../../src/application/use-cases/wastebag-monitoring-dashboard/GetProvinceWasteBagSummaryChart';
import C84 from '../../../src/application/use-cases/wastebag-monitoring-dashboard/GetRegencyWasteBagSummaryChart';
import C85 from '../../../src/application/use-cases/wastebag-monitoring-dashboard/GetWasteCharacteristicsSummaryChart';
import C86 from '../../../src/application/use-cases/wastebag-monitoring-dashboard/GetWasteGroupSummaryChart';

const table: Array<[string, any, string, number]> = [
  ['bast-disposal/ConfirmBast', C2, 'approvalDisposal', 5],
  ['bast-disposal/GetDisposal', C3, 'getDisposal', 2],
  ['dashboard-activity/GetActivityManualScaleForEntities', C4, 'getActivityManualScaleForEntities', 10],
  ['dashboard-activity/GetActivitySummariesForEntities', C5, 'getActivitySummariesForEntities', 11],
  ['dashboard-activity/GetActivitySummariesForEntitiesExport', C6, 'getActivitySummariesForEntitiesExport', 9],
  ['dashboard-activity/GetUserActivitySummary', C7, 'getUserActivitySummary', 9],
  ['dashboard/GetSummaryThisDay', C8, 'getSumaryPerDay', 1],
  ['dashboard/GetSummaryWasteHierarchy', C9, 'getSummaryWasteHierarchy', 4],
  ['dashboard/GetSummaryWasteHierarchyByCity', C10, 'getSummaryWasteHierarchyByCity', 7],
  ['dashboard/GetSummaryWasteHierarchyByProvince', C11, 'getSummaryWasteHierarchyByProvince', 5],
  ['dashboard/GetWasteCharacteristicsSummary', C12, 'getWasteCharacteristicsSummary', 6],
  ['dashboard/GetWasteGroupByAdminHealthcareFacility', C13, 'getWasteGroupByAdminHealthcareFacility', 9],
  ['dashboard/GetWasteGroupByTransporter', C14, 'getWasteGroupByTransporter', 10],
  ['dashboard/GetWasteGroupByTreatment', C15, 'getWasteGroupByTreatmentAll', 11],
  ['dashboard/GetWasteGroupDetailsByAction', C16, 'getWasteGroupDetailsByAction', 4],
  ['entities/GetAllEntitiesUseCase', C17, 'getAllEntities', 10],
  ['entities/GetEntitiesByIdUseCase', C18, 'getEntityId', 1],
  ['export-excel/LogBookExportExcelUseCase', C19, 'getWasteBagLogBookForExportExcel', 8],
  ['export-excel/LogBookExportPdfUseCase', C20, 'getWasteBagLogBookForExportPdf', 3],
  ['export-excel/WasteCharacteristicsExportExcelUseCase', C22, 'getWasteCharacteristicsSummaryForExport', 5],
  ['export-excel/WasteExternalExcelUseCase', C23, 'getWasteExternalForExport', 6],
  ['export-excel/WasteGroupExportExcelUseCase', C24, 'getWasteGroupExportForExcel', 5],
  ['export-excel/WasteRecordCharacteristicsExportExcelUseCase', C25, 'getWasteRecordCharacteristicsSummaryForExport', 5],
  ['export-excel/WasteSourceExportExcelUseCase', C26, 'getWasteSourceSummaryForExport', 5],
  ['manual-scale-request/GetAllUseCase', C28, 'getAllManualRequest', 10],
  ['partner-vehicle/ExportPartnerVehicleToExcel', C34, 'exportPartnerVehiclesToExcel', 6],
  ['partner-vehicle/GetAllPartnerVehicle', C35, 'getAllPartnerVehicles', 8],
  ['partner-vehicle/GetPartnerVehicle', C36, 'getPartnerVehicleById', 2],
  ['partnership-operator-map/DeletePartnershipOperatorMap', C37, 'deletePartnershipOperatorMap', 3],
  ['partnership-operator-map/GetOperatorsFromOperatorMap', C38, 'getOperatorsFromOperatorMap', 2],
  ['partnership-operator-map/GetPartnershipOperatorMap', C39, 'getAllPartnershipOperatorMaps', 6],
  ['partnership-operator-map/GetPartnershipOperatorMapsByThirdpartyAdmin', C40, 'getAllPartnershipOperatorMapsByThirdpartyAdmin', 5],
  ['partnership/FindOneThirdParty', C41, 'findOneThirdParty', 3],
  ['partnership/GetHasMultiplePartnership', C42, 'getHasMultiplePartnership', 2],
  ['partnership/GetHealthcareByThirdPartyAdmin', C43, 'getHealthcareByThirdPartyAdmin', 3],
  ['partnership/GetPartnershipByThirdPartyAdmin', C44, 'getPartnershipByThirdPartyAdmin', 3],
  ['partnership/GetPatrnership', C45, 'getPartnershipById', 2],
  ['partnership/GetPatrnershipByUserId', C46, 'getAllPartnershipByUserId', 10],
  ['partnership/GetWasteClassificationByConsumerIdAndProviderId', C47, 'getWasteClassificationByConsumerIdAndProviderId', 4],
  ['partnership/GetWasteClassificationByHealthcare', C48, 'getWasteClassificationByHealthcare', 3],
  ['qr-code-config/GetAllQrCodeConfig', C50, 'getAllQrCodeConfigs', 9],
  ['qr-code-config/GetQrCodeConfig', C51, 'getQrCodeConfigById', 1],
  ['region/GetDistanceLimit', C52, 'getValidationDistanceLimit', 6],
  ['region/GetRegion', C53, 'getRegionById', 1],
  ['user-fcm-token/GetByIdentity', C57, 'getTokenByUserId', 2],
  ['users/GetUsersById', C59, 'getUsersId', 1],
  ['waste-bag-qr-code/GetAllWasteBagQrCode', C64, 'getAllWasteBagQrCodes', 4],
  ['waste-bag-qr-code/GetWasteBagQrCode', C65, 'getWasteBagQrCodeById', 2],
  ['waste-bag/GetWasteBagByWasteStatus', C66, 'GetWasteBagByWasteStatus', 9],
  ['waste-bag/GetWasteBagDetailsInternalTreatment', C67, 'getWasteBagDetailsInternalTreatment', 2],
  ['waste-bag/GetWasteBagHistory', C68, 'getWasteBagHistory', 3],
  ['waste-bag/GetWasteBagLogBook', C69, 'getWasteBagLogBook', 6],
  ['waste-bag/GetWasteBagSummaryByCharacteristics', C70, 'getWasteBagSummaryByCharacteristics', 8],
  ['waste-bag/GetWasteBagSummaryByWasteStatus', C71, 'GetWasteBagSummaryByWasteStatus', 5],
  ['waste-bag/GetWasteGroupDetails', C72, 'getWasteGroupDetails', 3],
  ['waste-bag/GetWasteSourceSummary', C73, 'getWasteSourceSummary', 7],
  ['waste-hierarchy/ExplanationOfWasteClassification', C74, 'explanationOfWasteClassification', 0],
  ['waste-status/GetAllUseCase', C75, 'getAllWasteStatus', 4],
  ['waste-treatment-external-group/GetAllUseCase', C76, 'getAllWasteTreatmentExternalGroup', 10],
  ['waste-treatment-external-group/GetById', C77, 'getWasteTreatmentExternalGroupByIdWithWasteBags', 3],
  ['wastebag-monitoring-dashboard/GetEntityWasteBagSummaryByCharacteristics', C78, 'getEntityWasteBagSummaryByCharacteristics', 14],
  ['wastebag-monitoring-dashboard/GetEntityWasteBagSummaryByCharacteristicsExport', C79, 'getEntityWasteBagSummaryByCharacteristicsExport', 14],
  ['wastebag-monitoring-dashboard/GetEntityWasteBagSummaryByGroup', C80, 'getEntityWasteBagSummaryByGroup', 14],
  ['wastebag-monitoring-dashboard/GetEntityWasteBagSummaryChart', C81, 'getEntityWasteBagSummaryChart', 13],
  ['wastebag-monitoring-dashboard/GetMonthlyWasteBagSummaryChart', C82, 'getMonthlyWasteBagSummaryChart', 10],
  ['wastebag-monitoring-dashboard/GetProvinceWasteBagSummaryChart', C83, 'getProvinceWasteBagSummaryChart', 11],
  ['wastebag-monitoring-dashboard/GetRegencyWasteBagSummaryChart', C84, 'getRegencyWasteBagSummaryChart', 11],
  ['wastebag-monitoring-dashboard/GetWasteCharacteristicsSummaryChart', C85, 'getWasteCharacteristicsSummaryChart', 11],
  ['wastebag-monitoring-dashboard/GetWasteGroupSummaryChart', C86, 'getWasteGroupSummaryChart', 11],
];

import { fake, callsOf, silenceConsole } from '../../helpers/stubs';

silenceConsole();

const sentinel = { sentinel: true };

for (const [name, Cls, method, arity] of table) {
  test(`${name}: forwards ${arity} argument(s) to ${method} and returns its result`, async () => {
    const repo = fake({ [method]: async () => sentinel });
    const args = Array.from({ length: arity }, (_, i) => `arg${i}`);
    const result = await new Cls(repo).execute(...args);
    assert.equal(result, sentinel);
    const calls = callsOf(repo, method);
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].args.slice(0, arity), args);
  });

  test(`${name}: repository failure is surfaced`, async () => {
    const repo = fake({ [method]: async () => { throw new Error('repo-down'); } });
    const args = Array.from({ length: arity }, (_, i) => `arg${i}`);
    await assert.rejects(() => new Cls(repo).execute(...args), (e: Error) => e instanceof Error && e.message.length > 0);
  });
}
