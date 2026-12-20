import fs from 'node:fs'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import { Readable } from 'node:stream'

export const UA = 'BANLOG-asset-pipeline/1.0 (+https://github.com/omchizen1-creator/banlog)'

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** fetch with retries + JSON parsing */
export async function getJSON(url, { headers = {}, method = 'GET', body, retries = 3 } = {}) {
  let lastErr
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, {
        method,
        headers: { 'User-Agent': UA, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
        body: body ? JSON.stringify(body) : undefined,
      })
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status} ${url}`)
      const text = await res.text()
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status} ${url} :: ${text.slice(0, 300)}`)
        err.fatal = true
        throw err
      }
      return text ? JSON.parse(text) : {}
    } catch (e) {
      lastErr = e
      if (e.fatal) throw e
      await sleep(1500 * (i + 1))
    }
  }
  throw lastErr
}

/** stream a remote file to disk */
export async function download(url, dest, { headers = {} } = {}) {
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  const res = await fetch(url, { headers: { 'User-Agent': UA, ...headers }, redirect: 'follow' })
  if (!res.ok || !res.body) throw new Error(`Download failed ${res.status}: ${url}`)
  await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(dest))
  return dest
}

export const log = (id, ...msg) => console.log(`\x1b[36m[${id}]\x1b[0m`, ...msg)
export const warn = (id, ...msg) => console.warn(`\x1b[33m[${id}]\x1b[0m`, ...msg)
