import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./en";
import id from "./id";
import ar from "./ar";
import ru from "./ru";
import zh from "./zh";
import ja from "./ja";
import fr from "./fr";
import sw from "./sw";
import es from "./es";
import hi from "./hi";
import { registerDayjsLocales } from "../utils/dayjs-locale";
import type { LanguageCode } from "../utils/locale";

// Dipanggil eksplisit: packages/ui ditandai sideEffects-free, jadi import
// tanpa binding akan dibuang bundler.
registerDayjsLocales();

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
} as const satisfies Record<LanguageCode, unknown>;

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: "en", // default language
    ns: "common", // default namespace
    returnEmptyString: true, // i18next 26+ default false: teks kosong tampil sebagai nama key
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

export default i18n;
