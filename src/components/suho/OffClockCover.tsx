'use client'

/**
 * Exact 1:1 Suho `"OFF THE CLOCK"` Portal Letter Cover (`08c_off_clock_portal_letter.png`):
 * Grainy light surface with massive headline where the last letter overlaps a dark square
 * portal window, revealing a soft pastel/emerald glow inside the glyph.
 */
export function OffClockCover() {
  return (
    <section
      id="off-clock"
      className="s-offclock s-grain-grey"
      data-universe-theme="light"
      data-section-label="نقد و گیم"
    >
      <div className="s-offclock__wrap">
        <div className="s-offclock__title-row">
          <h2>
            خارج از <span className="s-offclock__portal-word">تحریریه</span>
          </h2>
          <div className="s-offclock__window" aria-hidden>
            <span className="s-offclock__window-glyph">تحریریه</span>
          </div>
        </div>
        <p className="s-offclock__sub">
          چند گزارش و نقد تخصصی که وقتی قرار بود استراحت کنیم ساختیم.
        </p>
      </div>
    </section>
  )
}
