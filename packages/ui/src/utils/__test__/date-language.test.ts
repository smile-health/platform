import { parseDateTime } from '../date'
import { registerDayjsLocales } from '../dayjs-locale'

let mockLanguage: string | undefined

jest.mock('react-i18next', () => ({
  getI18n: () => (mockLanguage ? { language: mockLanguage } : undefined),
}))

beforeAll(() => registerDayjsLocales())

describe('parseDateTime without an explicit language', () => {
  const format = (language?: string) => {
    mockLanguage = language
    return parseDateTime('2026-12-24T18:10:00', 'DD MMM YYYY HH:mm')
  }

  it('follows the active language', () => {
    expect(format('ja')).toBe('2026年12月24日 18:10')
    expect(format('zh')).toBe('2026年12月24日 18:10')
    expect(format('ar')).toBe('24 ديسمبر 2026 18:10')
    expect(format('ru')).toBe('24 дек. 2026 18:10')
    expect(format('es')).toBe('24 dic 2026 18:10')
    expect(format('fr')).toBe('24 déc. 2026 18:10')
  })

  it('keeps English month names for id, en and when i18n is not ready', () => {
    expect(format('id')).toBe('24 Dec 2026 18:10')
    expect(format('en')).toBe('24 Dec 2026 18:10')
    expect(format()).toBe('24 Dec 2026 18:10')
  })

  it('still respects an explicit language', () => {
    mockLanguage = 'ja'
    expect(parseDateTime('2026-12-24', 'DD MMM YYYY', 'en')).toBe('24 Dec 2026')
  })

  it('keeps value formats unchanged', () => {
    mockLanguage = 'ar'
    expect(parseDateTime('2026-12-24', 'YYYY-MM-DD')).toBe('2026-12-24')
  })
})
