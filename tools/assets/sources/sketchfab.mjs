import fs from 'node:fs'
import path from 'node:path'
import AdmZip from 'adm-zip'
import { getJSON, download, log, warn } from '../lib/http.mjs'

const API = 'https://api.sketchfab.com/v3'

const licenseSlug = (lic) => {
  const s = `${lic?.slug || ''} ${lic?.label || ''}`.toLowerCase()
  if (s.includes('cc0') || s.includes('public domain')) return 'cc0'
  if (s.includes('noncommercial') || s.includes('-nc') || s.includes('non-commercial')) return 'nc'
  if (s.includes('noderivatives') || s.includes('-nd')) return 'nd'
  if (s.includes('sharealike') || s.includes('by-sa')) return 'by-sa'
  if (s.includes('attribution') || s.trim() === 'by') return 'by'
  return 'other'
}

/** Search Sketchfab for downloadable, commercially usable models and rank them. */
export async function searchSketchfab(source, allowed) {
  const seen = new Map()
  for (const q of source.queries) {
    const url = `${API}/search?type=models&downloadable=true&count=24&sort_by=-likeCount&q=${encodeURIComponent(q)}`
    const data = await getJSON(url)
    for (const m of data.results || []) {
      if (seen.has(m.uid)) continue
      const slug = licenseSlug(m.license)
      const faces = m.faceCount || 0
      if (!allowed.includes(slug)) continue
      if (faces < (source.minFaces || 0) || faces > (source.maxFaces || Infinity)) continue
      seen.set(m.uid, {
        uid: m.uid,
        name: m.name,
        author: m.user?.displayName || m.user?.username,
        license: slug,
        faces,
        likes: m.likeCount || 0,
        animated: (m.animationCount || 0) > 0,
        url: m.viewerUrl || `https://sketchfab.com/3d-models/${m.uid}`,
        // simple quality heuristic: popularity, PBR, animation bonus for creatures
        score: (m.likeCount || 0) + (m.animationCount ? 50 : 0) + (m.pbrType ? 20 : 0),
      })
    }
  }
  return [...seen.values()].sort((a, b) => b.score - a.score)
}

export async function fetchSketchfab(asset, source, workDir, { allowed, pick, cacheDir }) {
  const token = process.env.SKETCHFAB_API_TOKEN
  if (!token) throw new Error('SKETCHFAB_API_TOKEN is not set')

  let chosen
  const candidates = await searchSketchfab(source, allowed)
  fs.mkdirSync(cacheDir, { recursive: true })
  fs.writeFileSync(path.join(cacheDir, `${asset.id}.candidates.json`), JSON.stringify(candidates, null, 2))

  const pinned = pick || source.uid
  if (pinned) {
    chosen = candidates.find((c) => c.uid === pinned)
    if (!chosen) {
      const m = await getJSON(`${API}/models/${pinned}`)
      chosen = { uid: pinned, name: m.name, author: m.user?.displayName || m.user?.username, license: licenseSlug(m.license), url: m.viewerUrl }
      if (!allowed.includes(chosen.license)) throw new Error(`Pinned model ${pinned} has disallowed license "${chosen.license}"`)
    }
  } else {
    chosen = candidates[0]
  }
  if (!chosen) throw new Error(`No Sketchfab candidate matched for ${asset.id}`)
  log(asset.id, `Sketchfab → "${chosen.name}" by ${chosen.author} [${chosen.license}] (${chosen.faces ?? '?'} faces). ${candidates.length} candidates saved.`)

  const dl = await getJSON(`${API}/models/${chosen.uid}/download`, { headers: { Authorization: `Token ${token}` } })
  const dir = path.join(workDir, chosen.uid)
  fs.mkdirSync(dir, { recursive: true })

  let file
  if (dl.glb?.url) {
    file = await download(dl.glb.url, path.join(dir, 'model.glb'))
  } else if (dl.gltf?.url) {
    const zipPath = await download(dl.gltf.url, path.join(dir, 'model.zip'))
    new AdmZip(zipPath).extractAllTo(dir, true)
    file = findFile(dir, (f) => f.endsWith('.gltf'))
    if (!file) throw new Error('Archive contained no .gltf')
  } else {
    throw new Error('No glTF/GLB download offered')
  }

  const licenseText = { cc0: 'CC0', by: 'CC BY 4.0', 'by-sa': 'CC BY-SA 4.0' }[chosen.license] || chosen.license
  return {
    file,
    credit: { title: chosen.name, author: chosen.author, license: licenseText, url: chosen.url },
    sourceRef: chosen.uid,
  }
}

function findFile(dir, pred) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      const r = findFile(p, pred)
      if (r) return r
    } else if (pred(entry.name)) return p
  }
  return null
}

export { warn }
