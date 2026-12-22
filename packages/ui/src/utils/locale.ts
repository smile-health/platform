// Locale passed to Intl / react-aria. Arabic keeps Latin digits (decided in
// BA-949): `ar` alone formats numbers and dates with Arabic-Indic digits.
export const toIntlLocale = (language?: string | null) => {
  if (!language) return 'en-US'
  const base = language.toLowerCase().split('-')[0]
  if (base === 'ar') return 'ar-u-nu-latn'
  return language
}

// Locale bawaan date picker saat pemanggil tidak mengirim `locale`. Selama ini
// selalu 'en-UK'; untuk Arab dan Rusia ikut bahasa aktif supaya placeholder segmen
// (يوم/شهر/سنة, дд/мм/гггг) dan nama bulan tidak tampil dalam bahasa Inggris.
export const defaultPickerLocale = (language?: string | null) =>
  /^(ar|ru)\b/i.test(language ?? '') ? language! : 'en-UK'
