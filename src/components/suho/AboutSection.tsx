'use client'

import type { EditorialPost } from '../../lib/zones'
import type { PlayerItem } from './FullscreenPlayer'

/**
 * Exact 1:1 Suho Section 03 (`docs/suho-reference/04_about_020.png`):
 * Pure warm cream (#f5f4f0), ZERO clutter, ZERO badges/cards.
 * Centered generous editorial prose with 5 rounded-rectangle inline video triggers.
 */
export function AboutSection({
  hotNews,
  onPlay,
}: {
  hotNews: EditorialPost[]
  onPlay: (item: PlayerItem) => void
}) {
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
      id="universe-editorial"
      className="s-about"
      data-universe-theme="light"
      data-section-label="درباره"
      aria-label="دربارهٔ بان‌لاگ"
    >
      <div className="s-about__inner">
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
    </section>
  )
}
