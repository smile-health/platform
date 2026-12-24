import { isLanguageCode, type LanguageCode } from '@repo/ui/utils/locale';

export function Locale(): LanguageCode {
  return 'id';
}

export function isLocale(lang: string): boolean {
  // Check if lang is one of the supported locales
  return isLanguageCode(lang.toLowerCase());
}
