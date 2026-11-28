import {
  LOCATION_LEVEL,
  locationAncestorId,
} from "@/common/utils/location-path.utils.js"
import { Context } from "hono"

export class CommonRepository {
  constructor() {}

  async findUserWithDetails(c: Context, appUserId: string) {
    return await c.var.trx
      .selectFrom("users")
      .leftJoin("entities", "entities.id", "users.entity_id")
      .leftJoin("manufactures", "manufactures.id", "users.manufacture_id")
      // Lokasi entitas diturunkan dari entities.location_id (locations.path),
      // bukan dari kolom lama entities.province_id/regency_id/sub_district_id/
      // village_id yang tidak lagi diisi saat create/update.
      .leftJoin("locations as loc", "loc.id", "entities.location_id")
      .leftJoin("locations as province", (join) =>
        join.on(
          "province.id",
          "=",
          locationAncestorId("loc", LOCATION_LEVEL.PROVINCE)
        )
      )
      .leftJoin("locations as regency", (join) =>
        join.on(
          "regency.id",
          "=",
          locationAncestorId("loc", LOCATION_LEVEL.REGENCY)
        )
      )
      .leftJoin("locations as sub_district", (join) =>
        join.on(
          "sub_district.id",
          "=",
          locationAncestorId("loc", LOCATION_LEVEL.SUB_DISTRICT)
        )
      )
      .leftJoin("locations as village", (join) =>
        join.on(
          "village.id",
          "=",
          locationAncestorId("loc", LOCATION_LEVEL.VILLAGE)
        )
      )
      .where("users.user_uuid", "=", appUserId)
      .select([
        "users.id",
        "users.username",
        "users.email",
        "users.firstname",
        "users.lastname",
        "users.gender",
        "users.date_of_birth",
        "users.role",
        "users.token_login",
        "users.village_id",
        "users.entity_id",
        "users.timezone_id",
        "users.status",
        "users.view_only",
        "users.change_password",
        "users.last_login",
        "users.updated_at",
        "entities.id as entity_id",
        "entities.name as entity_name",
        "entities.address as entity_address",
        "entities.type as entity_type",
        locationAncestorId("loc", LOCATION_LEVEL.PROVINCE).as(
          "entity_province_id"
        ),
        locationAncestorId("loc", LOCATION_LEVEL.REGENCY).as(
          "entity_regency_id"
        ),
        locationAncestorId("loc", LOCATION_LEVEL.SUB_DISTRICT).as(
          "entity_sub_district_id"
        ),
        locationAncestorId("loc", LOCATION_LEVEL.VILLAGE).as(
          "entity_village_id"
        ),
        "province.id as province_id",
        "province.name as province_name",
        "regency.id as regency_id",
        "regency.name as regency_name",
        "sub_district.id as sub_district_id",
        "sub_district.name as sub_district_name",
        // Alias beda supaya tidak menimpa users.village_id di atas.
        "village.id as village_location_id",
        "village.name as village_name",
        "manufactures.id as manufacture_id",
        "manufactures.name as manufacture_name",
        "manufactures.reference_id as manufacture_reference_id",
        "manufactures.description as manufacture_description",
        "manufactures.contact_name as manufacture_contact_name",
        "manufactures.phone_number as manufacture_phone_number",
        "manufactures.email as manufacture_email",
        "manufactures.address as manufacture_address",
        "manufactures.status as manufacture_status",
        "manufactures.type as manufacture_type",
      ])
      .executeTakeFirst()
  }
}
