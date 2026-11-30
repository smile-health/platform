import { UserTokenServiceImpl } from '../../infrastructure/cache/repositories/UserCache';
import { CheckToken } from '../../application/use-cases/CheckToken';
import { UserInfo } from '../types/userInfo';
import PartnershipModel from '../../infrastructure/database/models/PartnershipModel';
import { Op, QueryTypes } from 'sequelize';
import UserFcmTokenModel from '../../infrastructure/database/models/UserFcmTokenModel';
import UsersModel from '../../infrastructure/database/models/UsersModel';
import EntitiesModel from '../../infrastructure/database/models/EntitiesModel';
import { sequelize } from '../../infrastructure/database/db.connection';
import { resolveCoreEndpoints } from './coreApi';

function parseJson(value: any): object | undefined {
  if (!value) return undefined;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

// core's entities.lat/lng are unvalidated varchar(255), but WMS stores them as
// DECIMAL(10,6) — reject anything that doesn't fit a real coordinate instead of
// letting MySQL throw "Out of range value" on insert.
function toSafeCoordinate(value: unknown, min: number, max: number): number | undefined {
  if (value === '' || value === null || value === undefined) return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return undefined;
  return parsed;
}

export default async function handleValidateToken(token: string): Promise<UserInfo | null> {
  const { profileUrl: URL, entityUrl } = resolveCoreEndpoints();
  const repo = new UserTokenServiceImpl();
  const useCaseToken = new CheckToken(repo);

  try {
    const response = await fetch(URL, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'accept-language': 'en',
        'device-type': 'web',
      },
    });

    if (!response.ok) {
      console.error(`Token validation failed: profile endpoint responded ${response.status}`);
      return null;
    }

    const jsonData = await response.json();
    const dataInput = jsonData as UserInfo;

    const dataEntity = dataInput.entity;
    const entityData = await EntitiesModel.findOne({
      where: { id: dataInput.entity_id },
      attributes: ['id', 'is_active'],
    });

    if (!entityData) {
      const detailEntities = await fetch(
        entityUrl(dataEntity.id),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'accept-language': 'en',
            'device-type': 'web',
          },
        },
      );

      const resultEntities = await detailEntities.json();

      await EntitiesModel.create({
        id: dataEntity.id,
        name: dataEntity.name,
        type: dataEntity.type,
        address: dataEntity.address,
        code: resultEntities.code,
        id_satu_sehat: resultEntities?.id_satu_sehat,
        tag: dataEntity.tag,
        latitude: toSafeCoordinate(resultEntities.lat, -90, 90),
        longitude: toSafeCoordinate(resultEntities.lng, -180, 180),
        province_id: dataEntity.province_id,
        regency_id: dataEntity.regency_id,
        sub_district_id: dataEntity.sub_district_id,
        village_id: dataEntity.village_id,
        integration_type: dataEntity.integration_type,
        integration_client_id: dataEntity.integration_client_id,
        location: dataEntity.location,
        entity_type_id: dataEntity.entity_type.id,
        entity_type_name: dataEntity.entity_type.name,
        entity_type_integration_type: dataEntity.entity_type.integration_type,
        entity_type_external_properties: dataEntity.entity_type.external_properties,
        province_name: resultEntities.locations[0]?.name ?? 'PROV. DKI JAKARTA',
        regency_name: resultEntities.locations[1]?.name ?? 'KOTA JAKARTA PUSAT',
        district_name: resultEntities.locations[2]?.name,
      });
    } else {
      const detailEntities = await fetch(
        entityUrl(dataEntity.id),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'accept-language': 'en',
            'device-type': 'web',
          },
        },
      );

      const resultEntities = await detailEntities.json();

      await EntitiesModel.update(
        {
          tag: dataEntity.tag,
          entity_type_id: dataEntity.entity_type.id,
          entity_type_name: dataEntity.entity_type.name,
          code: resultEntities.code,
          province_id: resultEntities.province_id,
          regency_id: resultEntities.regency_id,
          id_satu_sehat: resultEntities?.id_satu_sehat,
          province_name: resultEntities.locations[0]?.name ?? 'PROV. DKI JAKARTA',
          regency_name: resultEntities.locations[1]?.name ?? 'KOTA JAKARTA PUSAT',
          district_name: resultEntities.locations[2]?.name,
        },
        {
          where: {
            id: dataEntity.id,
          },
        },
      );
    }

    // Upsert the user AFTER the entity: users.entity_id has a foreign key to
    // entities (migration 20260703000012), so a first login from a new entity
    // would otherwise fail on insert.
    const userData = await UsersModel.findOne({
      where: { id: dataInput.id },
      attributes: ['username', 'is_active', 'user_uuid'],
    });

    if (!userData) {
      await UsersModel.create({
        id: dataInput.id,
        user_uuid: dataInput.user_uuid,
        entity_id: dataInput.entity_id,
        firstname: dataInput.firstname,
        lastname: dataInput.lastname,
        email: dataInput.email,
        username: dataInput.username,
        mobile_phone: dataInput.mobile_phone,
        gender: dataInput.gender,
        gender_label: dataInput.gender_label,
        date_of_birth: dataInput.date_of_birth,
        role: dataInput.role,
        role_id: dataInput.role_id,
        role_label: dataInput.role_label,
        view_only: dataInput.view_only === 1 ? true : false,
        status: dataInput.status,
        last_device: dataInput.last_device,
        integration_client_id: dataInput.integration_client_id,
        keycloak_uuid: dataInput.keycloak_uuid,
        external_roles: dataInput.external_roles.toString() ?? '',
        external_properties: dataInput.external_properties
          ? { ...dataInput.external_properties }
          : {},
        address: dataInput.address,
        manufacture_id: dataInput.manufacture_id,
        village_id: dataInput.village_id,
        last_login: dataInput.last_login,
        deleted_at: dataInput.deleted_at,
        created_at: dataInput.created_at,
        updated_at: dataInput.updated_at,
        created_by: dataInput.created_by,
        updated_by: dataInput.updated_by,
        deleted_by: dataInput.deleted_by,
      });
    } else {
      await UsersModel.update(
        {
          entity_id: dataInput.entity_id,
          username: dataInput.username,
          firstname: dataInput.firstname,
          lastname: dataInput.lastname,
          view_only: dataInput.view_only === 1 ? true : false,
          external_properties: dataInput.external_properties
            ? { ...dataInput.external_properties }
            : {},
          external_roles: dataInput.external_roles.toString() ?? '',
          role: dataInput.role,
          role_id: dataInput.role_id,
          role_label: dataInput.role_label,
          last_login: dataInput.last_login,
        },
        {
          where: {
            id: dataInput.id,
          },
        },
      );
    }

    const dataPartnership: any = await PartnershipModel.findOne({
      where: {
        providerId: jsonData?.entity_id,
        providerType: {
          [Op.in]: [
            'TRANSPORTER',
            'TRANSPORTER_RECYCLER',
            'TRANSPORTER_SPECIALIZED_TREATMENT_PROVIDER',
            'TRANSPORTER_LANDFILL',
            'TRANSPORTER_TREATMENT_PROVIDER',
            'TRANSPORTER_TREATMENT',
            'TRANSPORTER_GOVERNMENT',
            'SPECIALIZED_TREATMENT_PROVIDER',
            'TRANSPORTER_GOVERNMENT_WASTE_BANK',
          ],
        },
      },
    });

    const sql = `SELECT
        CONCAT_WS(', ',
        GROUP_CONCAT(DISTINCT p.provider_type ORDER BY p.provider_type SEPARATOR ', '),
        case when pt.provider_type IS NOT NULL then "GOVERNMENT_WASTE_BANK" ELSE NULL END
        ) AS provider_types
        FROM partnership p
        LEFT JOIN partnership pt ON pt.provider_id = p.transporter_id AND pt.consumer_id = p.consumer_id
        AND pt.provider_type = "TRANSPORTER_GOVERNMENT_WASTE_BANK" AND pt.partnership_status = 'ACTIVE'
        AND p.partnership_status = 'ACTIVE' AND pt.deleted_at IS NULL
        WHERE p.provider_id = :providerId AND p.deleted_at IS NULL`;

    const replacements = { providerId: dataEntity.id };

    const dataProviderTypes: any = await sequelize.query(sql, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const dataFcmToken = await UserFcmTokenModel.findOne({
      where: {
        userId: jsonData?.id,
        userUuid: jsonData?.user_uuid,
      },
      attributes: ['token'],
    });

    await useCaseToken.executeCache({ token: token, ttl: Number(process.env.EXPIRED_TOKEN) });
    const data: UserInfo = {
      ...jsonData,
      fcm_token: dataFcmToken?.get('token') || dataFcmToken?.token,
      providerType: dataPartnership?.providerType ?? null,
      providerTypes: dataProviderTypes?.[0]?.provider_types,
      user_is_active: userData?.dataValues?.is_active ?? true,
      entity_is_active: entityData?.dataValues?.is_active ?? true,
      user_uuid_wms: userData?.dataValues?.user_uuid ?? dataInput.user_uuid, // because user_uuid from token validation response is not always same with user_uuid from user table
    };

    return data;
  } catch (error) {
    console.error(
      'Token validation failed:',
      error instanceof Error ? error.message : String(error),
    );
    return null;
  }
}
