'use client'

import type { PlayerItem } from './FullscreenPlayer'

/**
 * Exact 1:1 Suho Showreel Hero (`05b_showreel_section.png`):
 * Grainy light surface, monumental 3-line centered headline above a crisp
 * sharp-edged 16:9 Showreel player frame.
 */
export function ShowreelSection({ onPlay }: { onPlay: (item: PlayerItem) => void }) {
  const reel: PlayerItem = {
    title: 'شوریل رسمی بان‌لاگ × دیجیتال‌بان',
    subtitle: 'مروری سریع بر گزارش‌های ویدیویی، کالبدشکافی گجت‌ها و تولیدات اختصاصی تحریریه.',
    coverUrl: '/assets/editorial/oled.webp',
    duration: '01:28',
  }

  return (
    <section
      id="showreel"
      className="s-showreel s-grain-grey"
      data-universe-theme="light"
      data-section-label="برگزیده‌ها"
      aria-label="شوریل بان‌لاگ"
    >
      <h2 className="s-showreel__title">
        گزیده‌ای از ویدیوها و گزارش‌هایی که برای دنیای تکنولوژی، گیم و سینما ساخته‌ایم.
      </h2>

      <button
        type="button"
        className="s-showreel__frame"
        onClick={() => onPlay(reel)}
        aria-label="باز کردن شوریل در پلیر تمام‌صفحه"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/editorial/oled.webp" alt="شوریل بان‌لاگ" />
        <span className="s-showreel__tag">SHOWREEL · BANLOG</span>
      </button>
    </section>
  )
}
