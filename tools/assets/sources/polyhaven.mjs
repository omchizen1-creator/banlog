import path from 'node:path'
import { getJSON, download, log } from '../lib/http.mjs'

const API = 'https://api.polyhaven.com'

/** Poly Haven assets are CC0 — no key, no attribution required (credited anyway). */
export async function fetchPolyHaven(asset, source, workDir) {
  const res = source.resolution || '2k'
  const info = await getJSON(`${API}/info/${source.id}`)
  const files = await getJSON(`${API}/files/${source.id}`)
  const credit = {
    title: info.name || source.id,
    author: Object.keys(info.authors || {}).join(', ') || 'Poly Haven',
    license: 'CC0',
    url: `https://polyhaven.com/a/${source.id}`,
  }

  if (asset.kind === 'hdri') {
    const file = files?.hdri?.[res]?.hdr
    if (!file) throw new Error(`No ${res} HDR for ${source.id}`)
    const out = path.join(workDir, `${source.id}_${res}.hdr`)
    log(asset.id, `Poly Haven HDRI ${source.id} (${res})`)
    await download(file.url, out)
    return { file: out, credit, sourceRef: source.id }
  }

  if (asset.kind === 'texture') {
    // Map Poly Haven map names to our conventional file names.
    const wanted = { Diffuse: 'color.jpg', nor_gl: 'normal.jpg', Rough: 'roughness.jpg', AO: 'ao.jpg' }
    const dir = path.join(workDir, source.id)
    let got = 0
    for (const [key, name] of Object.entries(wanted)) {
      const f = files?.[key]?.[res]?.jpg
      if (!f) continue
      await download(f.url, path.join(dir, name))
      got++
    }
    if (!got) throw new Error(`No texture maps for ${source.id}`)
    log(asset.id, `Poly Haven texture ${source.id}: ${got} maps`)
    return { dir, credit, sourceRef: source.id }
  }

  // model: download glTF + every included texture
  const g = files?.gltf?.[res]?.gltf
  if (!g) throw new Error(`No ${res} glTF for ${source.id}`)
  const dir = path.join(workDir, source.id)
  const main = path.join(dir, path.basename(new URL(g.url).pathname))
  await download(g.url, main)
  for (const [rel, inc] of Object.entries(g.include || {})) {
    await download(inc.url, path.join(dir, rel))
  }
  log(asset.id, `Poly Haven model ${source.id} (${res})`)
  return { file: main, credit, sourceRef: source.id }
}
