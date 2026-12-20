'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import type { SiteConfig } from '../../lib/zones'

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const hash2 = (x: number, y: number) => {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return h - Math.floor(h)
}
const vnoise = (x: number, y: number) => {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  return lerp(lerp(hash2(ix, iy), hash2(ix + 1, iy), ux), lerp(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), ux), uy)
}
const fbm = (x: number, y: number) =>
  vnoise(x, y) * 0.55 + vnoise(x * 2.1 + 7.3, y * 2.1 - 3.1) * 0.3 + vnoise(x * 4.3 - 2.1, y * 4.3 + 5.7) * 0.15

const RAMP_GALAXY = ' .,:;01*+xX'
const RAMP_MOON = ' .,:;01xX&@'
const RAMP_CODE_HORIZON = ' .,:;|/{}01[]<>#'
const RAMP_ORB = ' .,:;01!fY&@#'

interface Meteor {
  x: number
  y: number
  vx: number
  vy: number
  len: number
  life: number
  maxLife: number
  hue: 'cyan' | 'emerald' | 'white'
}

/**
 * BANLOG Contact Form + Finer Matrix-Code Galaxy Night Footer:
 * - Sticky full-bleed `#020408` Matrix-Code Galaxy canvas behind BOTH Contact Form and unobstructed Footer Meadow
 * - Smaller, finer code-style glyphs (`5.8px × 7.8px` cell pitch): `0 1 { } / \ ; : | < > * # @`
 * - Diagonal Milky Way galaxy nebula band + refined shaded crescent moon
 * - Periodic Shooting Stars (`شهاب‌سنگ`) streaking diagonally across the galaxy every ~2.5–4.5s
 * - Matrix-code blue/cyan cyber horizon + glowing 3D crimson core + subtle emerald code-rain meadow
 */
