'use client'

import { useState } from 'react'
import type { EditorialPost, SiteConfig, ZoneId } from '../lib/zones'
import { AboutSection } from './suho/AboutSection'
import { ContactAsciiFooter } from './suho/ContactAsciiFooter'
import { FullscreenPlayer, type PlayerItem } from './suho/FullscreenPlayer'
import { OffClockCover } from './suho/OffClockCover'
import { OnClockCover } from './suho/OnClockCover'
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
 * Exact 1:1 Post-Door Sequence copied from `https://suho.studio/` (24 saved screenshots):
 * 1. `#about-runway`: Grainy cream prose + 5 video pills -> tilts counterclockwise (-5.2°) over #000
 * 2. `#on-clock`: Dark cover flooded by diagonal cream wipe inverting text white -> dark charcoal
 * 3. `#showreel`: Bold 3-line headline + sharp 16:9 Showreel frame
 * 4. `#work`: Pure #000 pinned horizontal scrub rail + 1px timeline scrubber (END OF REEL)
 * 5. `#shorts-runway`: 3 staggered 9:16 cards -> exits in 3D rotateY(-22°) perspective over #000
 * 6. `#off-clock`: Giant headline overlapping dark square portal window
 * 7. `#personal-edits`: 3 radial spotlights + grainy cream flash washes + coral/gold/silver dock tints
 * 8. `#clients`: "برندها و مخاطبانی که به اعتماد بان‌لاگ تکیه دارند." + dual marquee + pixel dissolve
 * 9. `#contact`: Hairline underline form + full-bleed multi-color animated ASCII landscape footer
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

      <OnClockCover />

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
