'use client'

import type { EditorialPost } from '../../lib/zones'
import type { PlayerItem } from './FullscreenPlayer'

/**
 * Exact 1:1 Suho `#about` Universe Shift (`03b_door_to_about_rise.png` -> `04_about_020.png` -> `04b_about_tilt_out_card.png`):
 * - Lives inside a 220vh sticky runway over pure #000 black
 * - Grainy cream sheet rises from the bottom over the dark hero outro
 * - Reveals 5 rounded-rectangle inline video pills sequentially (1st pill is larger on line 1)
 * - Detaches into a scaled-down, counterclockwise-tilted (-5.2°) rounded cream card over pure #000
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
      title: 'بان‌لاگ — مجلهٔ ویدیومحور دیجیتال‌بان',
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
      id="about-runway"
      className="suho-runway"
      data-universe-theme="light"
      data-section-label="درباره"
      aria-label="دربارهٔ بان‌لاگ"
    >
      <div className="suho-runway__sticky">
        <div id="about-card" className="s-about s-grain-cream">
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
              <span>سه سال پیش از دل دیجیتال‌بان شروع کردیم با</span>
              <button
                type="button"
                className="s-about__pill"
                onClick={() => onPlay(pills[1])}
                aria-label={pills[1].title}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pills[1].coverUrl} alt="" />
              </button>
              <span>گزارش‌های تکنولوژی و عاشق</span>
            </p>

            <p className="s-about__line">
              <span>روایت تصویری شدیم؛ از گیمینگ</span>
              <button
                type="button"
                className="s-about__pill"
                onClick={() => onPlay(pills[2])}
                aria-label={pills[2].title}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pills[2].coverUrl} alt="" />
              </button>
              <span>تا بررسی گجت‌ها</span>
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
