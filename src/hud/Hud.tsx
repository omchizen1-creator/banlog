'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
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
  const gateRef = useRef<HTMLDivElement>(null)
  const towerRef = useRef<HTMLDivElement>(null)
  const newsRef = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLElement | null)[]>([])
  const goTo = useScrollStore((s) => s.goTo)

  useEffect(() => {
    const beatEls: [keyof typeof BEATS, React.RefObject<HTMLDivElement | null>][] = [
      ['intro', introRef],
      ['gate', gateRef],
      ['tower', towerRef],
      ['news', newsRef],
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
      // cards cascade in during the helix climb
      const [a] = BEATS.news
      cards.current.forEach((c, i) => {
        if (!c) return
        const local = Math.min(1, Math.max(0, (p - a - i * 0.045) / 0.05))
        c.style.opacity = String(local)
        c.style.transform = `translate3d(${(1 - local) * -40}px, 0, 0) rotateY(${(1 - local) * 12}deg)`
      })
      if (rail.current) rail.current.style.transform = `scaleY(${p})`
    }
    apply(useScrollStore.getState().progress)
    return useScrollStore.subscribe((s) => apply(s.progress))
  }, [])

  return (
    <div className="hud">
      <nav className="hud__nav" aria-label="ناوبری سریع">
        <button onClick={() => goTo(0)}>دروازه</button>
        <button onClick={() => goTo(0.5)}>برج جغدها</button>
        <button onClick={() => goTo(0.66)}>خبرهای داغ</button>
      </nav>

      <div className="hud__rail" aria-hidden>
        <div ref={rail} className="hud__rail-fill" />
      </div>

      <section ref={introRef} className="beat beat--intro">
        <h1>بان‌لاگ</h1>
        <p>تکنولوژی، سینما و گیم — از دروازهٔ قلعه بگذر.</p>
        <span className="beat__hint">اسکرول کن</span>
      </section>

      <section ref={gateRef} className="beat beat--side">
        <h2>دروازهٔ جغد</h2>
        <p>مهر زمردی بیدار شده است. هر تالار این قلعه، دری به یکی از جهان‌های بان‌لاگ است.</p>
      </section>

      <section ref={towerRef} className="beat beat--side">
        <h2>برج جغدها</h2>
        <p>جایی که داغ‌ترین خبرها با بال جغدها از راه می‌رسند.</p>
      </section>

      <section ref={newsRef} className="beat beat--news" aria-label="تازه‌ترین خبرها">
        <h2>تازه‌ترین طومارها</h2>
        <div className="cards">
          {news.length === 0 ? (
            <article ref={(el) => { cards.current[0] = el }} className="card">
              <h3>هنوز خبری منتشر نشده</h3>
              <p>از پنل مدیریت (/admin) اولین خبر را در منطقهٔ «برج جغدها» منتشر کنید.</p>
            </article>
          ) : (
            news.map((n, i) => (
              <Link key={n.id} href={`/news/${encodeURIComponent(n.slug)}`} ref={(el) => { cards.current[i] = el }} className="card">
                <h3>{n.title}</h3>
                {n.excerpt && <p>{n.excerpt}</p>}
                {n.publishedAt && <time>{new Date(n.publishedAt).toLocaleDateString('fa-IR')}</time>}
              </Link>
            ))
          )}
        </div>
      </section>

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
