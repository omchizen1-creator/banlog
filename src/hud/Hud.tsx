'use client'

import { useEffect, useRef } from 'react'
import { BEATS } from '../experience/scene.config'
import { useScrollStore } from '../scroll/store'
import credits from '../generated/credits.json'

export type NewsItem = { id: string | number; title: string; slug: string; excerpt?: string | null; publishedAt?: string | null }

const FADE = 0.035

/** opacity for a beat window with soft edges */
function beatOpacity(p: number, [a, b]: readonly [number, number]) {
  const inn = Math.min(1, Math.max(0, (p - a) / FADE))
  const out = Math.min(1, Math.max(0, (b - p) / FADE))
  return Math.min(inn, out)
}

/**
 * DOM overlay synced to the same 0–1 journey as the camera.
 * Uses transient store subscriptions + direct style writes (no React re-render per scroll frame).
 */
export function Hud({ news }: { news: NewsItem[] }) {
  const introRef = useRef<HTMLDivElement>(null)
  const approachRef = useRef<HTMLDivElement>(null)
  const gateRef = useRef<HTMLDivElement>(null)
  const towerRef = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const goTo = useScrollStore((s) => s.goTo)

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
        el.style.transform = `translate3d(0, ${(1 - o) * 28}px, 0)`
        el.style.pointerEvents = o > 0.5 ? 'auto' : 'none'
      })
      if (rail.current) rail.current.style.transform = `scaleY(${p})`
    }
    apply(useScrollStore.getState().progress)
    return useScrollStore.subscribe((s) => apply(s.progress))
  }, [])

  return (
    <div className="hud">
      <div className="hud__rail" aria-hidden>
        <div ref={rail} className="hud__rail-fill" />
      </div>

      <section ref={introRef} className="beat beat--intro">
        <span className="beat__eyebrow">مجلهٔ ویدیومحور دیجیتال‌بان</span>
        <h1>بان‌لاگ</h1>
        <p>تکنولوژی، گیمینگ و سینما — آرام قدم بردار، دروازهٔ جغد منتظر توست.</p>
        <span className="beat__hint">اسکرول کن تا نزدیک شوی</span>
      </section>

      <section ref={approachRef} className="beat beat--side">
        <h2>نزدیک به دروازه…</h2>
        <p>فانوس‌ها می‌لرزند و مهر زمردی بیدار شده است. یک قدم دیگر تا گشوده شدن تالارها.</p>
      </section>

      <section ref={gateRef} className="beat beat--side">
        <h2>دروازه گشوده شد</h2>
        <p>به دنیای بان‌لاگ خوش آمدی؛ جایی که خبر داغ، تحلیل عمیق و ویدیوهای دیجیتال‌بان زنده می‌شوند.</p>
      </section>

      <section ref={towerRef} className="beat beat--side">
        <h2>برج جغدها</h2>
        <p>ادامه بده تا وارد تحریریهٔ زنده، شوریل‌های ویدیویی و بررسی گجت‌ها شوی ({news.length} خبر داغ آماده است).</p>
      </section>

      <button className="hud__skip" type="button" onClick={() => goTo(1)}>
        پرش مستقیم به مجله ↓
      </button>

      {credits.length > 0 && (
        <details className="hud__credits">
          <summary>اعتبار مدل‌ها</summary>
          <ul>
            {(credits as { title: string; author: string; license: string; url: string }[]).map((c) => (
              <li key={c.url + c.title}>
                <a href={c.url} target="_blank" rel="noreferrer">{c.title}</a> — {c.author} ({c.license})
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
