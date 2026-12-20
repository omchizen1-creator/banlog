#!/usr/bin/env node
/**
 * BANLOG asset pipeline.
 *   npm run assets                    # fetch everything missing
 *   npm run assets -- --only owl,scroll
 *   npm run assets -- --force         # re-fetch even if output exists
 *   npm run assets -- --pick castle_entrance=<sketchfabUid>
 *
 * Env (all free): SKETCHFAB_API_TOKEN, HF_TOKEN (Codespaces secrets or .env)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fetchPolyHaven } from './sources/polyhaven.mjs'
import { fetchSketchfab } from './sources/sketchfab.mjs'
import { fetchHuggingFace } from './sources/huggingface.mjs'
import { optimizeModel, optimizeTextures } from './optimize.mjs'
import { log, warn } from './lib/http.mjs'

try {
  process.loadEnvFile?.('.env')
} catch {}

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
const PUBLIC = path.join(root, 'public/assets')
const CACHE = path.join(root, '.asset-cache')
const LOCK = path.join(here, 'assets.lock.json')
const CREDITS = path.join(root, 'src/generated/credits.json')
const STATUS = path.join(root, 'src/generated/assets-status.json')

const args = process.argv.slice(2)
const flag = (n) => args.includes(`--${n}`)
const opt = (n) => {
  const i = args.indexOf(`--${n}`)
  return i >= 0 ? args[i + 1] : undefined
}
const only = opt('only')?.split(',')
const picks = Object.fromEntries((args.filter((a, i) => args[i - 1] === '--pick')).map((p) => p.split('=')))

const manifest = JSON.parse(fs.readFileSync(path.join(here, 'manifest.json'), 'utf8'))
const lock = fs.existsSync(LOCK) ? JSON.parse(fs.readFileSync(LOCK, 'utf8')) : {}

const fetchers = { polyhaven: fetchPolyHaven, sketchfab: fetchSketchfab, huggingface: fetchHuggingFace }

const results = []
for (const asset of manifest.assets) {
  if (only && !only.includes(asset.id)) continue
  const outPath = path.join(PUBLIC, asset.out)
  if (!flag('force') && fs.existsSync(outPath) && !picks[asset.id]) {
    log(asset.id, 'exists — skipping (use --force)')
    continue
  }
  const workDir = path.join(CACHE, 'raw', asset.id)
  fs.mkdirSync(workDir, { recursive: true })

  let done = false
  for (const source of asset.sources) {
    try {
      const fetcher = fetchers[source.type]
      if (!fetcher) throw new Error(`unknown source ${source.type}`)
      const got = await fetcher(asset, source, workDir, {
        allowed: manifest.allowedLicenses,
        pick: picks[asset.id],
        cacheDir: path.join(CACHE, 'candidates'),
      })

      if (asset.kind === 'model') {
        const stats = await optimizeModel(got.file, outPath, asset)
        log(asset.id, `✔ ${stats.before.toLocaleString()} → ${stats.after.toLocaleString()} tris, ${stats.kb} KB`)
      } else if (asset.kind === 'texture') {
        await optimizeTextures(got.dir, outPath)
        log(asset.id, `✔ textures → ${asset.out}`)
      } else {
        fs.mkdirSync(path.dirname(outPath), { recursive: true })
        fs.copyFileSync(got.file, outPath)
        log(asset.id, `✔ ${asset.out}`)
      }

      lock[asset.id] = { source: source.type, ref: got.sourceRef, credit: got.credit, fetchedAt: new Date().toISOString() }
      results.push(asset.id)
      done = true
      break
    } catch (e) {
      warn(asset.id, `${source.type} failed: ${e.message}`)
    }
  }
  if (!done) warn(asset.id, '✘ all sources failed — the scene will skip this asset')
}

fs.writeFileSync(LOCK, JSON.stringify(lock, null, 2))
fs.mkdirSync(path.dirname(CREDITS), { recursive: true })
fs.writeFileSync(
  CREDITS,
  JSON.stringify(Object.values(lock).map((l) => l.credit).filter(Boolean), null, 2),
)
const statusMap = Object.fromEntries(
  manifest.assets.map((asset) => [asset.id, fs.existsSync(path.join(PUBLIC, asset.out))]),
)
fs.writeFileSync(STATUS, JSON.stringify(statusMap, null, 2) + '\n')
console.log(`\nDone: ${results.length} asset(s) built. Credits → src/generated/credits.json, Status → src/generated/assets-status.json`)
