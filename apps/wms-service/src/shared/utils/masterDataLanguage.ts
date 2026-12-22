/**
 * Master data WMS hanya punya nama Indonesia (`name`) dan Inggris (`nameEn`).
 * Bahasa lain (ar, ru, ...) memakai nama Inggris, yang lalu diterjemahkan di
 * klien. Tanpa header, perilaku lama (Indonesia) dipertahankan.
 */
export const masterDataLanguage = (acceptLanguage?: string | null): 'en' | 'id' => {
  const value = acceptLanguage?.trim().toLowerCase() || 'id';
  return value.startsWith('id') && !value.includes('en') ? 'id' : 'en';
};
