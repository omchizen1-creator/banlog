'use client'

import { useEffect, useRef, useState } from 'react'
import { BEATS, WHITEOUT_WINDOW } from '../experience/scene.config'
import { useScrollStore } from '../scroll/store'
import { usePreferencesStore } from '../store/usePreferencesStore'

export type NewsItem = { id: string | number; title: string; slug: string; excerpt?: string | null; publishedAt?: string | null }

const FADE = 0.032
const ROTATING_WORDS = ['فناوری', 'گیمینگ', 'سینما', 'هوش مصنوعی', 'تحلیل'] as const

function beatOpacity(p: number, [a, b]: readonly [number, number]) {
  const inn = a <= 0 ? 1 : Math.min(1, Math.max(0, (p - a) / FADE))
  const out = Math.min(1, Math.max(0, (b - p) / FADE))
  return Math.min(inn, out)
}

/**
 * Atmospheric editorial HUD beats for Section 01 (The Castle & Living Owl Guide).
 * Never obscures the owl, the gate, or interactive controls, and always provides
 * immediate direct access to stories for visitors who want to skip the entrance.
 */
export function Hud({ news }: { news: NewsItem[] }) {
  const introRef = useRef<HTMLDivElement>(null)
  const approachRef = useRef<HTMLDivElement>(null)
  const gateRef = useRef<HTMLDivElement>(null)
  const towerRef = useRef<HTMLDivElement>(null)
  const whiteoutRef = useRef<HTMLDivElement>(null)
  const [wordIdx, setWordIdx] = useState(0)
  const navigateToSection = useScrollStore((s) => s.navigateToSection)
  const setReadingMode = usePreferencesStore((s) => s.setReadingMode)
  const markCastleVisited = usePreferencesStore((s) => s.markCastleVisited)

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
      if (p > 0.72) markCastleVisited()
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
  }, [markCastleVisited])

  return (
    <div id="sanctuary-hud" className="hud">
      <div ref={whiteoutRef} className="hud__whiteout" aria-hidden />

      <div className="hud__credit" aria-hidden>
        <span>بان‌لاگ · از خانوادهٔ دیجیتال‌بان</span>
        <span className="hud__credit-globe">◎</span>
      </div>

      {/* Beat 0: Establishing Castle + Owl sleeping on left stone parapet */}
      <section ref={introRef} className="suho-hero-text">
        <h1>بان‌لاگ.</h1>
        <p className="suho-hero-text__role">جهان سینمایی تحریریه و روایت.</p>
        <p className="suho-hero-text__sub">خبر، تحلیل و داستان در</p>
        <p key={wordIdx} className="suho-hero-text__rot">
          {ROTATING_WORDS[wordIdx]}
        </p>
        <div className="hero-entry-actions">
          <span className="suho-hero-text__scroll">
            <span>↓</span> اسکرول برای بیدار کردن جغد و ورود
          </span>
          <div className="hero-skip-row">
            <button
              type="button"
              className="hero-skip-btn"
              onClick={() => {
                markCastleVisited()
                navigateToSection('#paper-world', { wipe: false })
              }}
            >
              ورود مستقیم به جهانِ بین سطرها ↙
            </button>
            <button
              type="button"
              className="hero-skip-btn hero-skip-btn--ghost"
              onClick={() => {
                markCastleVisited()
                setReadingMode('direct')
              }}
            >
              حالت مطالعه مستقیم
            </button>
          </div>
        </div>
      </section>

      {/* Beat 1: Owl awakens and takes flight */}
      <section ref={approachRef} className="suho-whisper">
        <span className="suho-whisper__kicker">۰۱ / بیداری جغد</span>
        <h2>همراه تو به پرواز درآمد…</h2>
        <p>جغد بان‌لاگ مسیر پله‌های سنگی را به سوی دروازه نشان می‌دهد.</p>
      </section>

      {/* Beat 2: Owl enters the opening golden Owl Door */}
      <section ref={gateRef} className="suho-whisper">
        <span className="suho-whisper__kicker">۰۲ / دروازهٔ جغد</span>
        <h2>دروازه گشوده می‌شود</h2>
        <p>جغد پیشاپیش از میان دو بال طلایی عبور می‌کند.</p>
      </section>

      {/* Beat 3: Paper metamorphosis into «جهانِ بین سطرها» */}
      <section ref={towerRef} className="suho-whisper">
        <span className="suho-whisper__kicker">۰۳ / دگردیسی کاغذی</span>
        <h2>ورود به جهانِ بین سطرها</h2>
        <p>
          {news.length > 0
            ? `${news.length} گزارش و روایت زنده در میان برگ‌های کاغذ در انتظار توست.`
            : 'برگ‌های کاغذ از دیوارهای تالار اوج می‌گیرند — ادامه بده.'}
        </p>
      </section>
    </div>
  )
}
