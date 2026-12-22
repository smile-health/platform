import { locales } from './config';

export function Locale(): 'id' | 'en' | 'ar' | 'ru' {
  return 'id';
}

export function isLocale(lang: string): boolean {
  // Check if lang is one of the supported locales
  return locales.includes(lang.toLowerCase() as 'id' | 'en' | 'ar' | 'ru');
}
