# Menambah bahasa

Contoh yang ditiru: Rusia (`ru`, PR #103 sampai #106), Cina (`zh`), Jepang (`ja`), Prancis (`fr`), Swahili (`sw`), Spanyol (`es`), dan Hindi (`hi`). Ganti `<x>` dengan kode bahasa dua huruf.
Bahasa baru muncul di pemilih bahasa begitu kodenya ada di `LANGUAGE_CODES`, jadi tambahkan itu bersamaan dengan
kamus yang sudah lengkap, bukan sebelumnya.

1. Glosarium `docs/i18n/<x>-glossary.md`.
2. Kamus: tiap `locales/en.json` di `packages/ui/src` dan `apps/web` mendapat `locales/<x>.json`, ditambah
   `packages/ui/src/locales/<x>/`, `apps/web/wms-module/locales/<x>/` (`index.ts` dan `common.json`),
   `packages/lib/lang/<x>.json`, dan `apps/wms-service/src/translations/<x>/translation.json`.
3. Nama data server: `packages/ui/src/utils/localized-name.<x>.ts`, didaftarkan di `localized-name.ts`.
4. Daftar bahasa:
   - `packages/ui/src/utils/locale.ts`: `LANGUAGE_CODES`. Type-check lalu menunjuk kamus yang belum didaftarkan.
   - `packages/ui/src/constants/language.ts` dan `apps/web/wms-module/constants/language.ts` (nama dan bendera),
     `locales/i18n.ts` di keduanya, `wms-module/utils/translations/config.ts`.
   - `packages/ui/package.json`: `#pages/locales/<x>/*`.
   - `packages/lib/language.ts`: `SUPPORTED_LANGUAGES`; `apps/wms-service/src/interfaces/http/middlewares/i18n.ts`.
   - `scripts/i18n-check.mjs`: `LANGS`; `scripts/i18n-push.mjs`: `WRITABLE`.
5. Nama bulan dan status: `packages/ui/src/utils/dayjs-locale.ts` (bahasa yang menulis tahun dulu masuk
   `YEAR_FIRST_LOCALES`), `MonthWrapper.tsx`, `apps/web/wms-module/utils/mappingWasteStatus.ts`.
6. Cek: `pnpm i18n:check`, `pnpm test:i18n`, type-check, dan test `packages/ui`.
7. Tolgee: tambahkan bahasa di project 39 dan 40, lalu `scripts/i18n-push.mjs --target web|backend --lang <x>`
   (teks backend dari `scripts/i18n-import/backend-<x>.json`).
8. Deploy: kode bahasa ditambahkan ke regex locale WMS di VirtualService (`^/wms/(ar|en|es|fr|hi|id|ja|ru|sw|zh)(/.*)?$`).
