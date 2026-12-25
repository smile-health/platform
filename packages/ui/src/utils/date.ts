import { CalendarDate, parseDate } from '@internationalized/date'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import { getI18n } from 'react-i18next'

import { followsActiveLanguage } from './locale'

// Bahasa tanggal kalau pemanggil tidak menyebutnya: ikut bahasa aktif, kecuali id dan en
// yang sejak dulu memakai nama bulan Inggris.
const defaultDateLanguage = () => {
  const language = getI18n()?.language
  return language && followsActiveLanguage(language)
    ? language.toLowerCase().split('-')[0]
    : 'en'
}

export const parseDateTime = (
  date?: string,
  format: string = 'DD/MM/YYYY HH:mm',
  lang: string = defaultDateLanguage(),
  isWithoutUTC?: boolean,
) => {
  if (!date) return '-'

  if (dayjs(date).isValid()) {
    if (isWithoutUTC) {
      const offsetInMinutes = new Date().getTimezoneOffset() // returns in minutes
      const offsetInHours = -offsetInMinutes / 60

      date = dayjs(date).add(offsetInHours, 'hour').locale(lang).format(format)
    }

    date = dayjs(date).locale(lang).format(format)
  }

  return date
}

export const isValidDate = (date: any) => dayjs(date).isValid()

export const parseValidDate = (
  value: string | undefined | null = null
): CalendarDate | null => {
  return value && isValidDate(value) ? parseDate(value) : null
}

export const handleDateChange = (onChange: Function) => (date: any) => {
  const newDate = new Date(date?.toString())
  onChange(isValidDate(newDate) ? dayjs(newDate).format('YYYY-MM-DD') : null)
}

export const formatDateWithoutTimezone = (
  iso?: string | null,
  format: string = 'DD/MM/YYYY HH:mm'
) => {
  dayjs.extend(utc)
  if (!iso) return '-'
  const d = dayjs.utc(iso)
  return d.isValid() ? d.format(format) : String(iso)
}
