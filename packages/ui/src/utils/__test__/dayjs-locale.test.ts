import dayjs from 'dayjs'
import { registerDayjsLocales } from '../dayjs-locale'

registerDayjsLocales()

describe('dayjs Arabic locale', () => {
  it('uses Arabic month names with Latin digits', () => {
    expect(dayjs('2026-11-05').locale('ar').format('MMMM YYYY')).toBe(
      'نوفمبر 2026'
    )
    expect(dayjs('2026-01-15').locale('ar').format('DD MMMM')).toBe(
      '15 يناير'
    )
  })

  it('does not change English formatting', () => {
    expect(dayjs('2026-11-05').locale('en').format('MMMM YYYY')).toBe(
      'November 2026'
    )
  })
})

describe('dayjs Hindi locale', () => {
  it('uses Hindi month names with Latin digits', () => {
    const date = dayjs('2026-11-05 09:30').locale('hi')
    expect(date.format('DD MMMM YYYY HH:mm')).toBe('05 नवंबर 2026 09:30')
    expect(date.format('DD MMM YYYY')).toBe('05 नव. 2026')
    expect(date.format('YYYY-MM-DD')).toBe('2026-11-05')
  })
})

describe('dayjs year-first locales', () => {
  it('writes Chinese dates year first', () => {
    const date = dayjs('2026-11-05 09:30').locale('zh')
    expect(date.format('DD MMM YYYY HH:mm')).toBe('2026年11月5日 09:30')
    expect(date.format('DD MMMM YYYY')).toBe('2026年11月5日')
    expect(date.format('MMMM YYYY')).toBe('2026年11月')
    expect(date.format('DD MMMM')).toBe('11月5日')
    expect(date.format('YYYY-MM-DD')).toBe('2026-11-05')
    expect(date.format('MMMM')).toBe('十一月')
  })

  it('writes Japanese dates year first', () => {
    const date = dayjs('2026-11-05 09:30').locale('ja')
    expect(date.format('DD MMM YYYY HH:mm')).toBe('2026年11月5日 09:30')
    expect(date.format('MMMM YYYY')).toBe('2026年11月')
    expect(date.format('DD MMMM')).toBe('11月5日')
    expect(date.format('MMMM')).toBe('11月')
    expect(date.format('YYYY-MM-DD')).toBe('2026-11-05')
  })

  it('writes year first for slash and year-leading patterns', () => {
    const date = dayjs('2026-11-05 09:30').locale('ja')
    expect(date.format('DD/MMM/YYYY HH:mm')).toBe('2026年11月5日 09:30')
    expect(date.format('YYYY MMM DD HH:mm')).toBe('2026年11月5日 09:30')
  })

  it('leaves other languages day first', () => {
    const date = dayjs('2026-11-05')
    expect(date.locale('ru').format('DD MMMM YYYY')).toBe('05 ноября 2026')
    expect(date.locale('fr').format('DD MMMM YYYY')).toBe('05 novembre 2026')
    expect(date.locale('sw').format('DD MMMM YYYY')).toBe('05 Novemba 2026')
    expect(date.locale('es').format('DD MMMM YYYY')).toBe('05 noviembre 2026')
    expect(date.locale('en').format('DD MMM YYYY')).toBe('05 Nov 2026')
  })
})
