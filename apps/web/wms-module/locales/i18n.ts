import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './en'
import id from './id'
import ar from './ar'
import ru from './ru'
import zh from './zh'
import ja from './ja'
import fr from './fr'
import sw from './sw'
import es from './es'
import hi from './hi'
import type { LanguageCode } from '@repo/ui/utils/locale'

const resources = {
  en,
  id,
  ar,
  ru,
  zh,
  ja,
  fr,
  sw,
  es,
  hi,
} as const satisfies Record<LanguageCode, unknown>

// apps/web (packages/ui) already calls i18next's default singleton .init() for its own
// pages. Using that same default export here would race with it — whichever init() runs
// last wins and the other set of translations disappears. createInstance() gives the WMS
// pages their own isolated i18next instance instead, wired via <I18nextProvider> in
// WmsProviders.tsx rather than the global context react-i18next sets up by default.
const i18n = i18next.createInstance()

i18n.use(initReactI18next).init({
  resources,
  lng: 'en', // default language
  ns: 'common', // default namespace
  returnEmptyString: true, // i18next 26+ default false: teks kosong tampil sebagai nama key
  interpolation: {
    escapeValue: false, // react already safes from xss
  },
})

export default i18n
