'use client'

import { useState } from 'react'
import type { EditorialPost, SiteConfig, ZoneId } from '../lib/zones'
import { AboutSection } from './suho/AboutSection'
import { ContactAsciiFooter } from './suho/ContactAsciiFooter'
import { FullscreenPlayer, type PlayerItem } from './suho/FullscreenPlayer'
import { OffClockCover } from './suho/OffClockCover'
import { SelectedWorkTrack } from './suho/SelectedWorkTrack'
import { ShortFormTable } from './suho/ShortFormTable'
import { ShowreelSection } from './suho/ShowreelSection'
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
 * Exact 1:1 Post-Door Sequence of `https://suho.studio/` (mapped to BANLOG Persian RTL):
 *  1. `#about` — Textured cream prose + 5 inline video pills → tilted-card Universe Shift shrink into black
 *  2. `#work-cover` — Grainy light-grey "در تحریریه." + word-by-word scrubbed intro + 16:9 Showreel Player
 *  3. `#work` — Hard cut to pure `#000` GSAP pinned horizontal scroll showcase + 1px timeline scrubber
 *  4. `#shorts` — Asymmetric Light Table (side title stack + 3 staggered-Y 9:16 cards with opposing parallax)
 *  5. `#off-clock-cover` — Grainy grey "خارج از تحریریه" overlapping dark square with `mix-blend-mode: difference`
 *  6. `#personal-edits` — Pinned 320vh crossfading full-viewport Spotlight Films (olive/coral → purple/gold → teal/dark)
 *  7. `#clients` — Giant "اعتماد" + dual vertical marquees + DOF blurred metrics + horizontal particle burst
 *  8. `#contact` — Hairline contact form wired to Payload CMS + Full-Bleed Multi-Color ASCII Landscape Footer (dock hides)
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
      <AboutSection hotNews={bundle.hotNews} onPlay={setActivePlayer} />

      <ShowreelSection onPlay={setActivePlayer} />

      <SelectedWorkTrack
        works={bundle.videoFeatures.length ? bundle.videoFeatures : bundle.hotNews}
        onPlay={setActivePlayer}
      />

      <ShortFormTable reels={bundle.shortReels} onPlay={setActivePlayer} />

      <OffClockCover />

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
