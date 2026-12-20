import fs from 'node:fs'
import path from 'node:path'
import * as core from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import * as fns from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import draco3d from 'draco3dgltf'
import sharp from 'sharp'

const { NodeIO } = core
const { dedup, prune, weld, simplify, textureCompress, resample, instance, flatten, join, center } = fns
const getBounds = core.getBounds || fns.getBounds

let ioPromise
async function getIO() {
  if (!ioPromise) {
    ioPromise = (async () => {
      await MeshoptDecoder.ready
      await MeshoptEncoder.ready
      await MeshoptSimplifier.ready
      return new NodeIO()
        .registerExtensions(ALL_EXTENSIONS)
        .registerDependencies({
          'meshopt.decoder': MeshoptDecoder,
          'meshopt.encoder': MeshoptEncoder,
          'draco3d.decoder': await draco3d.createDecoderModule(),
        })
    })()
  }
  return ioPromise
}

function countTriangles(doc) {
  let tris = 0
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const idx = prim.getIndices()
      const pos = prim.getAttribute('POSITION')
      tris += idx ? idx.getCount() / 3 : pos ? pos.getCount() / 3 : 0
    }
  }
  return Math.round(tris)
}

/**
 * Optimise any glTF/GLB into a web-ready GLB:
 * dedup → instance → flatten/join → weld → simplify to budget → WebP textures → normalise size/pivot → meshopt.
 */
export async function optimizeModel(input, output, asset) {
  const io = await getIO()
  const doc = await io.read(input)
  const maxTris = asset.budget?.maxTriangles ?? 200000
  const texSize = asset.budget?.textureSize ?? 2048

  const before = countTriangles(doc)
  const ratio = Math.min(1, maxTris / Math.max(before, 1))
  const hasSkin = doc.getRoot().listSkins().length > 0

  await doc.transform(
    dedup(),
    instance({ min: 4 }),
    ...(hasSkin ? [] : [flatten(), join()]),
    weld(),
    ...(ratio < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.002, lockBorder: true })] : []),
    resample(),
    prune(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [texSize, texSize], quality: 88 }),
  )

  // Normalise: pivot + uniform scale to the target height so scene placement is deterministic.
  if (asset.normalize) {
    await doc.transform(center({ pivot: asset.normalize.pivot || 'below' }))
    const scene = doc.getRoot().getDefaultScene() || doc.getRoot().listScenes()[0]
    const b = getBounds(scene)
    const height = b.max[1] - b.min[1]
    if (height > 0 && asset.normalize.height) {
      const s = asset.normalize.height / height
      const wrapper = doc.createNode(`${asset.id}_root`).setScale([s, s, s])
      for (const child of scene.listChildren()) {
        scene.removeChild(child)
        wrapper.addChild(child)
      }
      scene.addChild(wrapper)
    }
  }

  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({
    method: EXTMeshoptCompression.EncoderMethod.QUANTIZE,
  })

  fs.mkdirSync(path.dirname(output), { recursive: true })
  await io.write(output, doc)
  const after = countTriangles(doc)
  const kb = Math.round(fs.statSync(output).size / 1024)
  return { before, after, kb }
}

/** Resize + re-encode PBR maps for the ground material. */
export async function optimizeTextures(srcDir, outDir, size = 2048) {
  fs.mkdirSync(outDir, { recursive: true })
  for (const f of fs.readdirSync(srcDir)) {
    if (!/\.(jpe?g|png)$/i.test(f)) continue
    const name = f.replace(/\.(jpe?g|png)$/i, '.webp')
    await sharp(path.join(srcDir, f)).resize(size, size, { fit: 'inside' }).webp({ quality: 86 }).toFile(path.join(outDir, name))
  }
}
