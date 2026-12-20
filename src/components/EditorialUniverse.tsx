'use client'

import { useState } from 'react'
import type { EditorialPost, SiteConfig, ZoneId } from '../lib/zones'
import { AboutSection } from './suho/AboutSection'
import { ChapterCover } from './suho/ChapterCover'
import { CinematicScrollEngine } from './suho/CinematicScrollEngine'
import { ContactAsciiFooter } from './suho/ContactAsciiFooter'
import { FullscreenPlayer, type PlayerItem } from './suho/FullscreenPlayer'
import { SelectedWorkTrack } from './suho/SelectedWorkTrack'
import { ShortFormTable } from './suho/ShortFormTable'
import { SpotlightFilms } from './suho/SpotlightFilms'
import { TrustSection } from './suho/TrustSection'

export type HomeEditorialBundle = {
  settings: SiteConfig
  hotNews: EditorialPost[]
  videoFeatures: EditorialPost[]
  shortReels: EditorialPost[]
  spotlights: EditorialPost[]
}

/**
 * Complete 1:1 Suho.studio 9-Section Architecture for BANLOG (Persian RTL):
 * 03. About (#f5f4f0 warm cream prose + 5 inline video pills)
 * 04. Chapter Cover ("در تحریریه." grainy light grey)
 * 05. Selected Work (#000000 pinned horizontal scroll track + 1px timeline scrubber)
 * 06. Short Form (grainy light grey unfurling 9:16 reels) + Chapter Cover ("خارج از تحریریه.")
 * 07. Ambient Spotlight Cards (full-viewport radial color washes + Digitalban store CTA)
 * 08. TRUST (grainy grey dual vertical marquees + DOF metrics + Canvas pixel particle dissolve)
 * 09. Contact Form (minimal hairline inputs -> Payload CMS) + Full-Bleed Multi-Color ASCII Footer
 */
export function EditorialUniverse({
  bundle,
}: {
  bundle: HomeEditorialBundle
  zoneCounts: Record<ZoneId, number>
}) {
  const [activePlayer, setActivePlayer] = useState<PlayerItem | null>(null)

  return (
    <main className="universes">
      <CinematicScrollEngine />
      <AboutSection hotNews={bundle.hotNews} onPlay={setActivePlayer} />

      <ChapterCover
        id="work-cover"
        title="در تحریریه."
        subtitle="گزیده‌ای از گزارش‌های بلند، ویدیوهای تحلیلی و بررسی‌های تخصصی بان‌لاگ."
        sectionLabel="برگزیده‌ها"
      />

      <SelectedWorkTrack
        works={bundle.videoFeatures.length ? bundle.videoFeatures : bundle.hotNews}
        onPlay={setActivePlayer}
      />

      <ShortFormTable reels={bundle.shortReels} onPlay={setActivePlayer} />

      <ChapterCover
        id="off-clock-cover"
        title="خارج از تحریریه."
        subtitle="نقدهای عمیق گیمینگ، سینما و کالبدشکافی گجت‌های فروشگاه دیجیتال‌بان."
        sectionLabel="نقد و گیم"
      />

      <SpotlightFilms
        spotlights={bundle.spotlights}
        settings={bundle.settings}
        onPlay={setActivePlayer}
      />

      <TrustSection />

      <ContactAsciiFooter settings={bundle.settings} />

      <FullscreenPlayer item={activePlayer} onClose={() => setActivePlayer(null)} />
    </main>
  )
}
