import i18next from 'i18next'
import { getLocalizedMasterName } from '#utils/localized-name'
import { TManufacturer } from '#types/manufacturer'
import { TFunction } from 'i18next'

import { listManufacturerType } from './manufacturer.service'

export function generateManufacturerDetail(
  t: TFunction<['common', 'manufacturer']>,
  data?: TManufacturer
) {
  return [
    {
      label: t('manufacturer:column.name'),
      value: data?.name ?? '-',
    },
    {
      label: t('type'),
      value: getLocalizedMasterName(data?.manufacture_type?.name, i18next.language) ?? '-',
    },
    {
      label: t('description'),
      value: data?.description ?? '-',
    },
    {
      label: t('contact_name'),
      value: data?.contact_name ?? '-',
    },
    {
      label: t('phone_number'),
      value: data?.phone_number ?? '-',
    },
    {
      label: 'Email',
      value: data?.email ?? '-',
    },
    {
      label: t('address'),
      value: data?.address ?? '-',
    },
  ]
}

export async function getManufacturerOptions() {
  const result = await listManufacturerType()
  return result?.map((item) => ({
    label: item?.name,
    value: item?.id,
  }))
}
