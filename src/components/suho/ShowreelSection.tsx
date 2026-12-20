'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { PlayerItem } from './FullscreenPlayer'

const INTRO_WORDS = [
  'گزیده‌ای',
  'از',
  'ویدیوها،',
  'گزارش‌های',
  'تخصصی',
  'و',
  'کالبدشکافی‌های',
  'تیم',
  'بان‌لاگ.',
]

/**
 * Exact 1:1 Suho Sections 04 & 04b (`05_work_cover_030`, `19_showreel_intro_words`, `20_showreel_player`):
 * Continuous grainy light-grey backdrop containing:
 *  1. "در تحریریه." (`On the clock.`) full-viewport cover with monumental bottom-corner typography
 *  2. Word-by-word scrubbed opacity + slight tilt editorial statement
 *  3. Centered 16:9 Showreel Player with thin blue/emerald bottom progress bar, right above the hard cut to black `#work`
 */
export function ShowreelSection({
  onPlay,
}: {
  onPlay: (item: PlayerItem) => void
}) {
  const wordsWrapRef = useRef<HTMLDivElement>(null)
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [reelPct, setReelPct] = useState(18)

  useEffect(() => {
    const wrap = wordsWrapRef.current
    if (!wrap) return

    gsap.registerPlugin(ScrollTrigger)

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: 'top 80%',
      end: 'bottom 35%',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress
        const n = INTRO_WORDS.length
        wordRefs.current.forEach((el, idx) => {
          if (!el) return
          const wp = Math.max(0, Math.min(1, (p * (n + 1.5) - idx) / 1.4))
          el.style.opacity = String(0.18 + wp * 0.82)
          el.style.transform = `translateY(${(1 - wp) * 10}px) rotate(${(1 - wp) * 1.4}deg)`
        })
      },
    })

    const timer = setInterval(() => {
      setReelPct((v) => (v >= 100 ? 4 : v + 1.4))
    }, 120)

    return () => {
      st.kill()
      clearInterval(timer)
    }
  }, [])

  return (
    <section
      id="work-cover"
      className="s-work-intro"
      data-universe-theme="light"
      data-section-label="برگزیده‌ها"
    >
      {/* Part A: "در تحریریه." (`05_work_cover_030.png`) */}
      <div className="s-cover">
        <div className="s-cover__copy">
          <h2>در تحریریه.</h2>
          <p>گزیده‌ای از کارها و گزارش‌های ما؛ از مستندهای بلند تا بررسی‌های سریع.</p>
        </div>
      </div>

      {/* Part B: Word-by-Word Scrubbed Intro (`19_showreel_intro_words.png`) */}
      <div ref={wordsWrapRef} className="s-reel-intro">
        <h3 className="s-reel-words">
          {INTRO_WORDS.map((word, idx) => (
            <span
              key={idx}
              ref={(el) => {
                wordRefs.current[idx] = el
              }}
              className="s-reel-word"
            >
              {word}{' '}
            </span>
          ))}
        </h3>

        {/* Part C: Centered 16:9 Showreel Player with Thin Bottom Scrubber (`20_showreel_player.png`) */}
        <figure className="s-reel-figure">
          <button
            type="button"
            className="s-reel-player"
            onClick={() =>
              onPlay({
                title: 'شوریل رسمی بان‌لاگ × دیجیتال‌بان',
                subtitle: 'گزیدهٔ ویدیوهای تکنولوژی، گیمینگ، سینما و کالبدشکافی گجت‌ها',
                coverUrl: '/assets/editorial/oled.webp',
                duration: '01:30',
              })
            }
            aria-label="پخش شوریل تمام‌صفحه"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/editorial/oled.webp" alt="شوریل بان‌لاگ" className="s-reel-player__img" />
            <span className="s-reel-player__badge">SHOWREEL · پخش تمام‌صفحه</span>
            <div className="s-reel-player__bar" dir="ltr">
              <div className="s-reel-player__fill" style={{ width: `${reelPct}%` }} />
            </div>
          </button>
        </figure>
      </div>
    </section>
  )
}
