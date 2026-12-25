#!/usr/bin/env node
// Cek kesetaraan kamus bahasa. Gagal (exit 1) kalau:
//   - key `en` tidak ada (atau berlebih) di bahasa lain (lihat LANGS)
//   - terjemahan kosong padahal `en` terisi
//   - placeholder ({{x}}, {x}) atau tag HTML berbeda dari `en`
//   - masih ada teks Indonesia di `en`
//   - kamus nama (packages/ui/src/utils/localized-name.ts) tidak setara
// Teks yang sama persis dengan en hanya dilaporkan (kecuali ar).
//
//   node scripts/i18n-check.mjs [--verbose]
//
// Node 22.18+ (memuat berkas .ts langsung).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { registerHooks } from 'node:module'
import { flatten } from './i18n-pull.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// Bahasa terjemahan yang wajib setara dengan `en`. Bahasa baru cukup ditambah di sini.
export const LANGS = ['ar', 'ru', 'zh', 'ja', 'fr', 'sw', 'es', 'hi']

// Kamus wms-service belum pernah punya `ar`.
export const LOCALE_ROOTS = [
  { dir: 'packages/ui/src', langs: LANGS },
  { dir: 'apps/web', langs: LANGS },
  { dir: 'packages/lib/lang', langs: LANGS },
  { dir: 'apps/wms-service/src/translations', langs: LANGS.filter((l) => l !== 'ar') },
]

// Kata yang hanya muncul dalam teks Indonesia.
const INDONESIAN =
  /\b(ada|anak|anda|apakah|aset|atau|barang|baru|batal|bayi|baduta|belum|berhasil|bulan|cari|dan|dari|dengan|dinkes|entitas|faskes|gagal|gudang|hapus|harian|harus|hirarki|indeks|jenis|jumlah|kebutuhan|kegiatan|kelas|kelompok|kemenkes|kualitas|kuantitas|laporan|limbah|lingkungan|mohon|murid|nama|obat|opname|pasien|pengembalian|penerimaan|pengiriman|periode|pesanan|pilih|produk|relasi|rusak|satuan|semua|silakan|stok|sudah|suhu|tahun|tanggal|tidak|tipe|untuk|usia|vaksin|wanita|yakin|yang)\b/i

const tokens = (text) =>
  (String(text).match(/\{\{[^}]*\}\}|\{[^{}]*\}|<\/?[a-z][^>]*>/gi) ?? [])
    .map((t) => t.replace(/\s+/g, ''))
    .sort()
    .join('|')

const filled = (v) => typeof v === 'string' && v.trim() !== ''

/** Bandingkan satu kamus datar dengan `en`. */
export const compare = (en, other) => {
  const issues = { missing: [], extra: [], empty: [], tokens: [], same: [] }
  for (const [key, value] of Object.entries(en)) {
    if (!(key in other)) issues.missing.push(key)
    else if (!filled(value)) continue
    else if (!filled(other[key])) issues.empty.push(key)
    else {
      if (tokens(value) !== tokens(other[key])) issues.tokens.push(key)
      if (value === other[key] && /[a-z]{2}/i.test(value.replace(/\{+[^}]*\}+/g, '')))
        issues.same.push(key)
    }
  }
  for (const key of Object.keys(other)) if (!(key in en)) issues.extra.push(key)
  return issues
}

export const indonesianKeys = (en) =>
  Object.entries(en)
    .filter(([, v]) => filled(v) && INDONESIAN.test(v.replace(/\{+[^}]*\}+/g, ' ')))
    .map(([k]) => k)

const findEnglish = (root) => {
  const out = []
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name.startsWith('.')) continue
      const full = path.join(dir, e.name)
      if (e.isDirectory()) walk(full)
      else if (/\/(locales|lang)\/en\.json$|\/(locales|translations)\/en\/[^/]+\.json$/.test(full))
        out.push(full)
    }
  }
  walk(path.join(repoRoot, root))
  return out.sort()
}