export function ContactAsciiFooter({ settings }: { settings: SiteConfig }) {
  const asciiRef = useRef<HTMLCanvasElement>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    setStatus('sending')
    try {
      const res = await fetch('/api/contact-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
      })
      if (!res.ok) throw new Error('failed')
      setStatus('sent')
      setName('')
      setEmail('')
      setMessage('')
    } catch {
      setStatus('error')
    }
  }

  useEffect(() => {
    const canvas = asciiRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let lastFrame = 0
    let nextMeteorAt = 1.1
    const meteors: Meteor[] = []

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (now - lastFrame < 40) return // crisp ~25fps cinematic Matrix/ASCII rhythm
      lastFrame = now
      const t = now * 0.001

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const vw = canvas.clientWidth || 1280
      const vh = canvas.clientHeight || 680
      if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
        canvas.width = Math.round(vw * dpr)
        canvas.height = Math.round(vh * dpr)
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = '#020408'
      ctx.fillRect(0, 0, vw, vh)

      // Finer, sleeker Matrix-code glyph scale
      const cw = 6.2
      const ch = 8.2
      const cols = Math.ceil(vw / cw)
      const rows = Math.ceil(vh / ch)
      ctx.font = '500 8px ui-monospace, "JetBrains Mono", Menlo, monospace'
      ctx.textBaseline = 'top'

      // Spawn periodic shooting star every 2.4–4.2s
      if (t >= nextMeteorAt) {
        nextMeteorAt = t + 2.4 + Math.random() * 1.8
        const hues: Meteor['hue'][] = ['cyan', 'emerald', 'white']
        meteors.push({
          x: cols * (0.18 + Math.random() * 0.72),
          y: rows * (0.04 + Math.random() * 0.24),
          vx: -(36 + Math.random() * 24),
          vy: 14 + Math.random() * 11,
          len: 10 + Math.random() * 9,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.45,
          hue: hues[Math.floor(Math.random() * hues.length)],
        })
      }

      const horizonBase = 0.56
      const moonCx = cols * 0.22
      const moonCy = rows * 0.21
      const moonR = Math.min(cols * 0.068, rows * 0.115)

      const orbCx = cols * 0.54
      const orbCy = rows * 0.76
      const orbR = Math.min(cols * 0.085, rows * 0.145)

      for (let r = 0; r < rows; r++) {
        const ny = r / rows
        const py = r * ch
        for (let c = 0; c < cols; c++) {
          const nx = c / cols
          const px = c * cw

          // 1. Finer Shaded Moon (top-left)
          const mdx = (c - moonCx) * (cw / ch)
          const mdy = r - moonCy
          const md = Math.hypot(mdx, mdy)
          if (md < moonR * 1.4) {
            if (md < moonR) {
              const nz = Math.sqrt(Math.max(0, 1 - (md / moonR) ** 2))
              const lum = clamp(nz * 0.92 - (mdx / moonR) * 0.34 - (mdy / moonR) * 0.14 + fbm(c * 0.28, r * 0.28) * 0.24)
              const idx = Math.min(RAMP_MOON.length - 1, Math.floor(lum * RAMP_MOON.length))
              if (idx > 0) {
                ctx.fillStyle = `rgba(216, 224, 236, ${(0.24 + lum * 0.68).toFixed(2)})`
                ctx.fillText(RAMP_MOON[idx], px, py)
              }
              continue
            } else {
              const hf = 1 - (md - moonR) / (moonR * 0.4)
              if ((c + r) % 2 === 0 && hf * hash2(c, r) > 0.4) {
                ctx.fillStyle = `rgba(145, 165, 200, ${(hf * 0.22).toFixed(2)})`
                ctx.fillText('.', px, py)
              }
              continue
            }
          }

          // 2. Finer 3D Crimson Core Orb (bottom-center)
          const odx = (c - orbCx) * (cw / ch)
          const ody = r - orbCy
          const od = Math.hypot(odx, ody)
          if (od < orbR * 1.04 && ny > horizonBase - 0.04) {
            const nz = Math.sqrt(Math.max(0, 1 - (od / orbR) ** 2))
            const turb = fbm(c * 0.26 + t * 0.16, r * 0.26 - t * 0.09)
            const val = clamp(nz * 0.94 + turb * 0.34 - 0.1)
            if (val > 0.16) {
              const idx = Math.min(RAMP_ORB.length - 1, Math.floor(val * RAMP_ORB.length))
              ctx.fillStyle = `rgba(${Math.round(165 + val * 90)}, ${Math.round(22 + val * 44)}, ${Math.round(28 + val * 30)}, ${(0.42 + val * 0.56).toFixed(2)})`
              ctx.fillText(RAMP_ORB[idx], px, py)
            }
            continue
          }

          // 3. Matrix-Code Cyber Horizon / Skyline
          const crown = Math.sin(nx * 26) * 0.026 + Math.sin(nx * 59 + 1.1) * 0.018 + (fbm(nx * 20, 2.4) - 0.5) * 0.07
          const ridgeTop = horizonBase - 0.03 + crown
          const ridgeBot = horizonBase + 0.13 + (fbm(nx * 16, 9.1) - 0.5) * 0.11

          if (ny >= ridgeTop && ny <= ridgeBot + 0.12) {
            const depth = clamp((ny - ridgeTop) / Math.max(0.05, ridgeBot - ridgeTop))
            const tex = fbm(c * 0.28, r * 0.36 - t * 0.35)
            const density = (1 - Math.abs(depth - 0.35) * 1.45) * (0.52 + tex * 0.72)
            if (ny <= ridgeBot && density > 0.36) {
              const idx = Math.min(RAMP_CODE_HORIZON.length - 1, Math.floor(clamp(density) * RAMP_CODE_HORIZON.length))
              const b = clamp(density)
              ctx.fillStyle = `rgba(${Math.round(32 + b * 42)}, ${Math.round(92 + b * 112)}, ${Math.round(188 + b * 66)}, ${(0.28 + b * 0.62).toFixed(2)})`
              ctx.fillText(RAMP_CODE_HORIZON[idx], px, py)
              continue
            }
          }

          // 4. Subtle Emerald Matrix Code-Rain Foreground
          if (ny > horizonBase + 0.18) {
            const drop = Math.floor(r - t * (3.5 + hash2(c, 1) * 4.5))
            const mh = hash2(c, Math.floor(drop * 0.32))
            const fade = clamp((ny - (horizonBase + 0.18)) / 0.28)
            if (mh > 0.91 - fade * 0.035) {
              const glyph = mh > 0.975 ? '1' : mh > 0.95 ? '0' : mh > 0.93 ? ';' : '|'
              ctx.fillStyle = `rgba(45, 215, 148, ${(0.18 + fade * 0.42).toFixed(2)})`
              ctx.fillText(glyph, px, py)
              continue
            }
          }

          // 5. Diagonal Milky Way Galaxy Nebula + Matrix Starfield
          if (ny < ridgeTop - 0.01) {
            // Diagonal galactic arm running from bottom-left to top-right
            const diagDist = Math.abs(ny - (0.52 - nx * 0.44 + Math.sin(nx * 5) * 0.04))
            const band = clamp(1 - diagDist / 0.22)
            const neb = fbm(nx * 7.5 + t * 0.02, ny * 7.5 - t * 0.015)
            const gStrength = band * band * neb

            const sh = hash2(c, r)
            if (sh > 0.9945) {
              const tw = 0.45 + 0.55 * Math.sin(t * 2.5 + c * 1.9 + r * 2.1)
              const sym = sh > 0.9985 ? '+' : sh > 0.997 ? '*' : sh > 0.9958 ? '1' : '0'
              ctx.fillStyle =
                hash2(c + 3, r + 7) > 0.55
                  ? `rgba(130, 218, 255, ${(0.35 + tw * 0.58).toFixed(2)})`
                  : `rgba(226, 234, 248, ${(0.3 + tw * 0.62).toFixed(2)})`
              ctx.fillText(sym, px, py)
            } else if (gStrength > 0.28 && sh > 0.72) {
              const idx = Math.min(RAMP_GALAXY.length - 1, Math.floor(gStrength * RAMP_GALAXY.length))
              const isEmerald = hash2(c * 2, r * 2) > 0.62
              const isViolet = !isEmerald && hash2(c * 3, r) > 0.48
              ctx.fillStyle = isEmerald
                ? `rgba(45, 255, 176, ${(gStrength * 0.34).toFixed(2)})`
                : isViolet
                  ? `rgba(155, 122, 255, ${(gStrength * 0.38).toFixed(2)})`
                  : `rgba(110, 170, 255, ${(gStrength * 0.36).toFixed(2)})`
              ctx.fillText(RAMP_GALAXY[idx], px, py)
            }
          }
        }
      }

      // 6. Render Active Shooting Stars (شهاب‌سنگ) with glowing Matrix/ASCII tail
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]
        m.life += 0.04
        if (m.life >= m.maxLife) {
          meteors.splice(i, 1)
          continue
        }
        const prog = m.life / m.maxLife
        const fade = Math.sin(prog * Math.PI)
        const hx = m.x + m.vx * m.life
        const hy = m.y + m.vy * m.life
        const steps = Math.floor(m.len)
        for (let s = 0; s < steps; s++) {
          const frac = 1 - s / steps
          const cx = Math.round(hx - (m.vx / 45) * s * 1.15)
          const cy = Math.round(hy - (m.vy / 45) * s * 1.15)
          if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) continue
          const alpha = clamp(frac * fade * 0.95)
          const glyph = s === 0 ? '@' : s === 1 ? '*' : s < 4 ? '=' : s < 7 ? '-' : '.'
          const rgb =
            s <= 1
              ? '255, 255, 255'
              : m.hue === 'emerald'
                ? '45, 255, 176'
                : m.hue === 'cyan'
                  ? '95, 215, 255'
                  : '195, 215, 255'
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(2)})`
          ctx.fillText(glyph, cx * cw, cy * ch)
        }
      }
    }

    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <footer id="contact" className="s-contact">
      {/* Sticky Full-Bleed Matrix-Code Galaxy Canvas behind BOTH Contact Form and unobstructed Footer */}
      <div className="s-contact__sticky-sky" aria-hidden>
        <canvas ref={asciiRef} className="s-ascii__canvas" />
      </div>

      {/* Upper Contact Form Band (Dock -> dark "تماس") */}
      <div className="s-contact__upper" data-universe-theme="dark" data-section-label="تماس">
        <div className="s-contact__inner">
          <span className="s-contact__eyebrow">تحریریهٔ بان‌لاگ همیشه باز است</span>
          <h2>بیایید گزارش بعدی را بسازیم.</h2>
          <p className="s-contact__lead">
            پیشنهاد خبر، ارسال تحلیل و نقد، یا همکاری تحریریه‌ای با تیم بان‌لاگ (ویدیوهای بررسی کالا در فروشگاه دیجیتال‌بان منتشر می‌شوند).
          </p>

          <form className="s-form" onSubmit={onSubmit}>
            <label className="s-form__row">
              <span>نام</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="نام شما"
              />
            </label>

            <label className="s-form__row">
              <span>ایمیل</span>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.ir"
              />
            </label>

            <label className="s-form__row">
              <span>موضوع</span>
              <input
                type="text"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="لینک، موضوع خبر، یا جزئیات همکاری…"
              />
            </label>

            <div className="s-form__submit-row">
              <button type="submit" disabled={status === 'sending'}>
                <span>{status === 'sending' ? 'در حال ارسال…' : 'ارسال پیام'}</span>
                <span>↗</span>
              </button>
              {status === 'sent' && <span className="s-form__ok">پیام شما در پنل تحریریه ثبت شد.</span>}
              {status === 'error' && <span className="s-form__err">خطا در ارسال — لطفاً دوباره تلاش کنید.</span>}
            </div>
          </form>

          <div className="s-contact__links">
            <a href={settings.instagram} target="_blank" rel="noreferrer">اینستاگرام</a>
            <a href={settings.youtube} target="_blank" rel="noreferrer">یوتیوب</a>
            <a href={settings.aparat} target="_blank" rel="noreferrer">آپارات</a>
            <a href={settings.telegram} target="_blank" rel="noreferrer">تلگرام</a>
            <a href={settings.storeUrl} target="_blank" rel="noreferrer">{settings.storeName}</a>
            <Link href="/panel">کنترل‌پنل تحریریه</Link>
            <Link href="/admin">مدیریت CMS</Link>
          </div>
        </div>
      </div>

      {/* Lower Full-Bleed Unobstructed Galaxy Meadow (Dock -> hidden!) */}
      <div className="s-ascii" data-universe-theme="hidden" data-section-label="تماس" />
    </footer>
  )
}
