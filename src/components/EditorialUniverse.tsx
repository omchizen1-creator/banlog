'use client'

import Link from 'next/link'
import { ArrowUpLeft, Clock, ExternalLink, Film, ShieldCheck, Sparkles, Star } from 'lucide-react'
import { ZONE_META, type EditorialPost, type SiteConfig, type ZoneId } from '../lib/zones'

export type HomeEditorialBundle = {
  settings: SiteConfig
  hotNews: EditorialPost[]
  videoFeatures: EditorialPost[]
  shortReels: EditorialPost[]
  spotlights: EditorialPost[]
}

/**
 * Multi-Universe Editorial Continuation after the 3D Owl Sanctuary:
 * - Band 1 (`light` paper-grain): Universe-Shift 3D arrival into the tactile BANLOG magazine masthead & 4-zone portals
 * - Band 2 (`dark` obsidian): High-contrast cinema/video showcase prelude (full carousel & reels land in Sections 06–07)
 * - Band 3 (`emerald` accent): Digitalban store bridge + independent CMS panel guarantee
 */
export function EditorialUniverse({
  bundle,
  zoneCounts,
}: {
  bundle: HomeEditorialBundle
  zoneCounts: Record<ZoneId, number>
}) {
  const { settings, hotNews, videoFeatures } = bundle
  const leadPost = hotNews[0]
  const zones = Object.values(ZONE_META)

  return (
    <main className="universes">
      {/* UNIVERSE 1: TACTILE LIGHT PAPER EDITORIAL (triggers DockTheme -> 'light') */}
      <section
        id="universe-editorial"
        className="u-band u-band--paper"
        data-universe-theme="light"
        data-section-label="تحریریهٔ زنده"
        data-section-eyebrow="جهان کاغذ و خبر"
      >
        <div className="u-container">
          <header className="masthead">
            <div className="masthead__meta">
              <span className="masthead__tag">
                <Sparkles size={14} />
                <span>گذار از دروازهٔ جغد به تحریریهٔ بان‌لاگ</span>
              </span>
              <span className="masthead__issue">شمارهٔ زنده · تکنولوژی، گیمینگ و سینما</span>
            </div>

            <h2 className="masthead__title">
              نبض <span>دیجیتال</span>، بازی و تصویر — با عمق تحریریه و ریتم ویدیومحور
            </h2>

            <p className="masthead__lead">
              بان‌لاگ مجلهٔ مستقل و ویدیومحور خانوادهٔ دیجیتال‌بان است؛ جایی که خبرهای فوری سخت‌افزار و هوش مصنوعی،
              نقدهای عمیق سینما و گیم، و بررسی‌های واقعی گجت‌ها بدون هیاهو کنار هم قرار می‌گیرند.
            </p>

            <div className="masthead__stats">
              <div>
                <strong>{hotNews.length + videoFeatures.length + bundle.shortReels.length + bundle.spotlights.length}+</strong>
                <span>مطلب و ویدیوی منتشرشده در CMS</span>
              </div>
              <div>
                <strong>۴ تالار</strong>
                <span>پوشش تخصصی تکنولوژی، گیم، سینما و گجت</span>
              </div>
              <div>
                <strong>پنل مستقل</strong>
                <span>تحریریهٔ ۱۰۰٪ جدا از فروشگاه دیجیتال‌بان</span>
              </div>
            </div>
          </header>

          {/* 4-Zone Portal Cards */}
          <div className="zone-grid">
            {zones.map((z, idx) => (
              <article key={z.id} className="zone-card">
                <div className="zone-card__head">
                  <span className="zone-card__num">0{idx + 1}</span>
                  <span className="zone-card__badge" style={{ borderColor: z.accent }}>
                    <span className="zone-card__dot" style={{ background: z.accent }} />
                    {z.faShort}
                  </span>
                </div>
                <h3>{z.faTitle}</h3>
                <p className="zone-card__cat">{z.faCategory}</p>
                <p className="zone-card__desc">{z.faDesc}</p>
                <div className="zone-card__foot">
                  <span>{zoneCounts[z.id] ?? 0} گزارش آماده</span>
                  <span className="zone-card__arrow">
                    مشاهده <ArrowUpLeft size={14} />
                  </span>
                </div>
              </article>
            ))}
          </div>

          {/* Live Lead Story Preview from Payload CMS */}
          {leadPost && (
            <div className="paper-lead">
              <div className="paper-lead__label">تیتر برگزیدهٔ برج جغدها</div>
              <div className="paper-lead__row">
                <div>
                  <h3>
                    <Link href={`/news/${leadPost.slug}`}>{leadPost.title}</Link>
                  </h3>
                  {leadPost.excerpt && <p>{leadPost.excerpt}</p>}
                </div>
                <div className="paper-lead__meta">
                  <span>
                    <Clock size={14} /> {leadPost.readingTime ?? 5} دقیقه مطالعه
                  </span>
                  {leadPost.rating && (
                    <span>
                      <Star size={14} /> {leadPost.rating} / 10
                    </span>
                  )}
                  <Link href={`/news/${leadPost.slug}`} className="paper-lead__cta">
                    مطالعهٔ کامل <ArrowUpLeft size={15} />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* UNIVERSE 2: DARK CINEMA & VIDEO SHOWCASE BAND (triggers DockTheme -> 'dark') */}
      <section
        id="universe-showcase"
        className="u-band u-band--dark"
        data-universe-theme="dark"
        data-section-label="ویترین ویدیو و سینما"
        data-section-eyebrow="تالار تاریک"
      >
        <div className="u-container">
          <div className="dark-head">
            <span className="dark-head__eyebrow">
              <Film size={14} />
              <span>گذار به جهان تاریک ویدیومحور</span>
            </span>
            <h2>روایت تصویریِ گجت‌ها، گیمینگ و سینما</h2>
            <p>
              اینجا داک شیشه‌ای پایین صفحه به‌صورت هوشمند به تم تاریک برمی‌گردد؛ بستر آماده برای کاروسل افقی
              ویدیوها و ریلزهای عمودی ۹:۱۶ در بخش‌های ۰۶ و ۰۷.
            </p>
          </div>

          <div className="showcase-grid">
            {videoFeatures.slice(0, 3).map((item) => (
              <Link key={item.id} href={`/news/${item.slug}`} className="showcase-card">
                <div className="showcase-card__top">
                  <span className="showcase-card__pill">{item.videoDuration ?? '۰۸:۴۵'}</span>
                  <span className="showcase-card__zone">{ZONE_META[item.zone].faTitle}</span>
                </div>
                <h3>{item.title}</h3>
                {item.excerpt && <p>{item.excerpt}</p>}
                <span className="showcase-card__link">
                  تماشا و مطالعه <ArrowUpLeft size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* UNIVERSE 3: EMERALD DIGITALBAN STORE BRIDGE (triggers DockTheme -> 'emerald') */}
      <section
        id="universe-store"
        className="u-band u-band--emerald"
        data-universe-theme="emerald"
        data-section-label="پل فروشگاه دیجیتال‌بان"
        data-section-eyebrow="اکوسیستم دیجیتال‌بان"
      >
        <div className="u-container store-bridge">
          <div>
            <span className="store-bridge__eyebrow">متصل به فروشگاه، با مدیریت کاملاً مستقل</span>
            <h2>از نقد تخصصی در بان‌لاگ تا خرید مطمئن از {settings.storeName}</h2>
            <p>
              تمام بررسی‌های گجت در بان‌لاگ مستقیماً به صفحهٔ محصول در دیجیتال‌بان لینک می‌شوند، اما پنل مدیریت
              محتوا و دسترسی نویسندگان کاملاً جدا از سیستم فروشگاه نگهداری می‌شود.
            </p>
          </div>
          <div className="store-bridge__actions">
            <a href={settings.storeUrl} target="_blank" rel="noreferrer" className="store-btn store-btn--primary">
              <span>{settings.storeCtaLabel}</span>
              <ExternalLink size={16} />
            </a>
            <Link href="/admin" className="store-btn store-btn--ghost">
              <ShieldCheck size={16} />
              <span>ورود به پنل تحریریه</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
