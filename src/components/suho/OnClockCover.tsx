'use client'

/**
 * Exact 1:1 Suho `"On the clock."` Diagonal Cream Wipe Cover
 * (`05a_on_clock_dark_diag_wipe.png` -> `05_work_cover_030.png`):
 * - Base layer: dark #06070c with white display headline at bottom corner
 * - Masked cream layer (#on-clock-wipe): sweeps diagonally from bottom-left across
 *   the viewport, inverting the exact same headline from white -> dark charcoal!
 */
export function OnClockCover() {
  return (
    <section
      id="on-clock"
      className="s-onclock"
      data-universe-theme="dark"
      data-section-label="برگزیده‌ها"
    >
      <div className="s-onclock__sticky">
        {/* Layer 1: Dark base with white headline */}
        <div className="s-onclock__layer s-onclock__layer--dark">
          <div className="s-onclock__copy">
            <h2>در تحریریه.</h2>
            <p>گزیده‌ای از گزارش‌های بلند، ویدیوهای تحلیلی و بررسی‌های تخصصی بان‌لاگ.</p>
          </div>
        </div>

        {/* Layer 2: Grainy cream diagonal wipe inverting headline to dark charcoal */}
        <div id="on-clock-wipe" className="s-onclock__layer s-onclock__layer--light s-grain-cream">
          <div className="s-onclock__copy">
            <h2>در تحریریه.</h2>
            <p>گزیده‌ای از گزارش‌های بلند، ویدیوهای تحلیلی و بررسی‌های تخصصی بان‌لاگ.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
