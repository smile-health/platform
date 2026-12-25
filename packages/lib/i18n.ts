/* eslint-disable @typescript-eslint/no-explicit-any */
import { existsSync, readFileSync } from "fs";
import i18n from "i18next";
import Backend from "i18next-fs-backend";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { SUPPORTED_LANGUAGES } from "./language.js";
import { logger } from "./logger.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const TIMEOUT = Number(process.env.TOLGEE_TIMEOUT ?? 5) * 1000;

const MAX_ATTEMPTS = 5;
const RETRY_DELAY = Number(process.env.TOLGEE_RETRY_DELAY_MS ?? 1000);

// Tolgee membatasi laju dengan memutus koneksi (HTTP 444), misalnya saat beberapa service
// menyala bersamaan. Tanpa coba ulang, service jalan tanpa kamus dan mengirim kunci mentah.
const fetchTolgee = async (path: string): Promise<any> => {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(
        `${process.env.TOLGEE_URL}/v2/projects/${process.env.TOLGEE_PROJECT_ID}/${path}`,
        {
          headers: { "x-api-key": process.env.TOLGEE_API_KEY ?? "" },
          signal: AbortSignal.timeout(TIMEOUT),
        }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = await response.json();
      if (!body) throw new Error("empty response");
      return body;
    } catch (error) {
      if (attempt >= MAX_ATTEMPTS) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, RETRY_DELAY * 2 ** (attempt - 1))
      );
    }
  }
};

const getLanguages = async (): Promise<string[]> => {
  const body = await fetchTolgee("languages");
  return body._embedded.languages.map((item: { tag: string }) => item.tag);
};

const getTranslations = async (lang: string) =>
  (await fetchTolgee(`translations/${lang}`))[lang];

const readLocalTranslations = (lang: string) => {
  const path = join(__dirname, `./lang/${lang}.json`);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf-8")) : {};
};

/** Dipakai kalau Tolgee tidak bisa dihubungi: berkas lang/ lebih sedikit isinya, tapi bukan kosong. */
const loadLocalResources = () =>
  Object.fromEntries(
    SUPPORTED_LANGUAGES.map((lang) => [
      lang,
      { translation: readLocalTranslations(lang) },
    ])
  );

export const loadResources = async (): Promise<
  Record<string, any> | undefined
> => {
  try {
    const resources: Record<string, any> = {};
    // Satu per satu, supaya tidak memicu pembatas laju Tolgee.
    for (const lang of await getLanguages()) {
      resources[lang] = { translation: await getTranslations(lang) };
    }
    logger.info("Tolgee loaded successfully");
    return resources;
  } catch (error) {
    logger.error(
      `Failed loading Tolgee at ${process.env.TOLGEE_URL} : ${error}`
    );
    return;
  }
};
export async function reloadTranslations() {
  const resources = await loadResources();
  if (!resources) return;
  for (const lng of Object.keys(resources)) {
    i18n.addResourceBundle(
      lng,
      "translation",
      resources[lng].translation,
      true,
      true
    );
  }
  console.log("Tolgee reloaded successfully");
}

i18n.use(Backend).init({
  // debug: true,
  initAsync: false,
  lng: "en",
  fallbackLng: "en",
  resources: (await loadResources()) ?? loadLocalResources(),
  backend: {
    loadPath: join(__dirname, "./lang/{lng}.json"),
  },
  interpolation: {
    escapeValue: false,
    prefix: "{",
    suffix: "}",
  },
});

export default i18n;
