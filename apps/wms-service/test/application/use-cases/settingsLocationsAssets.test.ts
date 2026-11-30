import { test } from 'node:test';
import assert from 'node:assert/strict';
import CreateEntityLocationUseCase from '../../../src/application/use-cases/entity-location/CreateEntityLocation';
import DeleteEntityLocationUseCase from '../../../src/application/use-cases/entity-location/DeleteEntityLocation';
import GetAllEntityLocationUseCase from '../../../src/application/use-cases/entity-location/GetAllEntityLocation';
import GetAllEntityLocationByEntityUseCase from '../../../src/application/use-cases/entity-location/GetAllEntityLocationByEntity';
import GetEntityLocationUseCase from '../../../src/application/use-cases/entity-location/GetEntityLocation';
import UpdateEntityLocationUseCase from '../../../src/application/use-cases/entity-location/UpdateEntityLocation';
import ValidateDistanceEntityLocationUseCase from '../../../src/application/use-cases/entity-location/ValidateDistanceEntityLocation';
import CreateEntitySettingUseCase from '../../../src/application/use-cases/entity-settings/CreateEntitySettings';
import DeleteEntitySettingsUseCase from '../../../src/application/use-cases/entity-settings/DeleteEntitySetings';
import GetAllEntitySettingsUseCase from '../../../src/application/use-cases/entity-settings/GetAllEntitySettings';
import GetEntitySettingsUseCase from '../../../src/application/use-cases/entity-settings/GetEntitySettings';
import UpdateEntitySettingsUseCase from '../../../src/application/use-cases/entity-settings/UpdateEntitySettings';
import CreateGlobalSettingsUseCase from '../../../src/application/use-cases/global-settings/CreateGlobalSettings';
import DeleteGlobalSettingsUseCase from '../../../src/application/use-cases/global-settings/DeleteGlobalSettings';
import GetAllGlobalSettingsUseCase from '../../../src/application/use-cases/global-settings/GetAllGlobalSettings';
import GetGlobalSettingsUseCase from '../../../src/application/use-cases/global-settings/GetGlobalSettings';
import UpdateGlobalSettingsUseCase from '../../../src/application/use-cases/global-settings/UpdateGlobalSettings';
import CreateHealthcareUseCase from '../../../src/application/use-cases/healthcare-asset/CreateHealthcareAsset';
import GetActiveHealthcareWasteScaleAssetsUseCase from '../../../src/application/use-cases/healthcare-asset/GetActiveHealthcareWasteScaleAssets';
import GetHealthcareAssetByIdUseCase from '../../../src/application/use-cases/healthcare-asset/GetHealthcareAsset';
import UpdateHealthcareAssetUseCase from '../../../src/application/use-cases/healthcare-asset/UpdateHealthcareAsset';
import CreateHealthcareFacilityModelUseCase from '../../../src/application/use-cases/healthcare-facility-asset/CreateHealthcareFacilityAsset';
import DeleteHFAssetUseCase from '../../../src/application/use-cases/healthcare-facility-asset/DeleteHealthcareFacilityAsset';
import GetHealthcareFacilityAssetModel from '../../../src/application/use-cases/healthcare-facility-asset/GetHealthcareFacilityAsset';
import UpdateHealthcareFacilityUseCase from '../../../src/application/use-cases/healthcare-facility-asset/UpdateHealthcareFacilityAsset';
import UpdateIOTHealthcareFacilityAsset from '../../../src/application/use-cases/healthcare-facility-asset/UpdateIOTHealthcareFacilityAsset';
import CreateHFAssetActivityUseCase from '../../../src/application/use-cases/healthcare-facility-asset-activity/CreateHealthcareFacilityAssetActivity';
import GetHFAssetActivityUseCase from '../../../src/application/use-cases/healthcare-facility-asset-activity/GetHealthcareFacilityAssetActivity';
import { fake, callsOf, rejects, silenceConsole } from '../../helpers/stubs';

silenceConsole();

// ---------- entity location ----------
const loc: any = { entityId: 1, locationName: 'Gudang', latitude: 1, longitude: 2, distanceLimitInMeters: 50, createdBy: 'u', locationType: 'STORAGE' };

test('EntityLocation create: tag required; hospital -> HF repo, others -> TP repo', async () => {
  assert.equal(await new CreateEntityLocationUseCase(fake()).execute(loc), 'ENTITY_TAG_MISSING');
  const hf = fake({ createEntityLocationHF: async () => true });
  const r: any = await new CreateEntityLocationUseCase(hf).execute({ ...loc, entityTag: 'hospital-gov' });
  assert.equal(r.locationName, 'Gudang');
  assert.equal(r.updatedBy, 'u');
  assert.equal(callsOf(hf, 'createEntityLocationTP').length, 0);
  assert.equal(await new CreateEntityLocationUseCase(fake({ createEntityLocationHF: async () => 'LIMIT_REACHED' })).execute({ ...loc, entityTag: 'hospital' }), 'LIMIT_REACHED');
  const tp = fake();
  await new CreateEntityLocationUseCase(tp).execute({ ...loc, entityTag: 'transporter' });
  assert.equal(callsOf(tp, 'createEntityLocationTP').length, 1);
});

