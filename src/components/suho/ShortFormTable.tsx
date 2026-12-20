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
 * Exact 1:1 Suho Section 06 (`docs/suho-reference/08_shorts_transition_060.png`):
 * Grainy light-grey Light Table with 3 vertical 9:16 short-form video reels
 * that unfurl outward in a 3D fan as the user scrolls through.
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
      const cards = cardRefs.current.filter(Boolean) as HTMLElement[]
      if (cards.length < 3) return

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          end: 'center center',
          scrub: 0.75,
        },
      })

      // Cards start stacked tightly with slight tilt, then unfurl cleanly into a balanced triptych
      tl.fromTo(cards[0], { x: -110, rotate: -7, scale: 0.92 }, { x: 0, rotate: -2, scale: 1, ease: 'power2.out' }, 0)
      tl.fromTo(cards[1], { y: 36, scale: 0.94 }, { y: 0, scale: 1, ease: 'power2.out' }, 0)
      tl.fromTo(cards[2], { x: 110, rotate: 7, scale: 0.92 }, { x: 0, rotate: 2, scale: 1, ease: 'power2.out' }, 0)

      return () => {
        tl.scrollTrigger?.kill()
        tl.kill()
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
      <div className="s-shorts__stage">
        {items.map((reel, idx) => {
          const cover = reel.heroImageUrl || REEL_COVERS[idx % REEL_COVERS.length]
          return (
            <article
              key={reel.id}
              ref={(el) => {
                cardRefs.current[idx] = el
              }}
              className="s-shorts__card"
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
                <span className="s-shorts__dur">{reel.videoDuration ?? '00:58'}</span>
              </button>
              <div className="s-shorts__meta">
                <span>0{idx + 1}</span>
                <h3>{reel.title}</h3>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
