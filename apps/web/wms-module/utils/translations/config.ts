import {
  LANGUAGE_CODES,
  type LanguageCode,
} from '@repo/ui/utils/locale'

// Define valid locales
export const defaultLocale: LanguageCode = 'en' // Explicitly typing defaultLocale

// List of valid languages
export const langs: LanguageCode[] = [...LANGUAGE_CODES]

// List of valid locales
export const locales: LanguageCode[] = [...LANGUAGE_CODES]

// Language names for each locale
export const languageNames: Record<LanguageCode, string> = {
  id: 'Indonesia',
  en: 'English',
  ar: 'العربية',
  ru: 'Русский',
  zh: '简体中文',
  ja: '日本語',
  fr: 'Français',
  sw: 'Kiswahili',
  es: 'Español',
  hi: 'हिन्दी',
}
