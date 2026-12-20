'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { EditorialPost } from '../../lib/zones'
import type { PlayerItem } from './FullscreenPlayer'

const COVERS = [
  '/assets/editorial/oled.webp',
  '/assets/editorial/gaming.webp',
  '/assets/sanctuary/interior.webp',
  '/assets/sanctuary/exterior.webp',
]

/**
 * Exact 1:1 Suho Section 05 (`docs/suho-reference/06_work_horizontal_040.png`):
 * Pure #000000 black, pinned GSAP horizontal scroll track, top title with tiny italic `i`
 * info button, sharp-edged (radius: 0) large 16:9 video frame with next card peeking at edge,
 * 1px hairline timeline scrubber (`0:32 —|— 0:41` / `پایان ریل`), and `↓ ادامهٔ اسکرول`.
 */
export function SelectedWorkTrack({
  works,
  onPlay,
}: {
  works: EditorialPost[]
  onPlay: (item: PlayerItem) => void
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [infoOpen, setInfoOpen] = useState<string | number | null>(null)

  const items = works.slice(0, 4)

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track || items.length < 2) return

    gsap.registerPlugin(ScrollTrigger)
    const mm = gsap.matchMedia()

    mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
      const getDist = () => Math.max(0, track.scrollWidth - window.innerWidth + 140)

      const tween = gsap.to(track, {
        x: () => getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(1200, getDist() * 1.15)}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => setProgress(self.progress),
        },
      })

      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    })

    return () => mm.revert()
  }, [items.length])

  const activeIdx = Math.min(items.length - 1, Math.round(progress * Math.max(0, items.length - 1)))
  const current = items[activeIdx]
  const totalSec = 41
  const curSec = Math.round(progress * totalSec)
  const fmt = (s: number) => `0:${String(s).padStart(2, '0')}`
  const isEnd = progress > 0.94

  return (
    <section
      ref={sectionRef}
      id="work"
      className="s-work"
      data-universe-theme="dark"
      data-section-label="برگزیده‌ها"
      aria-label="گزارش‌ها و ویدیوهای برگزیده"
    >
      {/* Top crisp tracked title + italic `i` info trigger */}
      <div className="s-work__head">
        <button
          type="button"
          className="s-work__info-btn"
          onClick={() => setInfoOpen((prev) => (prev === current?.id ? null : current?.id ?? null))}
          aria-label="جزئیات گزارش"
        >
          i
        </button>
        <h3>{current?.title ?? 'ویترین برگزیدهٔ بان‌لاگ'}</h3>
        {current && (
          <Link href={`/news/${current.slug}`} className="s-work__read">
            مطالعه ↖
          </Link>
        )}
      </div>

      {current && infoOpen === current.id && current.excerpt && (
        <div className="s-work__popover">{current.excerpt}</div>
      )}

      {/* Horizontal sharp-edged 16:9 cinema track */}
      <div className="s-work__viewport">
        <div ref={trackRef} className="s-work__track">
          {items.map((item, idx) => {
            const cover = item.heroImageUrl || COVERS[idx % COVERS.length]
            return (
              <figure key={item.id} className="s-work__slide">
                <button
                  type="button"
                  className="s-work__frame"
                  onClick={() =>
                    onPlay({
                      title: item.title,
                      subtitle: item.excerpt,
                      coverUrl: cover,
                      duration: item.videoDuration ?? '08:42',
                      videoUrl: item.videoUrl,
                      slug: item.slug,
                    })
                  }
                  aria-label={`پخش ${item.title}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cover} alt={item.title} />
                </button>
              </figure>
            )
          })}
        </div>
      </div>

      {/* Exact Suho 1px Hairline Timeline Scrubber + ↓ KEEP SCROLLING */}
      <div className="s-work__timeline">
        <div className="s-work__bar" dir="ltr">
          <div className="s-work__bar-fill" style={{ width: `${Math.max(4, progress * 100)}%` }} />
          <div className="s-work__bar-tick" style={{ left: `${Math.max(4, progress * 100)}%` }} />
        </div>
        <div className="s-work__times" dir="ltr">
          <span>{isEnd ? 'END OF REEL' : fmt(curSec)}</span>
          <span>{current?.videoDuration ?? '0:41'}</span>
        </div>
        <div className="s-work__cue">
          <span>↓</span> {isEnd ? 'ویدیوهای کوتاه' : 'ادامهٔ اسکرول'}
        </div>
      </div>
    </section>
  )
}
