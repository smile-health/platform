import { useQuery } from '@tanstack/react-query'
import { getProfileV2 } from '#services/profile'
import { listUserChangeHistory } from '#services/user'
import { parseDateTime } from '#utils/date'
import { getUserStorage } from '#utils/storage/user'
import { getEntityType } from '#utils/user'
import { useTranslation } from 'react-i18next'
import {
  getLocalizedMasterName,
  getLocalizedRoleName,
  getLocalizedStaticLabel,
} from '#utils/localized-name'

export type FetchType = 'all' | 'profile'

export const useAccountManagement = () => {
  const userData = getUserStorage()
  const { t, i18n } = useTranslation(['common', 'account'])

  const fetchAllData = async () => {
    const [user, userHistory] = await Promise.all([
      getProfileV2(),
      listUserChangeHistory(userData?.id ?? ''),
    ])
    return { user, userHistory }
  }

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['profile', userData?.id],
    queryFn: () => fetchAllData(),
    retry: false,
    enabled: !!userData?.id,
    refetchOnWindowFocus: false,
  })

  const profileDetailFields = {
    title: t('account:title.profile_detail'),
    showLatestLoginInfo: true,
    buttons: [
      {
        label: t('account:button.edit_profile'),
        url: `/${i18n?.language}/v5/account/change-profile`,
        id: 'btnEditProfile',
      },
      {
        label: t('account:button.edit_password'),
        url: `/${i18n?.language}/v5/account/change-password`,
        id: 'btnEditPassword',
      },
    ],
    fields: [
      {
        label: t('account:field.username'),
        value: data?.user?.username,
        id: 'labelUsername',
      },
      {
        label: t('account:field.name'),
        value: `${data?.user?.firstname ?? ''} ${data?.user?.lastname ?? ''}`,
        id: 'labelFirstname',
      },
      {
        label: t('account:field.role'),
        value: getLocalizedRoleName(data?.user?.role_label, i18n.language),
        id: 'labelRole',
      },
      {
        label: t('account:field.birth_date'),
        value: parseDateTime(data?.user?.date_of_birth ?? '', 'DD/MM/YYYY'),
        id: 'labelBirthDate',
      },
      {
        label: t('account:field.gender'),
        value:
          data?.user?.gender == 1
            ? t('common:gender.male')
            : t('common:gender.female'),
        id: 'labelGender',
      },
      {
        label: t('account:field.phone_number'),
        value: data?.user?.mobile_phone,
        id: 'labelMobilePhone',
      },
      {
        label: getLocalizedStaticLabel('Email', i18n.language),
        value: data?.user?.email,
        id: 'labelEmail',
      },
      {
        label: t('account:field.address'),
        value: data?.user?.address,
        id: 'labelAddress',
      },
    ],
  }

  const deviceAndLoginInfoFields = {
    title: t('account:title.info_login_device'),
    fields: [
      {
        label: getLocalizedStaticLabel('Status', i18n.language),
        value:
          data?.user?.status || 0
            ? t('common:status.active')
            : t('common:status.inactive'),
        id: 'labelStatus',
      },
      {
        label: t('account:field.last_login'),
        value: parseDateTime(data?.user?.last_login ?? ''),
        id: 'labelLastLogin',
      },
      {
        label: t('account:field.last_device_access'),
        value:
          data?.user?.last_device && data?.user?.last_device === 1
            ? 'Web'
            : 'Mobile',
        id: 'labelLastDeviceAccess',
      },
    ],
  }

  const workspacesDetailFields = {
    title: t('account:title.workspace_entity_info'),
    fields: [
      {
        label: t('account:field.workspace.entity_name'),
        value: data?.user?.entity?.name ?? '-',
        id: 'labelEntityName',
      },
      {
        label: t('account:field.workspace.entity_address'),
        value: data?.user?.entity?.address ?? '-',
        id: 'labelEntityAddress',
      },
      {
        label: t('account:field.workspace.entity_type'),
        value:
          getLocalizedMasterName(
            getEntityType(data?.user?.entity?.type ?? 0),
            i18n.language
          ) || '-',
        id: 'labelEntityType',
      },
      {
        label: getLocalizedStaticLabel('Tag', i18n.language),
        value:
          data?.user?.entity?.is_puskesmas === 1
            ? getLocalizedMasterName('Puskesmas', i18n.language)
            : getLocalizedMasterName('Non Puskesmas', i18n.language),
        id: 'labelTag',
      },
    ],
  }

  return {
    data,
    isLoading,
    error,
    isError,
    profileDetailFields,
    deviceAndLoginInfoFields,
    workspacesDetailFields,
  }
}
