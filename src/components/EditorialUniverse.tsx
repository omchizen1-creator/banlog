'use client'

import { useState } from 'react'
import type { EditorialPost, SiteConfig, ZoneId } from '../lib/zones'
import { ContactAsciiFooter } from './suho/ContactAsciiFooter'
import { FullscreenPlayer, type PlayerItem } from './suho/FullscreenPlayer'
import { SelectedWorkTrack } from './suho/SelectedWorkTrack'
import { ShortFormTable } from './suho/ShortFormTable'
import { ShowreelSection } from './suho/ShowreelSection'
import { SpotlightFilms } from './suho/SpotlightFilms'

export type HomeEditorialBundle = {
  settings: SiteConfig
  dbError?: boolean
  allPosts: EditorialPost[]
  paperWorldStories: EditorialPost[]
  hotNews: EditorialPost[]
  videoFeatures: EditorialPost[]
  shortReels: EditorialPost[]
  spotlights: EditorialPost[]
}

/**
 * BANLOG Public Editorial Universe:
 * Post-castle editorial environments driven by live Payload CMS content.
 * Superseded Suho-clone sections (`AboutSection`, `OffClockCover`, fake-metric `TrustSection`)
 * have been retired to make way for BANLOG's original editorial worlds.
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
      <div id="paper-world" data-universe-theme="dark" data-section-label="جهانِ بین سطرها" />

      <ShowreelSection onPlay={setActivePlayer} />

      <SelectedWorkTrack
        works={bundle.videoFeatures.length ? bundle.videoFeatures : bundle.hotNews}
        onPlay={setActivePlayer}
      />

      <ShortFormTable reels={bundle.shortReels} onPlay={setActivePlayer} />

      <SpotlightFilms
        spotlights={bundle.spotlights}
        settings={bundle.settings}
        onPlay={setActivePlayer}
      />

      <ContactAsciiFooter settings={bundle.settings} />

      <FullscreenPlayer item={activePlayer} onClose={() => setActivePlayer(null)} />
    </main>
  )
}
