import dayjs, { type PluginFunc } from 'dayjs'
import arLocale from 'dayjs/locale/ar'
import frLocale from 'dayjs/locale/fr'
import hiLocale from 'dayjs/locale/hi'
import jaLocale from 'dayjs/locale/ja'
import ruLocale from 'dayjs/locale/ru'
import swLocale from 'dayjs/locale/sw'
import esLocale from 'dayjs/locale/es'
import zhLocale from 'dayjs/locale/zh-cn'

// Nama bulan/hari bahasa Arab untuk dayjs. Locale `ar` bawaan dayjs mengubah
// angka ke digit Arab-Hindi lewat preparse/postformat, sedangkan BA-949
// memutuskan digit Latin, jadi dua fungsi itu dibuang sebelum didaftarkan.
// Dipanggil eksplisit dari locales/i18n.ts (lihat catatan sideEffects di sana).
const {
  preparse: _preparse,
  postformat: _postformat,
  ...arLatinDigits
} = arLocale as typeof arLocale & {
  preparse?: unknown
  postformat?: unknown
}

// Locale `hi` memakai digit Latin (tanpa preparse/postformat, lihat tes). Nama bulan
// ditulis dengan anusvara supaya sama dengan Intl (सितंबर, bukan सितम्बर).
const HI_MONTHS =
  'जनवरी_फ़रवरी_मार्च_अप्रैल_मई_जून_जुलाई_अगस्त_सितंबर_अक्टूबर_नवंबर_दिसंबर'.split('_')

// Pola tanggal di aplikasi ditulis berurutan hari-bulan-tahun (`DD MMM YYYY`).
// Bahasa Cina dan Jepang menulis tahun dulu, jadi polanya disusun ulang di satu tempat.
const YEAR_FIRST_LOCALES = new Set(['zh', 'ja'])

export const toYearFirstFormat = (format: string) =>
  format
    .replace(/\bDD?([ /])MMMM?\1YYYY\b/g, 'YYYY年M月D日')
    .replace(/\bYYYY MMMM? DD?\b/g, 'YYYY年M月D日')
    .replace(/\bMMMM? YYYY\b/g, 'YYYY年M月')
    .replace(/\bDD? MMMM?\b/g, 'M月D日')

const yearFirstFormat: PluginFunc = (_option, dayjsClass) => {
  const format = dayjsClass.prototype.format
  dayjsClass.prototype.format = function (template?: string) {
    return format.call(
      this,
      template && YEAR_FIRST_LOCALES.has(this.locale())
        ? toYearFirstFormat(template)
        : template
    )
  }
}

export function registerDayjsLocales() {
  dayjs.extend(yearFirstFormat)
  dayjs.locale({ ...arLatinDigits, name: 'ar' }, undefined, true)
  dayjs.locale(ruLocale, undefined, true)
  dayjs.locale(jaLocale, undefined, true)
  dayjs.locale(frLocale, undefined, true)
  dayjs.locale(swLocale, undefined, true)
  dayjs.locale(esLocale, undefined, true)
  dayjs.locale({ ...hiLocale, months: HI_MONTHS }, undefined, true)
  // Bernama `zh-cn` di dayjs, sedangkan kode bahasa aplikasi `zh`.
  dayjs.locale({ ...zhLocale, name: 'zh' }, undefined, true)
}