test('EntityLocation delete/get/validate/byEntity delegate', async () => {
  await rejects(new DeleteEntityLocationUseCase(fake()).execute(''), 'ID is required');
  const repo = fake({ deleteEntityLocation: async () => true, getEntityLocationById: async () => null, validateDistanceLimit: async () => ({ result: true, distance: 3 }), getAllEntityLocationsPartnership: async () => [1] });
  assert.equal(await new DeleteEntityLocationUseCase(repo).execute('4', 9), true);
  assert.deepEqual(callsOf(repo, 'deleteEntityLocation')[0].args, ['4', 9]);
  assert.equal(await new GetEntityLocationUseCase(repo).execute('4', 'tok'), null);
  assert.deepEqual(callsOf(repo, 'getEntityLocationById')[0].args, [4, 'tok']);
  assert.deepEqual(await new ValidateDistanceEntityLocationUseCase(repo).execute(1, 2, 3), { result: true, distance: 3 });
  assert.deepEqual(await new GetAllEntityLocationByEntityUseCase(repo).execute('1', 2, 3), [1]);
});

test('EntityLocation getAll: super admin defaults to STORAGE; hospital uses by-id; other tags TP; no tag -> null', async () => {
  const repo = fake({ getAllEntityLocationsSuperAdmin: async () => 'SA', getAllEntityLocationsById: async () => 'HF', getAllEntityLocationsTP: async () => 'TP' });
  const uc = new GetAllEntityLocationUseCase(repo);
  assert.equal(await uc.execute(10, 1, 's', '5', undefined, undefined, true), 'SA');
  assert.equal(callsOf(repo, 'getAllEntityLocationsSuperAdmin')[0].args[2], 'STORAGE');
  assert.equal(await uc.execute(10, 1, 's', '5', 'Hospital-X'), 'HF');
  assert.equal(await uc.execute(10, 1, 's', '5', 'transporter'), 'TP');
  assert.equal(await uc.execute(10, 1, 's', '5', undefined), null);
});

test('EntityLocation update: id and existence guards, merges with stored values', async () => {
  assert.equal(await new UpdateEntityLocationUseCase(fake()).execute('t', {} as any), 'ID is required to update an entity setting');
  assert.equal(await new UpdateEntityLocationUseCase(fake({ getEntityLocationById: async () => null })).execute('t', { id: 3 } as any), 'Entity setting with ID 3 not found');
  const repo = fake({ getEntityLocationById: async () => ({ entityId: 1, locationName: 'old', latitude: 5, createdAt: new Date(0) }) });
  const r: any = await new UpdateEntityLocationUseCase(repo).execute('t', { id: 3, locationName: 'new', updatedBy: 'me' } as any);
  assert.equal(r.locationName, 'new');
  assert.equal(r.latitude, 5);
  assert.equal(r.createdAt.getTime(), 0);
  assert.equal(callsOf(repo, 'updateEntityLocation')[0].args[0], r);
});

// ---------- entity settings ----------
test('EntitySettings create: duplicate check is inverted (falsy = duplicate)', async () => {
  const dto: any = { entityId: 1, settingName: 'N', settingValue: 'V', createdBy: 'u' };
  assert.match(String(await new CreateEntitySettingUseCase(fake({ checkDuplication: async () => false })).execute(dto)), /already exists for entity ID 1/);
  const repo = fake({ checkDuplication: async () => true });
  const r: any = await new CreateEntitySettingUseCase(repo).execute(dto);
  assert.equal(r.settingName, 'N');
  assert.deepEqual(callsOf(repo, 'checkDuplication')[0].args, [1, 'N', 'V']);
  assert.equal(callsOf(repo, 'createEntitySettings').length, 1);
});

