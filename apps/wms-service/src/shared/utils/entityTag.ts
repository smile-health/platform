// entities.tag menyimpan label hasil terjemahan SMILE core saat login (lihat
// handleValidateToken.ts), bukan key. Data lama tersimpan bahasa Indonesia,
// data baru bahasa Inggris, jadi satu tag bisa punya beberapa string
// (mis. "Hospital" dan "Rumah Sakit"). Util ini memetakan semua varian itu ke
// satu key supaya list tag bisa diterjemahkan dan filter tetap match.

const enTranslation = require('../../translations/en/translation.json');
const idTranslation = require('../../translations/id/translation.json');

export const INVALID_ENTITY_TAGS = ['entity_tag.label'];

// Varian tersimpan yang bukan label EN/ID di file translation.
const EXTRA_ENTITY_TAG_VARIANTS: Record<string, string[]> = {};

const enLabels: Record<string, string> = enTranslation.entity_tag?.label ?? {};
const idLabels: Record<string, string> = idTranslation.entity_tag?.label ?? {};

const variantsByKey = new Map<string, string[]>();
const keyByVariant = new Map<string, string>();

for (const key of new Set([...Object.keys(enLabels), ...Object.keys(idLabels)])) {
  const variants = [
    ...new Set(
      [enLabels[key], idLabels[key], ...(EXTRA_ENTITY_TAG_VARIANTS[key] ?? [])].filter(Boolean),
    ),
  ];
  variantsByKey.set(key, variants);
  for (const value of [key, ...variants]) {
    const normalized = value.trim().toLowerCase();
    if (!keyByVariant.has(normalized)) keyByVariant.set(normalized, key);
  }
}

export function isValidEntityTag(value?: string | null): value is string {
  return !!value && value.trim() !== '' && !INVALID_ENTITY_TAGS.includes(value.trim());
}

export function resolveEntityTagKey(value: string): string | null {
  return keyByVariant.get(value.trim().toLowerCase()) ?? null;
}

// "Polri,Rumah Sakit" -> ["Police", "Polri", "Hospital", "Rumah Sakit"].
// Nilai yang tidak dikenal tetap diteruskan apa adanya.
export function expandEntityTags(csv: string): string[] {
  const result = new Set<string>();
  for (const raw of csv.split(',')) {
    const value = raw.trim();
    if (!value) continue;
    result.add(value);
    const key = resolveEntityTagKey(value);
    if (key) variantsByKey.get(key)?.forEach((variant) => result.add(variant));
  }
  return [...result];
}

// Isi untuk `et.tag IN (...)`, dengan sanitasi kutip yang sama seperti sebelumnya.
export function buildEntityTagInList(csv: string): string {
  return expandEntityTags(csv)
    .map((v) => `'${v.replace(/['"`]/g, '').trim()}'`)
    .join(', ');
}

// Ubah hasil `groupBy=tag` jadi satu baris per tag dengan label sesuai bahasa request.
export function localizeEntityTagRows<T extends { tag?: string | null }>(
  rows: T[],
  t: (key: string) => string,
): T[] {
  const byLabel = new Map<string, T>();
  for (const row of rows) {
    if (!isValidEntityTag(row.tag)) continue;
    const key = resolveEntityTagKey(row.tag);
    const label = key ? t(`entity_tag.label.${key}`) : row.tag.trim();
    if (!byLabel.has(label)) byLabel.set(label, { ...row, tag: label });
  }
  return [...byLabel.values()].sort((a, b) => (a.tag as string).localeCompare(b.tag as string));
}
