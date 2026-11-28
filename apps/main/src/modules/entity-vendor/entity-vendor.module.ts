import { PaginatedResponse } from "@smile-health/lib/types/paginate.js"
import { Context } from "hono"
import { EntityVendorRepository } from "./entity-vendor.repository.js"
import { GetEntitiesVendorsQueries } from "./entity-vendor.schema.js"
import { USER_ROLE } from "@/common/constants/user.js"
import { IS_RELOCATION } from "@/common/constants/order.js"

export class EntityVendorModule {
  constructor(private readonly entityVendorRepo: EntityVendorRepository) {}

  async list(c: Context, params: GetEntitiesVendorsQueries, id: number) {
    let listEntity: {
      address: string | null
      id: number
      name: string | null
      location: string
      activity: string
    }[] = []
    let total = 0

    if (
      params.is_relocation === IS_RELOCATION.TRUE &&
      params.activity_id &&
      (c.var.roleId === USER_ROLE.OPERATOR ||
        c.var.roleId === USER_ROLE.MANAGER ||
        c.var.roleId === USER_ROLE.ADMIN)
    ) {
      // c.var.userEntity berasal dari selectAll ws_entities yang tidak lagi
      // punya province_id dkk; ambil ulang dengan id lokasi turunan.
      const userEntity = await this.entityVendorRepo.getEntityById(
        c,
        Number(c.var.userEntity?.id),
        c.get("programId")
      )

      const result = await this.entityVendorRepo.getListEntityVendorSameLevel(
        c,
        c.var.userEntity?.id,
        params,
        c.get("programId"),
        c.var.userEntity?.country ?? "ID",
        Number(userEntity?.province_id),
        Number(userEntity?.regency_id),
        Number(userEntity?.sub_district_id)
      )
      listEntity = result.data
      total = result.total
    } else if (
      params.is_relocation === IS_RELOCATION.TRUE &&
      params.activity_id
    ) {
      const entity = await this.entityVendorRepo.getEntityById(
        c,
        id,
        c.get("programId")
      )

      const result = await this.entityVendorRepo.getListEntityVendorSameLevel(
        c,
        id,
        params,
        c.get("programId"),
        entity?.country ?? "ID",
        Number(entity?.province_id),
        Number(entity?.regency_id),
        Number(entity?.sub_district_id)
      )
      listEntity = result.data
      total = result.total
    } else {
      listEntity = await this.entityVendorRepo.getListEntityVendor(
        c,
        id,
        params,
        c.get("programId")
      )
      total = await this.entityVendorRepo.getTotalCountEntityVendor(
        c,
        id,
        params,
        c.get("programId")
      )
    }

    const parsedListEntity = listEntity.map((entity) => {
      return {
        id: `${entity.id}`,
        name: entity.name ?? "-",
        address: entity.address ?? "-",
        location: entity.location ?? "-",
        activity: entity.activity ?? "-",
      }
    })

    return new PaginatedResponse(params, parsedListEntity, total)
  }
}
