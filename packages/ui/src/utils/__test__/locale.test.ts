import { dashboardIntlLocale, defaultPickerLocale, isLanguageCode, toIntlLocale } from '../locale'

describe('toIntlLocale', () => {
  it('forces Latin digits for Arabic', () => {
    expect(toIntlLocale('ar')).toBe('ar-u-nu-latn')
    expect(toIntlLocale('ar-SA')).toBe('ar-u-nu-latn')
    expect(new Intl.NumberFormat(toIntlLocale('ar')).format(1234)).toMatch(/1.?234/)
  })

  it('formats Hindi with Latin digits', () => {
    expect(new Intl.NumberFormat(toIntlLocale('hi')).format(1234)).toBe('1,234')
  })

  it('keeps other languages unchanged and defaults to en-US', () => {
    expect(toIntlLocale('id')).toBe('id')
    expect(toIntlLocale('en-UK')).toBe('en-UK')
    expect(toIntlLocale(undefined)).toBe('en-US')
  })
})

describe('defaultPickerLocale', () => {
  it('follows Arabic, keeps the old en-UK default otherwise', () => {
    expect(defaultPickerLocale('ar')).toBe('ar')
    expect(defaultPickerLocale('ru')).toBe('ru')
    expect(defaultPickerLocale('zh-CN')).toBe('zh-CN')
    expect(defaultPickerLocale('ja-JP')).toBe('ja-JP')
    expect(defaultPickerLocale('fr-FR')).toBe('fr-FR')
    expect(defaultPickerLocale('sw-KE')).toBe('sw-KE')
    expect(defaultPickerLocale('es-ES')).toBe('es-ES')
    expect(defaultPickerLocale('hi-IN')).toBe('hi-IN')
    expect(defaultPickerLocale('xx')).toBe('en-UK')
    expect(defaultPickerLocale('ar-SA')).toBe('ar-SA')
    expect(defaultPickerLocale('id')).toBe('en-UK')
    expect(defaultPickerLocale('en')).toBe('en-UK')
    expect(defaultPickerLocale(undefined)).toBe('en-UK')
  })
})

describe('dashboardIntlLocale', () => {
  it('uses the active language only when it is supported', () => {
    expect(dashboardIntlLocale('id')).toBe('id-ID')
    expect(dashboardIntlLocale('en')).toBe('en-US')
    expect(dashboardIntlLocale('ar')).toBe('ar-u-nu-latn')
    expect(dashboardIntlLocale('ru')).toBe('ru')
    expect(dashboardIntlLocale('zh')).toBe('zh')
    expect(dashboardIntlLocale('ja')).toBe('ja')
    expect(dashboardIntlLocale('fr')).toBe('fr')
    expect(dashboardIntlLocale('sw')).toBe('sw')
    expect(dashboardIntlLocale('es')).toBe('es')
    expect(dashboardIntlLocale('hi')).toBe('hi')
    expect(dashboardIntlLocale('xx')).toBe('en-US')
    expect(dashboardIntlLocale(undefined)).toBe('en-US')
  })
})

describe('isLanguageCode', () => {
  it('only accepts languages shown in the language menu', () => {
    expect(['id', 'en', 'ar', 'ru', 'zh', 'ja', 'fr', 'sw', 'es', 'hi'].every(isLanguageCode)).toBe(true)
    expect(isLanguageCode('xx')).toBe(false)
    expect(isLanguageCode(null)).toBe(false)
  })
})
