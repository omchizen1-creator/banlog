'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { EditorialPost } from '../../lib/zones'
import type { PlayerItem } from './FullscreenPlayer'

const REEL_COVERS = [
  '/assets/editorial/gaming.webp',
  '/assets/editorial/oled.webp',
  '/assets/sanctuary/exterior.webp',
]

/**
 * Exact 1:1 Suho Section 06 (`docs/suho-reference/21_shorts_light_table.png`):
 * Asymmetric editorial Light Table on textured cream-grey:
 *  - Side header ("ویدیوهای کوتاه" stacked 2-line bold title + tiny 2-line caption)
 *  - 3 vertical 9:16 cards (`210×400px`) at STAGGERED Y heights (High / Low / Medium)
 *    with differential vertical GSAP ScrollTrigger parallax!
 */
export function ShortFormTable({
  reels,
  onPlay,
}: {
  reels: EditorialPost[]
  onPlay: (item: PlayerItem) => void
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const cardRefs = useRef<(HTMLElement | null)[]>([])

  const items = reels.slice(0, 3)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    gsap.registerPlugin(ScrollTrigger)
    const mm = gsap.matchMedia()

    mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = cardRefs.current
      const tweens: gsap.core.Tween[] = []
      // Exact Suho staggered heights with opposing smooth parallax
      const offsets: [number, number][] = [
        [-45, 20],  // Card 1: high
        [95, 10],   // Card 2: low, glides up faster
        [20, -40],  // Card 3: medium, drifts higher
      ]
      cards.forEach((card, i) => {
        if (!card) return
        const [fromY, toY] = offsets[i] ?? [0, 0]
        tweens.push(
          gsap.fromTo(
            card,
            { y: fromY },
            {
              y: toY,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.7,
              },
            },
          ),
        )
      })
      return () => {
        tweens.forEach((tw) => {
          tw.scrollTrigger?.kill()
          tw.kill()
        })
      }
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="shorts"
      className="s-shorts"
      data-universe-theme="light"
      data-section-label="ریلز"
      aria-label="ویدیوهای کوتاه بان‌لاگ"
    >
      <div className="s-shorts__layout">
        {/* Exact Suho side title stack (`21_shorts_light_table.png`) */}
        <div className="s-shorts__aside">
          <h2>
            ویدیوهای
            <br />
            کوتاه
          </h2>
          <p>خلاصهٔ سریع اخبار تکنولوژی، تریلرهای گیم و گزارش‌های کوتاه سینما در بان‌لاگ.</p>
        </div>

        {/* 3 staggered vertical 9:16 Light Table cards */}
        <div className="s-shorts__stage">
          {items.map((reel, idx) => {
            const cover = reel.heroImageUrl || REEL_COVERS[idx % REEL_COVERS.length]
            return (
              <article
                key={reel.id}
                ref={(el) => {
                  cardRefs.current[idx] = el
                }}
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
                <h3 className="s-shorts__title">{reel.title}</h3>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