test('EntitySettings delete/get/getAll/update', async () => {
  await rejects(new DeleteEntitySettingsUseCase(fake()).execute(''), 'ID is required');
  const repo = fake({ deleteEntitySettings: async () => true, getEntitySettingsById: async () => ({ entityId: 1, settingName: 'a', settingValue: 'b', createdAt: new Date(0) }), getAllEntitySettingss: async () => ({ data: [] }) });
  assert.equal(await new DeleteEntitySettingsUseCase(repo).execute('1', 2), true);
  assert.deepEqual((await new GetEntitySettingsUseCase(repo).execute('7')), { entityId: 1, settingName: 'a', settingValue: 'b', createdAt: new Date(0) });
  assert.equal(await new GetEntitySettingsUseCase(fake({ getEntitySettingsById: async () => null })).execute('7'), null);
  assert.deepEqual(await new GetAllEntitySettingsUseCase(repo).execute(5, 1, 's', '3'), { data: [] });
  assert.equal(await new UpdateEntitySettingsUseCase(repo).execute({} as any), 'ID is required to update an entity setting');
  assert.match(String(await new UpdateEntitySettingsUseCase(fake({ getEntitySettingsById: async () => null })).execute({ id: 9 } as any)), /not found/);
  const r: any = await new UpdateEntitySettingsUseCase(repo).execute({ id: 7, settingValue: 'new', updatedBy: 'me' } as any);
  assert.equal(r.settingName, 'a');
  assert.equal(r.settingValue, 'new');
});

// ---------- global settings ----------
test('GlobalSettings CRUD use cases', async () => {
  const repo = fake({ createGlobalSettings: async () => 1, deleteGlobalSettings: async () => true, getGlobalSettingsById: async () => ({ settingName: 'a', settingValue: 'b', createdAt: new Date(0) }), getAllGlobalSettingss: async () => ({ data: [] }) });
  const c: any = await new CreateGlobalSettingsUseCase(repo).execute({ settingName: 'N', settingValue: 'V', createdBy: 'u' } as any);
  assert.equal(c.updatedBy, 'u');
  await rejects(new DeleteGlobalSettingsUseCase(repo).execute(''), 'ID is required');
  assert.equal(await new DeleteGlobalSettingsUseCase(repo).execute('2', 1), true);
  assert.ok(await new GetGlobalSettingsUseCase(repo).execute('2'));
  assert.equal(await new GetGlobalSettingsUseCase(fake({ getGlobalSettingsById: async () => null })).execute('2'), null);
  assert.deepEqual(await new GetAllGlobalSettingsUseCase(repo).execute(1, 1, 'q'), { data: [] });
  assert.equal(await new UpdateGlobalSettingsUseCase(repo).execute({} as any), 'ID is required to update an entity setting');
  assert.match(String(await new UpdateGlobalSettingsUseCase(fake({ getGlobalSettingsById: async () => null })).execute({ id: 1 } as any)), /Global setting with ID 1 not found/);
  const u: any = await new UpdateGlobalSettingsUseCase(repo).execute({ id: 1, settingName: 'Z', updatedBy: 'me' } as any);
  assert.equal(u.settingName, 'Z');
  assert.equal(u.settingValue, 'b');
});

// ---------- healthcare asset ----------
test('HealthcareAsset create/get/getActive/update', async () => {
  const repo = fake({ createHealthcareAsset: async () => 1, getActiveHealthcareWasteScaleAssets: async () => null, getHealthcareAssetById: async () => ({ id: 1 }), findHealthcareAssetByCondition: async () => null, updateHealthcareAsset: async () => 1 });
  const c: any = await new CreateHealthcareUseCase(repo).execute('t', { id: 1, assetTypeName: 'Scale', healthcareFacilityId: 2, assetId: 3, status: 'ACTIVE' } as any);
  assert.equal(c.assetTypeName, 'Scale');
  assert.equal(callsOf(repo, 'createHealthcareAsset')[0].args[0], c);
  assert.equal(await new GetActiveHealthcareWasteScaleAssetsUseCase(repo).execute(1, 't'), null);
  assert.deepEqual(await new GetHealthcareAssetByIdUseCase(repo).execute(1, 't', 2, 'en'), { id: 1 });
  assert.deepEqual(callsOf(repo, 'getHealthcareAssetById')[0].args, [1, 't', 2, 'en']);
  assert.equal(await new GetHealthcareAssetByIdUseCase(fake({ getHealthcareAssetById: async () => null })).execute(1, 't', 2), null);
  await rejects(new UpdateHealthcareAssetUseCase(repo).execute('t', {} as any), 'ID is required');
  assert.equal(await new UpdateHealthcareAssetUseCase(fake({ findHealthcareAssetByCondition: async () => ({ id: 2 }) })).execute('t', { id: 1, assetId: 5 } as any), 'ALREADY_EXIST_IN_ASSET_ID');
  const u: any = await new UpdateHealthcareAssetUseCase(repo).execute('tok', { id: 1, assetId: 5, status: 'X' } as any);
  assert.equal(u.status, 'X');
  assert.equal(callsOf(repo, 'updateHealthcareAsset')[0].args[1], 'tok');
});

// ---------- healthcare facility asset ----------
const hfExisting = { id: 1, assetStatus: 'OK', healthcareFacilityId: 1, modelId: 2, isIotEnable: false, assetId: 3, warrantyStartDate: 'a', yearOfProduction: 2020 };

