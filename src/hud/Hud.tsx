'use client'

import { useEffect, useRef, useState } from 'react'
import { BEATS, WHITEOUT_WINDOW } from '../experience/scene.config'
import { useScrollStore } from '../scroll/store'

export type NewsItem = { id: string | number; title: string; slug: string; excerpt?: string | null; publishedAt?: string | null }

const FADE = 0.032
const ROTATING_WORDS = ['تکنولوژی', 'گیمینگ', 'سینما', 'بررسی گجت'] as const

function beatOpacity(p: number, [a, b]: readonly [number, number]) {
  const inn = Math.min(1, Math.max(0, (p - a) / FADE))
  const out = Math.min(1, Math.max(0, (b - p) / FADE))
  return Math.min(inn, out)
}

/**
 * Exact 1:1 Suho Hero HUD (`docs/suho-reference/03_hero_000.png`):
 * - Zero boxes or glass cards over the 3D sanctuary
 * - Side-aligned minimal Persian display stack with rotating italic keyword
 * - Opposite-edge vertical rotated studio credit
 * - Minimal whisper beats as the viewer climbs the stairs toward the Owl Door
 */
export function Hud({ news }: { news: NewsItem[] }) {
  const introRef = useRef<HTMLDivElement>(null)
  const approachRef = useRef<HTMLDivElement>(null)
  const gateRef = useRef<HTMLDivElement>(null)
  const towerRef = useRef<HTMLDivElement>(null)
  const whiteoutRef = useRef<HTMLDivElement>(null)
  const [wordIdx, setWordIdx] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setWordIdx((i) => (i + 1) % ROTATING_WORDS.length), 2400)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const beatEls: [keyof typeof BEATS, React.RefObject<HTMLDivElement | null>][] = [
      ['intro', introRef],
      ['approach', approachRef],
      ['gate', gateRef],
      ['tower', towerRef],
    ]
    const apply = (p: number) => {
      beatEls.forEach(([k, ref]) => {
        const el = ref.current
        if (!el) return
        const o = beatOpacity(p, BEATS[k])
        el.style.opacity = String(o)
        el.style.transform = `translate3d(0, ${(1 - o) * 18}px, 0)`
        el.style.pointerEvents = o > 0.5 ? 'auto' : 'none'
      })
      if (whiteoutRef.current) {
        const [wa, wb] = WHITEOUT_WINDOW
        const w = Math.min(1, Math.max(0, (p - wa) / (wb - wa)))
        whiteoutRef.current.style.opacity = String(w * w)
      }
    }
    apply(useScrollStore.getState().progress)
    return useScrollStore.subscribe((s) => apply(s.progress))
  }, [])

  return (
    <div id="sanctuary-hud" className="hud">
      <div ref={whiteoutRef} className="hud__whiteout" aria-hidden />

      {/* Opposite-edge vertical rotated credit (1:1 Suho "Made by Kyoka Studios · © 2026") */}
      <div className="hud__credit" aria-hidden>
        <span>دیجیتال‌بان · © ۱۴۰۵</span>
        <span className="hud__credit-globe">◎</span>
      </div>

      {/* Beat 0: Exact Suho side-aligned minimal stack (ZERO box) */}
      <section ref={introRef} className="suho-hero-text">
        <h1>بان‌لاگ.</h1>
        <p className="suho-hero-text__role">مجلهٔ ویدیومحور دیجیتال‌بان.</p>
        <p className="suho-hero-text__sub">روایت خبر و تحلیل در</p>
        <p key={wordIdx} className="suho-hero-text__rot">
          {ROTATING_WORDS[wordIdx]}
        </p>
        <span className="suho-hero-text__scroll">
          <span>↓</span> اسکرول برای ورود
        </span>
      </section>

      {/* Whisper beats while climbing the stairs (minimal architectural hairline, no heavy box) */}
      <section ref={approachRef} className="suho-whisper">
        <span className="suho-whisper__kicker">۰۱ / پله‌های تالار</span>
        <h2>گام‌های لرزان در تاریکی…</h2>
        <p>فانوس‌ها می‌لرزند و رگه‌های نور زمردی مسیر را به سوی دروازه نشان می‌دهند.</p>
      </section>

      <section ref={gateRef} className="suho-whisper">
        <span className="suho-whisper__kicker">۰۲ / دروازهٔ جغد</span>
        <h2>پشت این در چه می‌گذرد؟</h2>
        <p>یک قدم دیگر تا گشوده شدن دو بال جغد طلایی.</p>
      </section>

      <section ref={towerRef} className="suho-whisper">
        <span className="suho-whisper__kicker">۰۳ / تالار داخلی</span>
        <h2>به بان‌لاگ خوش آمدی.</h2>
        <p>{news.length} گزارش و ویدیوی زنده در انتظار توست — ادامه بده.</p>
      </section>
    </div>
  )
}
