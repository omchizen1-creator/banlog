'use client'

/**
 * Exact 1:1 Suho "Off the Clock" Cover (`docs/suho-reference/22_off_the_clock_cover.png`):
 * Grainy light-grey surface where monumental bold display typography overlaps a dark
 * square media preview using `mix-blend-mode: difference` color inversion across the overlap!
 */
export function OffClockCover() {
  return (
    <section
      id="off-clock-cover"
      className="s-offclock"
      data-universe-theme="light"
      data-section-label="نقد و گیم"
    >
      <div className="s-offclock__stage">
        {/* Dark square media preview sitting behind the overlapping edge of the headline */}
        <div className="s-offclock__box" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/sanctuary/interior.webp" alt="" />
        </div>

        <div className="s-offclock__copy">
          <h2>خارج از تحریریه</h2>
          <p>چند نقد عمیق گیمینگ، سینما و بررسی گجت که با وسواس ویژه ساخته‌ایم.</p>
        </div>
      </div>
    </section>
  )
}
