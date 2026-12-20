'use client'

import Link from 'next/link'
import type { EditorialPost, SiteConfig } from '../../lib/zones'
import type { PlayerItem } from './FullscreenPlayer'

const SPOTLIGHTS = [
  {
    bg: 'radial-gradient(circle at 46% 50%, rgba(118, 146, 86, 0.52), rgba(14, 12, 9, 0.98) 66%)',
    border: '#e86b42',
    tilt: '-2deg',
    dockTheme: 'coral',
    cover: '/assets/editorial/gaming.webp',
    headingClass: 's-spot__h--cutout',
  },
  {
    bg: 'radial-gradient(circle at 46% 50%, rgba(92, 42, 134, 0.56), rgba(14, 8, 22, 0.98) 66%)',
    border: '#f0cf65',
    tilt: '0deg',
    dockTheme: 'gold',
    cover: '/assets/sanctuary/interior.webp',
    headingClass: 's-spot__h--stencil',
  },
  {
    bg: 'radial-gradient(circle at 46% 50%, rgba(56, 108, 120, 0.54), rgba(8, 12, 16, 0.98) 66%)',
    border: '#9bbad0',
    tilt: '0deg',
    dockTheme: 'silver',
    cover: '/assets/editorial/oled.webp',
    headingClass: 's-spot__h--serif',
  },
] as const

/**
 * Exact 1:1 Suho `#personal-edits` (`09_personal_deadlock_070.png`, `09b_cream_flash_wash.png`,
 * `09c_personal_reze_violet.png`, `10_personal_silksong_080.png`):
 * - 3 full-viewport radial-spotlight films with grainy cream cross-dissolve washes between them
 * - Exact per-card Bottom Dock tint shifts: coral (#e86b42) -> gold (#f0cf65) -> silver (#b8d0e0)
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
  const items = spotlights.slice(0, 3)

  return (
    <div id="personal-edits" className="s-spotlights">
      {items.map((item, idx) => {
        const s = SPOTLIGHTS[idx % SPOTLIGHTS.length]
        const cover = item.heroImageUrl || s.cover
        const storeUrl =
          item.storeProduct?.enabled && item.storeProduct.productUrl
            ? item.storeProduct.productUrl
            : settings.storeUrl

        return (
          <div key={item.id}>
            <article
              className="s-spot"
              style={{ background: s.bg }}
              data-universe-theme={s.dockTheme}
              data-section-label="نقد و گیم"
            >
              <div className="s-spot__grid">
                <div className="s-spot__copy">
                  <h3 className={s.headingClass}>{item.title}</h3>
                  {item.excerpt && <p>{item.excerpt}</p>}
                  <div className="s-spot__links">
                    <Link href={`/news/${item.slug}`}>مطالعهٔ بررسی ↖</Link>
                    {item.rating && <span className="s-spot__score">امتیاز {item.rating} / 10</span>}
                    {item.storeProduct?.enabled && (
                      <a href={storeUrl} target="_blank" rel="noreferrer" style={{ color: s.border }}>
                        خرید در دیجیتال‌بان ↗
                      </a>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="s-spot__art"
                  style={{
                    transform: `rotate(${s.tilt})`,
                    boxShadow: `6px 6px 0 0 ${s.border}`,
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

            {/* Grainy cream flash wash between spotlight films (09b_cream_flash_wash.png) */}
            {idx < items.length - 1 && (
              <div
                className="s-cream-wash s-grain-grey"
                data-universe-theme={s.dockTheme}
                data-section-label="نقد و گیم"
                aria-hidden
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
