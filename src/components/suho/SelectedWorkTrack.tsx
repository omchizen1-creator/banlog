'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { EditorialPost } from '../../lib/zones'
import { useScrollStore } from '../../scroll/store'
import type { PlayerItem } from './FullscreenPlayer'

const COVERS = [
  '/assets/editorial/oled.webp',
  '/assets/editorial/gaming.webp',
  '/assets/sanctuary/interior.webp',
]

/**
 * Scene 3 — Pure-Black Full-Viewport 16:9 Cinema Showcase controlled by
 * `workSlide` (wheel/swipe/arrows glide smoothly horizontally between slides).
 */
export function SelectedWorkTrack({
  works,
  onPlay,
}: {
  works: EditorialPost[]
  onPlay: (item: PlayerItem) => void
}) {
  const workSlide = useScrollStore((s) => s.workSlide)
  const setWorkSlide = useScrollStore((s) => s.setWorkSlide)
  const [infoOpen, setInfoOpen] = useState(false)

  const items = works.slice(0, 3)
  const current = items[workSlide] ?? items[0]
  const progress = items.length > 1 ? workSlide / (items.length - 1) : 1
  const pct = `${Math.max(8, Math.round(progress * 100))}%`

  return (
    <section id="work" className="s-work s-work--stage" aria-label="گزارش‌ها و ویدیوهای برگزیده">
      <div className="s-work__head">
        <button
          type="button"
          className="s-work__info-btn"
          onClick={() => setInfoOpen((v) => !v)}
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

      {infoOpen && current?.excerpt && <div className="s-work__popover">{current.excerpt}</div>}

      <div className="s-work__viewport">
        <div
          className="s-work__track s-work__track--stage"
          style={{ transform: `translate3d(${workSlide * 82}vw, 0, 0)` }}
        >
          {items.map((item, idx) => {
            const cover = item.heroImageUrl || COVERS[idx % COVERS.length]
            const active = idx === workSlide
            return (
              <figure key={item.id} className={`s-work__slide ${active ? 's-work__slide--active' : ''}`}>
                <button
                  type="button"
                  className="s-work__frame"
                  onClick={() => {
                    if (!active) setWorkSlide(idx)
                    else
                      onPlay({
                        title: item.title,
                        subtitle: item.excerpt,
                        coverUrl: cover,
                        duration: item.videoDuration ?? '08:42',
                        videoUrl: item.videoUrl,
                        slug: item.slug,
                      })
                  }}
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

      <div className="s-work__timeline">
        <div className="s-work__bar" dir="ltr">
          <div className="s-work__bar-fill" style={{ width: pct }} />
          <div className="s-work__bar-tick" style={{ left: pct }} />
        </div>
        <div className="s-work__times" dir="ltr">
          <span>{workSlide === items.length - 1 ? 'END OF REEL' : `0${workSlide + 1} / 0${items.length}`}</span>
          <span>{current?.videoDuration ?? '08:42'}</span>
        </div>
        <div className="s-work__cue">
          <span>↓</span> {workSlide === items.length - 1 ? 'اسکرول برای ریلزها' : 'اسکرول برای ویدیوی بعدی'}
        </div>
      </div>
    </section>
  )
}
