import { afterEach, expect, spyOn, test } from "bun:test";

process.env.TOLGEE_RETRY_DELAY_MS = "1";
process.env.TOLGEE_URL = "http://tolgee.test";
process.env.TOLGEE_PROJECT_ID = "1";

const fetchSpy = spyOn(globalThis, "fetch");
const languages = { _embedded: { languages: [{ tag: "en" }, { tag: "ja" }] } };
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

// Impor pertama dilakukan saat Tolgee mati, seperti service yang menyala ketika dibatasi.
fetchSpy.mockImplementation((async () => reply(null, 503)) as any);
const { default: i18n, loadResources, reloadTranslations } = await import(
  "../i18n.js"
);

afterEach(() => {
  fetchSpy.mockReset();
});

test("memakai berkas lokal kalau Tolgee tidak bisa dihubungi", () => {
  expect(Object.keys(i18n.getResourceBundle("ja", "translation")).length).toBeGreaterThan(10);
});

test("mencoba lagi sesudah ditolak pembatas laju", async () => {
  let calls = 0;
  fetchSpy.mockImplementation((async (url: any) => {
    calls++;
    if (calls <= 2) return calls === 1 ? reply(null) : reply(null, 503);
    if (String(url).endsWith("/languages")) return reply(languages);
    const lang = String(url).split("/").pop()!;
    return reply({ [lang]: { hello: lang } });
  }) as any);
  expect(await loadResources()).toEqual({
    en: { translation: { hello: "en" } },
    ja: { translation: { hello: "ja" } },
  });
});

test("muat ulang yang gagal tidak menghapus kamus", async () => {
  fetchSpy.mockImplementation((async () => reply(null, 503)) as any);
  const before = i18n.getResourceBundle("en", "translation");
  await reloadTranslations();
  expect(i18n.getResourceBundle("en", "translation")).toEqual(before);
});
