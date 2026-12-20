'use client'

import type { EditorialPost } from '../../lib/zones'
import type { PlayerItem } from './FullscreenPlayer'

const REEL_COVERS = [
  '/assets/editorial/gaming.webp',
  '/assets/editorial/oled.webp',
  '/assets/sanctuary/exterior.webp',
]

const LABELS = ['تماشا', 'آزمایش گجت', 'پشت صحنه'] as const

/**
 * Exact 1:1 Suho `#shorts` (`08a_short_form_3cards.png` -> `08b_shorts_3d_tilt_away.png`):
 * - Sticky 220vh runway over pure #000 black
 * - Left/right side title column ("ویدیوهای کوتاه") + 3 STAGGERED 9:16 vertical cards
 *   (card 1 high, card 2 lower, card 3 mid-high)
 * - Exits by scaling down & rotating away in 3D perspective (`rotateY(-22deg)`) over pure black
 */
export function ShortFormTable({
  reels,
  onPlay,
}: {
  reels: EditorialPost[]
  onPlay: (item: PlayerItem) => void
}) {
  const items = reels.slice(0, 3)

  return (
    <section
      id="shorts-runway"
      className="suho-runway"
      data-universe-theme="light"
      data-section-label="ریلز"
      aria-label="ویدیوهای کوتاه بان‌لاگ"
    >
      <div className="suho-runway__sticky">
        <div id="shorts-card" className="s-shorts s-grain-grey">
          <div className="s-shorts__layout">
            <div className="s-shorts__intro">
              <h2>
                ویدیوهای
                <br />
                کوتاه
              </h2>
              <p>چند نمونه از ریلزها و آنباکسینگ‌های کوتاه بان‌لاگ.</p>
            </div>

            <div className="s-shorts__grid">
              {items.map((reel, idx) => {
                const cover = reel.heroImageUrl || REEL_COVERS[idx % REEL_COVERS.length]
                return (
                  <article
                    key={reel.id}
                    className={`s-shorts__card s-shorts__card--${idx}`}
                  >
                    <button
                      type="button"
                      className="s-shorts__frame"
                      onClick={() =>
                        onPlay({
                          title: reel.title,
                          subtitle: reel.excerpt,
                          coverUrl: cover,
                          duration: reel.videoDuration ?? '00:58',
                          videoUrl: reel.videoUrl,
                          slug: reel.slug,
                        })
                      }
                      aria-label={`تماشای ${reel.title}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={cover} alt={reel.title} />
                    </button>
                    <h3>{LABELS[idx] ?? reel.title}</h3>
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
