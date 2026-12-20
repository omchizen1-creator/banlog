'use client'

import Link from 'next/link'
import type { EditorialPost, SiteConfig } from '../../lib/zones'
import type { PlayerItem } from './FullscreenPlayer'

const SPOTLIGHT_STYLES = [
  {
    bg: 'radial-gradient(circle at 46% 50%, rgba(118, 146, 86, 0.48), rgba(14, 12, 9, 0.96) 66%)',
    border: '#e86b42',
    tilt: '-1.5deg',
    cover: '/assets/editorial/gaming.webp',
  },
  {
    bg: 'radial-gradient(circle at 46% 50%, rgba(62, 118, 128, 0.48), rgba(10, 14, 16, 0.98) 66%)',
    border: '#2dffb0',
    tilt: '0deg',
    cover: '/assets/editorial/oled.webp',
  },
  {
    bg: 'radial-gradient(circle at 46% 50%, rgba(142, 94, 46, 0.44), rgba(11, 9, 7, 0.98) 66%)',
    border: '#ffb35c',
    tilt: '1.2deg',
    cover: '/assets/sanctuary/interior.webp',
  },
] as const

/**
 * Exact 1:1 Suho Section 07 (`docs/suho-reference/09_personal_deadlock_070.png` & `10_personal_silksong_080.png`):
 * Stacked full-viewport (100vh) dark vignette spotlight sections with per-card radial color washes,
 * expressive display title + 3-line editorial note on one side, and sharp square/tilted artwork
 * with thin offset accent border on the other.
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
        const style = SPOTLIGHT_STYLES[idx % SPOTLIGHT_STYLES.length]
        const cover = item.heroImageUrl || style.cover
        const storeUrl = item.storeProduct?.enabled && item.storeProduct.productUrl
          ? item.storeProduct.productUrl
          : settings.storeUrl

        return (
          <article
            key={item.id}
            className="s-spot"
            style={{ background: style.bg }}
            data-universe-theme={idx === 0 ? 'accent' : 'dark'}
            data-section-label="نقد و گیم"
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
  )
}
