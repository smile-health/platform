import { getLocalizedActivityName } from '#utils/localized-name'
import {
  getProgramStorage,
  getRoutineActivityStorage,
} from '#utils/storage/program'
import i18next, { TFunction } from 'i18next'

export const DEFAULT_DOWNLOAD_EXTENSIONS = ['png', 'jpg', 'pdf']

export enum EntityTag {
  Diskes_Province = 5,
  Dinkes_City = 7,
  Puskesmas = 9,
  Hospital = 11,
}

export const defaultEntityTags = (t: TFunction<'dashboard'>) => [
  {
    value: EntityTag.Diskes_Province,
    label: t('data.entity_tag.province'),
  },
  {
    value: EntityTag.Dinkes_City,
    label: t('data.entity_tag.regency'),
  },
  {
    value: EntityTag.Puskesmas,
    label: t('data.entity_tag.primary_health_care'),
  },
  {
    value: EntityTag.Hospital,
    label: t('data.entity_tag.hospital'),
  },
]

export const yearList = (year?: number) => {
  const currentYear = year ?? new Date().getFullYear()

  return Array.from({ length: currentYear - 2019 }, (_, i) => {
    const year = currentYear - i
    return {
      label: year.toString(),
      value: year,
    }
  })
}

/**
 * Default filter activity "Rutin" untuk program imunisasi. Id-nya diambil dari
 * hasil lookup `code=rutin` per program (lihat AuthProvider), bukan konstanta:
 * id 26 hanya benar di data seed, di SMILE Health dev "Rutin" ber-id 9026,
 * sehingga filter lama mengirim activity_ids=26 dan semua datamart kosong.
 * Kalau belum ketemu, kembalikan array kosong (tanpa filter activity).
 * Labelnya lewat kamus nama aktivitas supaya sama dengan isi tabel dan opsi lain.
 */
export const getDefaultImmunizationActivities = (
  t: TFunction<'dashboard'>
): Array<{ label: string; value: number }> => {
  const program = getProgramStorage()
  const routine = getRoutineActivityStorage(program?.id)
  if (!routine) return []

  return [
    {
      label: getLocalizedActivityName(
        routine.name || t('data.activity.routine'),
        i18next.language
      ),
      value: routine.id,
    },
  ]
}
