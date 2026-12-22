export type NameDictionary = {
  byKey?: Record<string, string>
  byLabel: Record<string, string>
}

/** Kamus nama satu bahasa. Kunci label = hasil `normalizeLabel`. */
export type LanguageNames = {
  programs: NameDictionary
  roles: NameDictionary
  staticLabels: Record<string, string>
  activities: Record<string, string>
  masters: Record<string, string>
}
