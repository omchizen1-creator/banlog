'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { EditorialPost, SiteConfig } from '../../lib/zones'
import { useScrollStore, type DockTheme } from '../../scroll/store'
import type { PlayerItem } from './FullscreenPlayer'

const FILM_STYLES: {
  bg: string
  border: string
  tilt: string
  cover: string
  dockTheme: DockTheme
  variant: string
}[] = [
  {
    // 1:1 09_personal_deadlock_070.png (olive green wash + coral-orange offset border + coral dock)
    bg: 'radial-gradient(circle at 46% 50%, rgba(118, 146, 86, 0.54), rgba(14, 12, 9, 0.97) 66%)',
    border: '#d7401f',
    tilt: '-1.2deg',
    cover: '/assets/editorial/controller.webp',
    dockTheme: 'accent-coral',
    variant: 'gaming',
  },
  {
    // Fixed Cinema spotlight (deep violet atmospheric wash + crisp warm-gold frame + anamorphic lens photo)
    bg: 'radial-gradient(circle at 44% 48%, rgba(111, 29, 150, 0.58), rgba(24, 6, 36, 0.98) 68%)',
    border: '#f4cc51',
    tilt: '0deg',
    cover: '/assets/editorial/cinema.webp',
    dockTheme: 'accent-gold',
    variant: 'cinema',
  },
  {
    // 1:1 10_personal_silksong_080.png (deep teal-slate wash + flagship headphones + crisp ivory/dark dock)
    bg: 'radial-gradient(circle at 46% 50%, rgba(74, 113, 119, 0.52), rgba(16, 26, 25, 0.98) 66%)',
    border: '#2dffb0',
    tilt: '0deg',
    cover: '/assets/editorial/headphones.webp',
    dockTheme: 'dark',
    variant: 'gadget',
  },
]

/**
 * Exact 1:1 Suho Section 07 (`09_personal_deadlock_070`, `23_personal_film_reze`, `10_personal_silksong_080`):
 * Pinned `320vh` full-viewport stage where 3 spotlight films crossfade seamlessly on scroll
 * with blur-to-sharp editorial text focus and per-film tinted Bottom Dock (`accent-coral` -> `accent-gold` -> `dark`)!
 */
export function SpotlightFilms({
  spotlights,
  settings,
  onPlay,
}: {
  spotlights: EditorialPost[]
  settings: SiteConfig
  onPlay: (item: PlayerItem) => void
}) {
  const runwayRef = useRef<HTMLDivElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)

  const items = spotlights.slice(0, 3)

  useEffect(() => {
    const runway = runwayRef.current
    if (!runway || items.length === 0) return

    gsap.registerPlugin(ScrollTrigger)

    const st = ScrollTrigger.create({
      trigger: runway,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const idx = Math.min(items.length - 1, Math.floor(self.progress * items.length))
        setActiveIdx((prev) => (prev === idx ? prev : idx))
        const style = FILM_STYLES[idx % FILM_STYLES.length]
        useScrollStore.getState().setDockTheme(style.dockTheme)
        useScrollStore.getState().setActiveSection({ id: 'personal-edits', label: 'نقد و گیم' })
      },
    })

    return () => st.kill()
  }, [items.length])

  return (
    <div
      ref={runwayRef}
      id="personal-edits"
      className="s-spot-runway"
      data-universe-theme={FILM_STYLES[activeIdx % FILM_STYLES.length].dockTheme}
      data-section-label="نقد و گیم"
    >
      <div className="s-spot-sticky">
        {items.map((item, idx) => {
          const style = FILM_STYLES[idx % FILM_STYLES.length]
          const cover = item.heroImageUrl || style.cover
          const isCurrent = idx === activeIdx
          const storeUrl =
            item.storeProduct?.enabled && item.storeProduct.productUrl
              ? item.storeProduct.productUrl
              : settings.storeUrl

          return (
            <article
              key={item.id}
              className={`s-spot s-spot--pinned ${isCurrent ? 'is-current' : ''}`}
              style={{ background: style.bg }}
              aria-hidden={!isCurrent}
            >
              <div className="s-spot__grid">
                <div className="s-spot__copy">
                  <h3>{item.title}</h3>
                  {item.excerpt && <p>{item.excerpt}</p>}
                  <div className="s-spot__links">
                    <Link href={`/news/${item.slug}`}>مطالعهٔ بررسی ↖</Link>
                    {item.rating && <span className="s-spot__score">امتیاز {item.rating} / 10</span>}
                    {item.storeProduct?.enabled && (
                      <a href={storeUrl} target="_blank" rel="noreferrer" className="s-spot__store">
                        {item.storeProduct.productName
                          ? `خرید ${item.storeProduct.productName} در دیجیتال‌بان ↗`
                          : 'مشاهده در فروشگاه دیجیتال‌بان ↗'}
                      </a>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="s-spot__art"
                  style={{
                    transform: `rotate(${style.tilt})`,
                    ['--offset-border' as string]: style.border,
                  }}
                  onClick={() =>
                    onPlay({
                      title: item.title,
                      subtitle: item.excerpt,
                      coverUrl: cover,
                      duration: item.videoDuration ?? '09:30',
                      videoUrl: item.videoUrl,
                      slug: item.slug,
                    })
                  }
                  aria-label={`پخش ${item.title}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cover} alt={item.title} />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
