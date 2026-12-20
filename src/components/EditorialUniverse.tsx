'use client'

import type { EditorialPost, SiteConfig, ZoneId } from '../lib/zones'

export type HomeEditorialBundle = {
  settings: SiteConfig
  hotNews: EditorialPost[]
  videoFeatures: EditorialPost[]
  shortReels: EditorialPost[]
  spotlights: EditorialPost[]
}

/**
 * Clean minimal architectural continuation bands for Phase 2 dock-theme verification.
 * Phases 3–7 will populate each band 1:1 from `docs/SUHO_REFERENCE_BLUEPRINT.md`.
 */
export function EditorialUniverse({
  bundle,
}: {
  bundle: HomeEditorialBundle
  zoneCounts: Record<ZoneId, number>
}) {
  return (
    <main className="universes">
      {/* Phase 3 target: #about Warm Cream (#f5f4f0) — switches Dock to `light` */}
      <section
        id="universe-editorial"
        className="suho-placeholder suho-placeholder--cream"
        data-universe-theme="light"
        data-section-label="درباره"
      >
        <div className="suho-placeholder__inner">
          <p className="suho-placeholder__kicker">۰۲ / دربارهٔ بان‌لاگ — فاز ۳</p>
          <h2>سلام، به بان‌لاگ خوش آمدید.</h2>
          <p>
            این بخش در فاز ۳ دقیقاً مطابق مرجع `04_about_020.png` با متن وسط‌چین و ۵ ویدیو-کپسول درون‌متنی
            ساخته می‌شود. ({bundle.hotNews.length} خبر داغ از CMS آماده است.)
          </p>
        </div>
      </section>

      {/* Phase 4 target: #work Pure Black (#000) — switches Dock to `dark` */}
      <section
        id="work"
        className="suho-placeholder suho-placeholder--black"
        data-universe-theme="dark"
        data-section-label="برگزیده‌ها"
      >
        <div className="suho-placeholder__inner">
          <p className="suho-placeholder__kicker">۰۳ / برگزیده‌ها — فاز ۴</p>
          <h2>ویترین افقی پین‌شده ({bundle.videoFeatures.length} ویدیو)</h2>
        </div>
      </section>

      {/* Phase 5 target: #personal-edits Spotlight Accent — switches Dock to `accent` */}
      <section
        id="personal-edits"
        className="suho-placeholder suho-placeholder--spotlight"
        data-universe-theme="accent"
        data-section-label="نقد و گیم"
      >
        <div className="suho-placeholder__inner">
          <p className="suho-placeholder__kicker">۰۴ / اسپات‌لایت‌ها — فاز ۵</p>
          <h2>نقد گیم، سینما و بررسی گجت‌های دیجیتال‌بان</h2>
        </div>
      </section>
    </main>
  )
}
