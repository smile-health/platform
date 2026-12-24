import { useContext } from 'react';
import { LocaleContext } from '../context/localeContext';
import { defaultLocale } from '../translations/config';
import strings from '../translations/strings';
import { isLanguageCode, type LanguageCode } from '@repo/ui/utils/locale';


interface TranslationStrings {
  [key: string]: string;
}

interface Strings {
  id: TranslationStrings;
  en: TranslationStrings;
}

// Ensure strings is of type Strings
const typedStrings: Strings = strings as Strings;

export default function useTranslation() {
  // Destructure and ensure default value for `locale`
  const { locale } = useContext(LocaleContext) || { locale: defaultLocale };

  // Fallback to defaultLocale if `locale` is not a supported language
  const currentLocale: LanguageCode = isLanguageCode(locale)
    ? (locale as LanguageCode)
    : defaultLocale;

  function __(key: string): string {
    // Access the strings for the current locale, with a fallback if the key doesn't exist
    const translation = typedStrings[currentLocale][key];
    if (!translation) {
      console.warn(
        `Translation '${key}' for locale '${currentLocale}' not found.`
      );
    }
    return translation || key;
  }

  function trans(key: string): string {
    return __(key);
  }

  return {
    __,
    trans,
    locale: currentLocale,
  };
}
