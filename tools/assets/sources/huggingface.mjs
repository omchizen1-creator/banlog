import fs from 'node:fs'
import path from 'node:path'
import { download, log, warn } from '../lib/http.mjs'

/**
 * 100% free AI fallback via public Hugging Face Spaces (Gradio API):
 *   1. text → reference image   (FLUX.1-schnell, Apache-2.0)
 *   2. image → textured GLB     (TRELLIS, MIT  →  Stable Fast 3D, Stability Community License)
 *
 * Free ZeroGPU quota applies; a free HF account token (HF_TOKEN) raises it.
 * Hunyuan3D is deliberately excluded: its licence does not cover the EU.
 *
 * Space APIs change over time. On any failure the Space's live API schema is
 * dumped to .asset-cache/hf-api/<space>.json so the call can be re-mapped quickly.
 */

const IMAGE_SPACES = [
  {
    space: 'black-forest-labs/FLUX.1-schnell',
    endpoint: '/infer',
    args: (prompt) => ({ prompt, seed: 0, randomize_seed: true, width: 1024, height: 1024, num_inference_steps: 4 }),
  },
]

const MESH_SPACES = [
  {
    name: 'TRELLIS',
    license: 'MIT (TRELLIS output)',
    space: 'trellis-community/TRELLIS',
    altSpaces: ['JeffreyXiang/TRELLIS'],
    async run(client, handle_file, imagePath) {
      try {
        await client.predict('/start_session', {})
      } catch {}
      const img = handle_file(fs.readFileSync(imagePath))
      let pre = img
      try {
        const r = await client.predict('/preprocess_image', { image: img })
        pre = handle_file(await fetchBuffer(firstUrl(r.data)))
      } catch {}
      await client.predict('/image_to_3d', {
        image: pre,
        multiimages: [],
        seed: 0,
        ss_guidance_strength: 7.5,
        ss_sampling_steps: 12,
        slat_guidance_strength: 3,
        slat_sampling_steps: 12,
        multiimage_algo: 'stochastic',
      })
      const out = await client.predict('/extract_glb', { mesh_simplify: 0.95, texture_size: 1024 })
      return firstUrl(out.data, '.glb')
    },
  },
  {
    name: 'Stable Fast 3D',
    license: 'Stability AI Community License (free < $1M revenue)',
    space: 'stabilityai/stable-fast-3d',
    altSpaces: [],
    async run(client, handle_file, imagePath) {
      const out = await client.predict('/run_button', {
        input_image: handle_file(fs.readFileSync(imagePath)),
        foreground_ratio: 0.85,
        remesh_option: 'Triangle',
        vertex_count: -1,
        texture_size: 1024,
      })
      return firstUrl(out.data, '.glb')
    },
  },
]

export async function fetchHuggingFace(asset, source, workDir) {
  const { Client, handle_file } = await import('@gradio/client')
  const token = process.env.HF_TOKEN || undefined
  if (!token) warn(asset.id, 'HF_TOKEN not set — anonymous ZeroGPU quota is very small')

  // 1) reference image
  const imagePath = path.join(workDir, 'reference.png')
  if (!fs.existsSync(imagePath)) {
    const prompt = `${source.prompt}, single isolated object, centered, full view, plain white background, soft studio lighting, photorealistic`
    let ok = false
    for (const s of IMAGE_SPACES) {
      try {
        log(asset.id, `HF image: ${s.space}`)
        const client = await Client.connect(s.space, { hf_token: token })
        const r = await client.predict(s.endpoint, s.args(prompt))
        await download(firstUrl(r.data), imagePath)
        ok = true
        break
      } catch (e) {
        await dumpApi(Client, s.space, token)
        warn(asset.id, `${s.space} failed: ${e.message}`)
      }
    }
    if (!ok) throw new Error('no free image Space succeeded')
  }

  // 2) image → GLB
  for (const m of MESH_SPACES) {
    for (const space of [m.space, ...m.altSpaces]) {
      try {
        log(asset.id, `HF 3D: ${m.name} (${space}) — this can take a few minutes…`)
        const client = await Client.connect(space, { hf_token: token })
        const url = await m.run(client, handle_file, imagePath)
        const file = await download(url, path.join(workDir, `${asset.id}_${m.name.replace(/\s/g, '')}.glb`))
        return {
          file,
          credit: { title: asset.id, author: `Generated with ${m.name} (Hugging Face Space)`, license: m.license, url: `https://huggingface.co/spaces/${space}` },
          sourceRef: space,
        }
      } catch (e) {
        await dumpApi(Client, space, token)
        warn(asset.id, `${space} failed: ${e.message}`)
      }
    }
  }
  throw new Error('all free image-to-3D Spaces failed (quota or API change — see .asset-cache/hf-api/)')
}

/** Recursively find the first file URL in a Gradio response (optionally by extension). */
function firstUrl(data, ext) {
  const stack = [data]
  while (stack.length) {
    const v = stack.shift()
    if (!v) continue
    if (typeof v === 'string' && /^https?:\/\//.test(v) && (!ext || v.split('?')[0].endsWith(ext))) return v
    if (typeof v === 'object') {
      if (typeof v.url === 'string' && (!ext || (v.path || v.url).split('?')[0].endsWith(ext))) return v.url
      stack.push(...Object.values(v))
    }
  }
  throw new Error(`no ${ext || 'file'} url in Space response`)
}

async function fetchBuffer(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

async function dumpApi(Client, space, token) {
  try {
    const client = await Client.connect(space, { hf_token: token })
    const api = await client.view_api()
    const dir = path.resolve('.asset-cache/hf-api')
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, `${space.replace('/', '__')}.json`), JSON.stringify(api, null, 2))
  } catch {}
}
