#!/usr/bin/env node
// Dorong terjemahan dari repo ke Tolgee. Tanpa --apply hanya menampilkan rencana.
//
//   TOLGEE_URL=https://translation.badr.co.id TOLGEE_PROJECT_ID=... TOLGEE_API_KEY=... \
//   node scripts/i18n-push.mjs --target web|backend --lang ru|zh|ja|fr|sw|es|hi|en --backup <dir> [--apply]
//
//   web      isi dari berkas locale repo (namespace sama dengan i18n-pull.mjs)
//   backend  ru, zh, ja, fr, sw, es, hi: i18n-import/backend-<lang>.json (semua key project backend)
//            en: i18n-import/backend-en-fixes.json (hanya perbaikan terpilih; teks en
//            backend di Tolgee lebih baru daripada packages/lib/lang/en.json)
//
// Pengaman: ar dan id tidak pernah ditulis; ekspor cadangan dibuat sebelum menulis;
// setelah menulis, ar/id dibandingkan dengan cadangan. Bahasa harus sudah ada di
// project (menambah bahasa butuh hak admin). Kunci API dibaca dari env saja.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { findEnFiles, flatten, namespaceFor } from './i18n-pull.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const WRITABLE = ['ru', 'zh', 'ja', 'fr', 'sw', 'es', 'hi', 'en']
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(repoRoot, file), 'utf8'))
const idOf = (ns, key) => `${ns ?? ''}\u0001${key}`

/** Entri yang perlu ditulis: key ada di Tolgee dan teksnya berbeda. */
export const plan = (wanted, current, lang) => {
  const changes = []
  const unknown = []
  for (const [id, text] of wanted) {
    if (typeof text !== 'string' || !text.trim()) continue
    const key = current.get(id)
    if (!key) unknown.push(id)
    else if (key.translations?.[lang]?.text !== text)
      changes.push({ key: key.keyName, namespace: key.keyNamespace, text })
  }
  return { changes, unknown }
}

const wantedTexts = (target, lang) => {
  if (target === 'backend') {
    const file = lang === 'en' ? 'backend-en-fixes' : `backend-${lang}`
    return Object.entries(readJson(`scripts/i18n-import/${file}.json`)).map(([k, v]) => [idOf('', k), v])
  }
  return findEnFiles(repoRoot).flatMap((rel) => {
    const { namespace, target: file } = namespaceFor(rel, lang)
    return Object.entries(flatten(readJson(file))).map(([k, v]) => [idOf(namespace, k), v])
  })
}

const main = async () => {
  const args = process.argv.slice(2)
  const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
  const target = opt('--target')
  const lang = opt('--lang')
  const backupDir = opt('--backup')
  const { TOLGEE_URL, TOLGEE_PROJECT_ID, TOLGEE_API_KEY } = process.env
  if (!['web', 'backend'].includes(target) || !WRITABLE.includes(lang) || !backupDir)
    throw new Error('Pakai: --target web|backend --lang ru|zh|ja|fr|sw|es|en --backup <dir> [--apply]')
  if (!TOLGEE_URL || !TOLGEE_PROJECT_ID || !TOLGEE_API_KEY)
    throw new Error('Set TOLGEE_URL, TOLGEE_PROJECT_ID dan TOLGEE_API_KEY')

  const api = async (pathname, method = 'GET', body) => {
    const res = await fetch(`${TOLGEE_URL.replace(/\/$/, '')}/v2/projects/${TOLGEE_PROJECT_ID}${pathname}`, {
      method,
      headers: {
        'X-API-Key': TOLGEE_API_KEY,
        'Content-Type': 'application/json',
        'User-Agent': 'smile-i18n-sync/1.0',
      },
      body: body && JSON.stringify(body),
    })
    const text = await res.text()
    if (!res.ok) throw new Error(`${method} ${pathname.split('?')[0]}: ${res.status} ${text.slice(0, 200)}`)
    return text ? JSON.parse(text) : null
  }
  const languages = (await api('/languages?size=100'))._embedded.languages.map((l) => l.tag)
  const dump = async () => {
    const keys = []
    let cursor
    do {
      const qs = new URLSearchParams({ size: '1000', sort: 'keyId' })
      languages.forEach((l) => qs.append('languages', l))
      if (cursor) qs.set('cursor', cursor)
      const page = await api(`/translations?${qs}`)
      const batch = page?._embedded?.keys ?? []
      keys.push(...batch)
      cursor = batch.length ? page.nextCursor : undefined
    } while (cursor)
    return new Map(keys.map((k) => [idOf(k.keyNamespace, k.keyName), k]))
  }

  const before = await dump()
  const { changes, unknown } = plan(wantedTexts(target, lang), before, lang)
  console.log(`project ${TOLGEE_PROJECT_ID}: ${before.size} key, ${changes.length} teks ${lang} akan ditulis`)
  if (unknown.length)
    console.log(`${unknown.length} key repo tidak ada di Tolgee, dilewati: ${unknown.slice(0, 5).map((u) => u.replace('\u0001', ' :: ')).join(', ')} ...`)
  if (!languages.includes(lang)) console.log(`Bahasa ${lang} belum ada di project ini.`)
  if (!args.includes('--apply')) return console.log('Rencana saja; tambahkan --apply untuk menulis.')
  if (!languages.includes(lang)) throw new Error(`Tambahkan bahasa ${lang} dulu`)

  fs.mkdirSync(backupDir, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '')
  const backup = path.join(backupDir, `tolgee-${TOLGEE_PROJECT_ID}-${stamp}.json`)
  fs.writeFileSync(backup, JSON.stringify([...before.values()]))
  console.log(`cadangan: ${backup}`)

  // Tolgee membatasi laju dengan memutus koneksi (HTTP 444): jeda kecil per key,
  // lalu coba lagi dengan jeda yang makin panjang. Menulis ulang teks yang sama aman.
  const delay = Number(opt('--delay') ?? 60)
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  const put = async (c, attempt = 0) => {
    try {
      await api('/translations', 'PUT', {
        key: c.key,
        ...(c.namespace ? { namespace: c.namespace } : {}),
        translations: { [lang]: c.text },
      })
    } catch (err) {
      if (attempt >= 5) throw err
      await sleep(5000 * (attempt + 1))
      await put(c, attempt + 1)
    }
  }
  for (const [i, c] of changes.entries()) {
    await put(c)
    if ((i + 1) % 500 === 0) console.log(`${i + 1}/${changes.length}`)
    await sleep(delay)
  }

  const after = await dump()
  const left = plan(wantedTexts(target, lang), after, lang).changes.length
  let touched = 0
  for (const [id, k] of after)
    for (const l of languages)
      if (l !== lang && k.translations?.[l]?.text !== before.get(id)?.translations?.[l]?.text) touched++
  const filled = (l) => [...after.values()].filter((k) => k.translations?.[l]?.text).length
  console.log(`selesai: sisa selisih ${left}, bahasa lain berubah ${touched}`)
  console.log(languages.map((l) => `${l} ${filled(l)}/${after.size}`).join(', '))
  if (left || touched) process.exitCode = 1
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main().catch((err) => {
    console.error(err.message)
    process.exit(1)
  })
