// Define valid locales
export const defaultLocale: 'id' | 'en' | 'ar' | 'ru' = 'en' // Explicitly typing defaultLocale

// List of valid languages
export const langs: ('id' | 'en' | 'ar' | 'ru')[] = ['id', 'en', 'ar', 'ru'] 

// List of valid locales
export const locales: ('id' | 'en' | 'ar' | 'ru')[] = ['id', 'en', 'ar', 'ru'] 

// Language names for each locale
export const languageNames: { [key in 'id' | 'en' | 'ar' | 'ru']: string } = {
  id: 'Indonesia',
  en: 'English',
  ar: 'العربية',
  ru: 'Русский',
}
