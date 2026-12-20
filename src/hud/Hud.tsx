'use client'

import { useEffect, useRef } from 'react'
import { BEATS, WHITEOUT_WINDOW } from '../experience/scene.config'
import { useScrollStore } from '../scroll/store'

export type NewsItem = { id: string | number; title: string; slug: string; excerpt?: string | null; publishedAt?: string | null }

const FADE = 0.032

/** Opacity for a beat window with soft edges */
function beatOpacity(p: number, [a, b]: readonly [number, number]) {
  const inn = Math.min(1, Math.max(0, (p - a) / FADE))
  const out = Math.min(1, Math.max(0, (b - p) / FADE))
  return Math.min(inn, out)
}

/**
 * DOM overlay synced to the 0–1 sanctuary walk.
 * High-contrast frosted glass backing ensures readability over glowing embers and door light.
 */
export function Hud({ news }: { news: NewsItem[] }) {
  const introRef = useRef<HTMLDivElement>(null)
  const approachRef = useRef<HTMLDivElement>(null)
  const gateRef = useRef<HTMLDivElement>(null)
  const towerRef = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const whiteoutRef = useRef<HTMLDivElement>(null)
  const navigateToSection = useScrollStore((s) => s.navigateToSection)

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
        el.style.transform = `translate3d(0, ${(1 - o) * 24}px, 0)`
        el.style.pointerEvents = o > 0.5 ? 'auto' : 'none'
      })
      if (rail.current) rail.current.style.transform = `scaleY(${p})`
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

      <div className="hud__rail" aria-hidden>
        <div ref={rail} className="hud__rail-fill" />
      </div>

      <button
        type="button"
        className="hud__skip"
        onClick={() => navigateToSection('#universe-editorial', { wipe: true })}
      >
        پرش به تحریریه
      </button>

      <section ref={introRef} className="beat beat--intro">
        <div className="beat__panel beat__panel--center">
          <span className="beat__eyebrow">مجلهٔ ویدیومحور دیجیتال‌بان</span>
          <h1>بان‌لاگ</h1>
          <p>تکنولوژی، گیمینگ و سینما — نفس عمیق بکش و در راهرو قدم بردار؛ دروازهٔ جغد در تاریکی منتظر توست.</p>
          <span className="beat__hint">اسکرول کن تا به دروازه برسی</span>
        </div>
      </section>

      <section ref={approachRef} className="beat beat--side">
        <div className="beat__panel">
          <h2>گام‌های لرزان در راهرو…</h2>
          <p>شعلهٔ شمع‌ها می‌لرزند و زنجیرها در سایه تکان می‌خورند. پله‌ها تو را به سوی مهر زمردی می‌برند.</p>
        </div>
      </section>

      <section ref={gateRef} className="beat beat--side">
        <div className="beat__panel">
          <h2>پشت این در چه می‌گذرد؟</h2>
          <p>نور از شکاف دروازهٔ جغد بیرون می‌زند. یک گام دیگر تا گشوده شدن تالار خبر و تحلیل.</p>
        </div>
      </section>

      <section ref={towerRef} className="beat beat--side">
        <div className="beat__panel">
          <h2>دروازه گشوده شد</h2>
          <p>به دنیای بان‌لاگ خوش آمدی؛ {news.length} گزارش، ویدیو و بررسی تخصصی آمادهٔ کشف است.</p>
        </div>
      </section>
    </div>
  )
}
