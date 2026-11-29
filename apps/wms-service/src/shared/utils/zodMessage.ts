/**
 * Pesan khusus hanya untuk kegagalan tipe (termasuk nilai tidak ada), meniru
 * perilaku `z.number({ message })` di zod 3. Di zod 4 `message` di konstruktor
 * ikut menimpa pesan check berantai seperti `.positive()` atau `.int()`.
 */
export const typeMessage =
  (message: string) =>
  (issue: { code: string }): string | undefined =>
    issue.code === 'invalid_type' ? message : undefined;

/** Seperti `typeMessage`, tetapi nilai tidak ada (undefined) memakai pesan bawaan zod. */
export const wrongTypeMessage =
  (message: string) =>
  (issue: { code: string; input?: unknown }): string | undefined =>
    issue.code === 'invalid_type' && issue.input !== undefined ? message : undefined;
