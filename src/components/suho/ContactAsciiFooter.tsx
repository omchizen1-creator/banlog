'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import type { SiteConfig } from '../../lib/zones'

const CHARS = ' .,:;+*xX%#@'

/**
 * Exact 1:1 Suho Section 09 (`docs/suho-reference/13_contact_096.png` & `14_ascii_footer_100.png`):
 * - Pure #000000 black with live drifting ASCII stars + greyscale ASCII moon
 * - Minimal hairline bottom-bordered Contact Form posting to Payload CMS `/api/contact-messages`
 * - Minimal horizontal social/store/admin links
 * - Full-bleed multi-color animated ASCII Art landscape footer (moon, blue/emerald mountains, glowing red/amber orb)
 *   where the Bottom Dock automatically hides (`data-universe-theme="hidden"`).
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

  // Full-bleed multi-color animated ASCII art landscape (1:1 14_ascii_footer_100.png)
  useEffect(() => {
    const canvas = asciiRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const cellW = 9
    const cellH = 14

    const resize = () => {
      canvas.width = canvas.clientWidth || 1280
      canvas.height = canvas.clientHeight || 620
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = (now: number) => {
      const t = now * 0.001
      const w = canvas.width
      const h = canvas.height
      const cols = Math.floor(w / cellW)
      const rows = Math.floor(h / cellH)

      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, w, h)
      ctx.font = '11px monospace'

      const moonCx = cols * 0.24
      const moonCy = rows * 0.24
      const moonR = Math.min(cols, rows) * 0.22

      const orbCx = cols * 0.54
      const orbCy = rows * 0.72
      const orbR = Math.min(cols, rows) * 0.24

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cellW
          const y = r * cellH

          // 1. Greyscale ASCII Moon (top-left)
          const dm = Math.hypot((c - moonCx) * 0.65, r - moonCy)
          if (dm < moonR) {
            const shade = Math.max(0, 1 - dm / moonR)
            const crater = Math.sin(c * 0.6 + r * 0.4) * 0.2
            const ci = Math.min(CHARS.length - 1, Math.floor((shade + crater) * (CHARS.length - 1)))
            if (ci > 1) {
              ctx.fillStyle = `rgba(220, 224, 232, ${0.22 + shade * 0.62})`
              ctx.fillText(CHARS[ci], x, y)
            }
            continue
          }

          // 2. Glowing Crimson/Amber ASCII Orb (bottom-center, exact 14_ascii_footer_100.png)
          const dor = Math.hypot((c - orbCx) * 0.62, r - orbCy)
          if (dor < orbR) {
            const pulse = 0.85 + 0.15 * Math.sin(t * 2.1 + r * 0.3)
            const shade = Math.max(0, 1 - dor / orbR) * pulse
            const ci = Math.min(CHARS.length - 1, Math.floor(shade * (CHARS.length - 1)))
            if (ci > 1) {
              ctx.fillStyle = `rgba(232, 62, 62, ${0.35 + shade * 0.65})`
              ctx.fillText(CHARS[ci], x, y)
            }
            continue
          }

          // 3. Layered Blue/Emerald ASCII Mountain Horizon
          const ridge1 = rows * 0.52 + Math.sin(c * 0.08 + t * 0.12) * 4.5 + Math.cos(c * 0.19) * 2.5
          const ridge2 = rows * 0.66 + Math.sin(c * 0.13 - t * 0.08) * 3.5
          if (r > ridge1 && r < rows * 0.92) {
            const n = Math.sin(c * 12.9 + r * 78.2) * 43758.5
            const frac = n - Math.floor(n)
            if (frac > 0.56) {
              const depth = r > ridge2 ? 0.85 : 0.55
              const ch = CHARS[Math.min(CHARS.length - 1, Math.floor(frac * CHARS.length))]
              ctx.fillStyle =
                r > ridge2
                  ? `rgba(45, 215, 165, ${depth * 0.55})`
                  : `rgba(74, 128, 225, ${depth * 0.68})`
              ctx.fillText(ch, x, y)
            }
            continue
          }

          // 4. Twinkling ASCII Stars in upper sky
          const starHash = Math.sin(c * 127.1 + r * 311.7) * 43758.5453
          const sf = starHash - Math.floor(starHash)
          if (sf > 0.986) {
            const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + sf * 50))
            ctx.fillStyle = `rgba(220, 232, 255, ${tw * 0.65})`
            ctx.fillText(sf > 0.994 ? 'x' : '*', x, y)
          }
        }
      }

      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <footer id="contact" className="s-contact">
      {/* Upper Contact Form Band (Dock -> dark "تماس") */}
      <div className="s-contact__upper" data-universe-theme="dark" data-section-label="تماس">
        <div className="s-contact__inner">
          <span className="s-contact__eyebrow">تحریریهٔ بان‌لاگ همیشه باز است</span>
          <h2>بیایید گزارش بعدی را بسازیم.</h2>
          <p className="s-contact__lead">
            پیشنهاد خبر، همکاری ویدیویی، یا ارسال گجت برای بررسی تخصصی در بان‌لاگ و دیجیتال‌بان.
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
            <Link href="/admin">پنل مستقل تحریریه</Link>
          </div>
        </div>
      </div>

      {/* Lower Full-Bleed Multi-Color ASCII Art Landscape (Dock -> hidden!) */}
      <div className="s-ascii" data-universe-theme="hidden" data-section-label="تماس">
        <canvas ref={asciiRef} className="s-ascii__canvas" aria-hidden />
      </div>
    </footer>
  )
}
