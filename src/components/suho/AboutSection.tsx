'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { EditorialPost } from '../../lib/zones'
import { useScrollStore } from '../../scroll/store'
import type { PlayerItem } from './FullscreenPlayer'

/**
 * Exact 1:1 Suho Section 03 (`15_universe_shift_entry`, `04_about_020`, `16_about_tilted_card_exit`, `17_about_card_shrink`):
 * - Pinned `260vh` runway inside pure `#000` black
 * - Full-bleed textured cream `#f5f4f0` prose with 5 inline rounded-rectangle video pills
 * - On exit (`progress 0.52 → 1.0`), the ENTIRE cream screen detaches into a rounded-corner card,
 *   tilts counterclockwise (`-5.5deg`), and shrinks (`scale: 0.56`) into `#000` black while auto-hiding the Bottom Dock!
 */
export function AboutSection({
  hotNews,
  onPlay,
}: {
  hotNews: EditorialPost[]
  onPlay: (item: PlayerItem) => void
}) {
  const runwayRef = useRef<HTMLElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const proseRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const runway = runwayRef.current
    const card = cardRef.current
    const prose = proseRef.current
    if (!runway || !card || !prose) return

    gsap.registerPlugin(ScrollTrigger)

    const st = ScrollTrigger.create({
      trigger: runway,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress
        // Entry sharpen (0 -> 0.16)
        const entryBlur = Math.max(0, (0.14 - p) / 0.14) * 5
        prose.style.filter = entryBlur > 0.1 ? `blur(${entryBlur.toFixed(1)}px)` : 'none'

        // Exact Suho Tilted-Card Universe Shift Exit (0.50 -> 1.0)
        const exitT = Math.max(0, Math.min(1, (p - 0.5) / 0.5))
        const eased = exitT * exitT * (3 - 2 * exitT)
        const scale = 1 - eased * 0.44
        const rot = -eased * 5.2
        const radius = Math.round(eased * 18)

        card.style.transform = `scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`
        card.style.borderRadius = `${radius}px`

        // Auto-hide Bottom Dock during the tilted card shrink (exact Suho behavior)
        if (exitT > 0.12 && exitT < 0.98) {
          useScrollStore.getState().setDockTheme('hidden')
        } else if (exitT <= 0.12 && p > 0.01) {
          useScrollStore.getState().setDockTheme('light')
          useScrollStore.getState().setActiveSection({ id: 'about', label: 'درباره' })
        }
      },
    })

    return () => st.kill()
  }, [])

  const pills: PlayerItem[] = [
    {
      title: 'معرفی بان‌لاگ — مجلهٔ ویدیومحور دیجیتال‌بان',
      subtitle: 'نبض تکنولوژی، گیمینگ و سینما با عمق تحریریه.',
      coverUrl: '/assets/sanctuary/interior.webp',
      duration: '01:45',
      slug: hotNews[0]?.slug ?? null,
    },
    {
      title: 'اخبار داغ برج جغدها',
      subtitle: hotNews[0]?.title ?? 'گزارش‌های لحظه‌ای دنیای فناوری و سخت‌افزار.',
      coverUrl: '/assets/editorial/oled.webp',
      duration: '06:20',
      slug: hotNews[0]?.slug ?? null,
    },
    {
      title: 'نقد و بررسی تخصصی گیمینگ',
      subtitle: hotNews[1]?.title ?? 'از کنسول‌های دستی تا بازی‌های بزرگ سال.',
      coverUrl: '/assets/editorial/gaming.webp',
      duration: '11:15',
      slug: hotNews[1]?.slug ?? null,
    },
    {
      title: 'کالبدشکافی گجت‌ها و راهنمای خرید دیجیتال‌بان',
      subtitle: 'تست واقعی و بی‌طرفانه پیش از انتخاب و خرید.',
      coverUrl: '/assets/editorial/oled.webp',
      duration: '08:42',
      slug: hotNews[2]?.slug ?? null,
    },
    {
      title: 'سینما، جلوه‌های ویژه و فرهنگ دیجیتال',
      subtitle: 'تحلیل‌های عمیق و روایت‌های تصویری از دنیای سینما.',
      coverUrl: '/assets/sanctuary/exterior.webp',
      duration: '07:10',
      slug: hotNews[3]?.slug ?? null,
    },
  ]

  return (
    <section
      ref={runwayRef}
      id="about"
      className="s-about-runway"
      data-universe-theme="light"
      data-section-label="درباره"
      aria-label="دربارهٔ بان‌لاگ"
    >
      <div className="s-about-sticky">
        <div ref={cardRef} className="s-about-card">
          <div ref={proseRef} className="s-about__inner">
            <p className="s-about__line s-about__line--lead">
              <span>سلام، خوش آمدید. اینجا</span>
              <button
                type="button"
                className="s-about__pill s-about__pill--hero"
                onClick={() => onPlay(pills[0])}
                aria-label={pills[0].title}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pills[0].coverUrl} alt="" />
              </button>
              <span>بان‌لاگ است.</span>
            </p>

            <p className="s-about__line">
              <span>ما از دل خانوادهٔ دیجیتال‌بان شروع کردیم تا خبرهای</span>
              <button
                type="button"
                className="s-about__pill"
                onClick={() => onPlay(pills[1])}
                aria-label={pills[1].title}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pills[1].coverUrl} alt="" />
              </button>
              <span>تکنولوژی و سخت‌افزار را دقیق و بدون حاشیه بگوییم.</span>
            </p>

            <p className="s-about__line">
              <span>عاشق روایت ویدیویی هستیم؛ از گیمینگ</span>
              <button
                type="button"
                className="s-about__pill"
                onClick={() => onPlay(pills[2])}
                aria-label={pills[2].title}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pills[2].coverUrl} alt="" />
              </button>
              <span>تا بررسی واقعی گجت‌ها</span>
              <button
                type="button"
                className="s-about__pill"
                onClick={() => onPlay(pills[3])}
                aria-label={pills[3].title}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pills[3].coverUrl} alt="" />
              </button>
              <span>و تحلیل سینما</span>
              <button
                type="button"
                className="s-about__pill"
                onClick={() => onPlay(pills[4])}
                aria-label={pills[4].title}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pills[4].coverUrl} alt="" />
              </button>
              <span>در سبک‌های متفاوت.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
