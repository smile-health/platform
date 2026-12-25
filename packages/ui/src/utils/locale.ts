/**
 * Bahasa yang tampil di pemilih bahasa. Tambahkan kode di sini hanya kalau
 * terjemahannya sudah lengkap (lihat docs/i18n/menambah-bahasa.md); tipe
 * `LanguageCode` membuat kamus yang belum diisi gagal di type-check.
 */
export const LANGUAGE_CODES = ['id', 'en', 'ar', 'ru', 'zh', 'ja', 'fr', 'sw', 'es', 'hi'] as const
export type LanguageCode = (typeof LANGUAGE_CODES)[number]

const baseLanguage = (language?: string | null) =>
  (language ?? '').toLowerCase().split('-')[0] ?? ''

export const isLanguageCode = (language?: string | null): boolean =>
  (LANGUAGE_CODES as readonly string[]).includes(language ?? '')

/** Bahasa selain id dan en: teks dan format tanggal/angka ikut bahasa aktif. */
export const followsActiveLanguage = (language?: string | null) => {
  const base = baseLanguage(language)
  return isLanguageCode(base) && base !== 'id' && base !== 'en'
}

// Locale passed to Intl / react-aria. Arabic keeps Latin digits (decided in
// BA-949): `ar` alone formats numbers and dates with Arabic-Indic digits.
export const toIntlLocale = (language?: string | null) => {
  if (!language) return 'en-US'
  if (baseLanguage(language) === 'ar') return 'ar-u-nu-latn'
  return language
}

// Locale bawaan date picker saat pemanggil tidak mengirim `locale`. Selama ini
// selalu 'en-UK'; bahasa selain id dan en ikut bahasa aktif supaya placeholder segmen
// (يوم/شهر/سنة, дд/мм/гггг, 年/月/日) dan nama bulan tidak tampil dalam bahasa Inggris.
export const defaultPickerLocale = (language?: string | null) =>
  followsActiveLanguage(language) ? language! : 'en-UK'

// Locale angka dan tanggal di dashboard: id-ID, en-US, atau bahasa aktif.
export const dashboardIntlLocale = (language?: string | null) => {
  if (language === 'id') return 'id-ID'
  return followsActiveLanguage(language) ? toIntlLocale(language) : 'en-US'
}