test('HFAsset create: model must exist', async () => {
  const dto: any = { modelId: 2, assetStatus: 'OK', healthcareFacilityId: 1, createdBy: 'u' };
  assert.match(String(await new CreateHealthcareFacilityModelUseCase(fake(), fake({ getAssetModelById: async () => null })).execute(dto)), /Asset model with ID 2 not found/);
  const hf = fake();
  const r: any = await new CreateHealthcareFacilityModelUseCase(hf, fake({ getAssetModelById: async () => ({}) })).execute(dto);
  assert.equal(r.updatedBy, 'u');
  assert.equal(callsOf(hf, 'createHealthcareFacilityAsset')[0].args[0], r);
});

test('HFAsset delete/get/getAll/getAllByEntity delegate', async () => {
  await rejects(new DeleteHFAssetUseCase(fake()).execute({} as any), 'ID is required');
  const repo = fake({ deleteHealthcareFacilityAsset: async () => undefined, getHealthcareFacilityAssetById: async () => null, getAllHealthcareFacilityAsset: async () => ({ data: [] }), getAllHealthcareFacilityAssetByEntityId: async () => ({ data: [1] }) });
  await new DeleteHFAssetUseCase(repo).execute({ id: 8, deletedBy: 'x' } as any);
  assert.deepEqual(callsOf(repo, 'deleteHealthcareFacilityAsset')[0].args, ['8', 'x']);
  const uc = new GetHealthcareFacilityAssetModel(repo);
  assert.equal(await uc.execute(1), null);
  assert.deepEqual(await uc.executeAll(1, 1, 't', 's', 2, 'SCALE', 3, 1, 'OK'), { data: [] });
  assert.deepEqual(callsOf(repo, 'getAllHealthcareFacilityAsset')[0].args, [1, 1, 't', 's', 2, 'SCALE', 3, 1, 'OK']);
  assert.deepEqual(await uc.executeAllByEntityId(1, 1, null, 's'), { data: [1] });
});

test('HFAsset update: guards then merge', async () => {
  const mk = (hf: any, model: any) => new UpdateHealthcareFacilityUseCase(hf, model);
  await rejects(mk(fake(), fake()).execute({} as any), 'ID is required');
  assert.equal(await mk(fake({ getHealthcareFacilityAssetById: async () => null }), fake()).execute({ id: 1 } as any), null);
  assert.match(String(await mk(fake({ getHealthcareFacilityAssetById: async () => hfExisting }), fake({ getAssetModelById: async () => null })).execute({ id: 1, modelId: 9 } as any)), /Asset model with ID 9 not found/);
  const hf = fake({ getHealthcareFacilityAssetById: async () => hfExisting });
  const r: any = await mk(hf, fake({ getAssetModelById: async () => ({}) })).execute({ id: 1, modelId: 9, isIotEnable: true, updatedBy: 'me' } as any);
  assert.equal(r.modelId, 9);
  assert.equal(r.isIotEnable, true);
  assert.equal(r.assetStatus, 'OK');
  assert.equal(r.yearOfProduction, 2020);
});

test('HFAsset IoT toggle', async () => {
  await rejects(new UpdateIOTHealthcareFacilityAsset(fake()).execute(0, true), 'ID is required');
  assert.equal(await new UpdateIOTHealthcareFacilityAsset(fake({ getHealthcareFacilityAssetById: async () => null })).execute(1, true), null);
  const repo = fake({ getHealthcareFacilityAssetById: async () => hfExisting });
  const r: any = await new UpdateIOTHealthcareFacilityAsset(repo).execute(1, true);
  assert.equal(r.isIotEnable, true);
  assert.equal(callsOf(repo, 'updateHealthcareFacilityAsset').length, 1);
});

test('HFAsset activity: asset must exist; listing delegates', async () => {
  const dto: any = { createdBy: 'u', operatorId: 1, hfAssetId: 5, activityType: 'MAINTENANCE', startDate: 's', endDate: 'e' };
  await rejects(new CreateHFAssetActivityUseCase(fake(), fake({ getHealthcareFacilityAssetById: async () => null })).execute(dto), 'Healthcare Facility Asset not found');
  const repo = fake();
  const r: any = await new CreateHFAssetActivityUseCase(repo, fake({ getHealthcareFacilityAssetById: async () => ({}) })).execute(dto);
  assert.equal(r.activityType, 'MAINTENANCE');
  assert.equal(callsOf(repo, 'createHealthcareFacilityAssetActivity')[0].args[0], r);
  const list = fake({ getAllHealthcareFacilityAssetActivity: async () => ({ data: [] }) });
  assert.deepEqual(await new GetHFAssetActivityUseCase(list).executeAll(10, 1, 'X', 5), { data: [] });
  assert.deepEqual(callsOf(list, 'getAllHealthcareFacilityAssetActivity')[0].args, [10, 1, 'X', 5]);
});