const readFlat = (file) => flatten(JSON.parse(fs.readFileSync(file, 'utf8')))
const localeFile = (file, lang) =>
  file.replace(/\/en(\.json|\/[^/]+\.json)$/, `/${lang}$1`)

const loadNameDictionaries = async () => {
  registerHooks({
    resolve: (specifier, context, next) =>
      specifier.startsWith('./localized-name.')
        ? next(`${specifier}.ts`, context)
        : next(specifier, context),
  })
  const file = path.join(repoRoot, 'packages/ui/src/utils/localized-name.ts')
  const m = await import(pathToFileURL(file).href)
  const all = {
    program: m.PROGRAM_NAMES,
    role: m.ROLE_NAMES,
    label: m.STATIC_LABELS,
    aktivitas: m.ACTIVITY_NAMES,
    master: m.MASTER_NAMES,
  }
  return Object.fromEntries(
    Object.entries(all).map(([name, byLang]) => [
      name,
      Object.fromEntries(Object.entries(byLang).map(([l, d]) => [l, flatten(d)])),
    ])
  )
}

export const run = async ({ verbose = false, log = console.log } = {}) => {
  let errors = 0
  const fail = (where, what, keys) => {
    if (!keys.length) return
    errors += keys.length
    log(`GAGAL ${where}: ${what} (${keys.length}): ${keys.slice(0, 10).join(', ')}`)
  }
  const total = Object.fromEntries(['en', ...LANGS].map((l) => [l, 0]))
  const same = []

  for (const { dir, langs } of LOCALE_ROOTS)
    for (const file of findEnglish(dir)) {
      const rel = path.relative(repoRoot, file)
      const en = readFlat(file)
      total.en += Object.values(en).filter(filled).length
      fail(rel, 'teks Indonesia di en', indonesianKeys(en))
      for (const lang of langs) {
        const target = localeFile(file, lang)
        if (!fs.existsSync(target)) {
          fail(rel, `berkas ${lang} tidak ada`, Object.keys(en))
          continue
        }
        const other = readFlat(target)
        const r = compare(en, other)
        total[lang] += Object.keys(en).filter((k) => filled(en[k]) && filled(other[k])).length
        const name = path.relative(repoRoot, target)
        fail(name, 'key tidak ada', r.missing)
        fail(name, 'key tidak ada di en', r.extra)
        fail(name, 'kosong', r.empty)
        fail(name, 'placeholder/tag berbeda', r.tokens)
        if (lang !== 'ar') same.push(...r.same.map((k) => `${name}: ${k} = ${other[k]}`))
      }
    }

  for (const [name, d] of Object.entries(await loadNameDictionaries())) {
    // Label statis di kode sudah Inggris, jadi `en` tidak perlu memuat semuanya.
    if (name !== 'label')
      fail(`kamus ${name}`, 'ada di ar, tidak di en', Object.keys(d.ar).filter((k) => !filled(d.en[k])))
    for (const lang of LANGS.filter((l) => l !== 'ar'))
      for (const source of ['ar', 'en'])
        fail(
          `kamus ${name}`,
          `ada di ${source}, tidak di ${lang}`,
          Object.keys(d[source]).filter((k) => !filled(d[lang]?.[k]))
        )
    fail(`kamus ${name}`, 'teks Indonesia di en', indonesianKeys(d.en))
    log(`kamus ${name}: ${['en', ...LANGS].map((l) => `${l} ${Object.keys(d[l] ?? {}).length}`).join(', ')}`)
  }

  log(`terisi: ${Object.entries(total).map(([l, n]) => `${l} ${n}`).join(', ')} (ar tidak ada di wms-service)`)
  log(`sama dengan en: ${same.length}${verbose ? '' : ' (rincian: --verbose)'}`)
  if (verbose) same.forEach((s) => log(`  ${s}`))
  log(errors ? `${errors} masalah` : 'Setara')
  return { errors, total, same }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { errors } = await run({ verbose: process.argv.includes('--verbose') })
  if (errors) process.exit(1)
}
