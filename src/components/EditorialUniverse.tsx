'use client'

import { useState } from 'react'
import type { EditorialPost, SiteConfig, ZoneId } from '../lib/zones'
import { useScrollStore } from '../scroll/store'
import { AboutSection } from './suho/AboutSection'
import { ChapterCover } from './suho/ChapterCover'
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

function sceneState(idx: number, active: number) {
  if (idx === active) return 'is-active'
  return idx < active ? 'is-past' : 'is-next'
}

/**
 * Zero-Scrollbar Full-Viewport Worlds (Scenes 1–7):
 * Each world occupies exactly 100dvh (`position: fixed; inset: 0; overflow: hidden`)
 * and enters/exits with its own unique, non-repetitive cinematic transition.
 */
export function EditorialUniverse({
  bundle,
}: {
  bundle: HomeEditorialBundle
  zoneCounts: Record<ZoneId, number>
}) {
  const [activePlayer, setActivePlayer] = useState<PlayerItem | null>(null)
  const activeScene = useScrollStore((s) => s.activeScene)

  return (
    <main className="stage-worlds">
      {/* Scene 1: Circular Portal Iris Expansion */}
      <div className={`stage-scene stage-fx-iris ${sceneState(1, activeScene)}`}>
        <AboutSection hotNews={bundle.hotNews} onPlay={setActivePlayer} />
      </div>

      {/* Scene 2: Split-Aperture Horizontal Shutter */}
      <div className={`stage-scene stage-fx-shutter ${sceneState(2, activeScene)}`}>
        <ChapterCover
          id="work-cover"
          title="در تحریریه."
          subtitle="گزیده‌ای از گزارش‌های بلند، ویدیوهای تحلیلی و بررسی‌های تخصصی بان‌لاگ."
          sectionLabel="برگزیده‌ها"
        />
      </div>

      {/* Scene 3: Widescreen 2.39:1 Cinema Letterbox Open */}
      <div className={`stage-scene stage-fx-letterbox ${sceneState(3, activeScene)}`}>
        <SelectedWorkTrack
          works={bundle.videoFeatures.length ? bundle.videoFeatures : bundle.hotNews}
          onPlay={setActivePlayer}
        />
      </div>

      {/* Scene 4: 3D Perspective Flip + Unfurling 9:16 Reels */}
      <div className={`stage-scene stage-fx-flip ${sceneState(4, activeScene)}`}>
        <ShortFormTable reels={bundle.shortReels} onPlay={setActivePlayer} />
      </div>

      {/* Scene 5: Diagonal Cinema Curtain Sweep */}
      <div className={`stage-scene stage-fx-diagonal ${sceneState(5, activeScene)}`}>
        <SpotlightFilms
          spotlights={bundle.spotlights.slice(0, 1)}
          settings={bundle.settings}
          onPlay={setActivePlayer}
        />
      </div>

      {/* Scene 6: Cinema Camera Rack-Focus Zoom (Blur -> Sharp) */}
      <div className={`stage-scene stage-fx-rackfocus ${sceneState(6, activeScene)}`}>
        <TrustSection />
      </div>

      {/* Scene 7: Rising Void Portal + Hairline Contact & Multi-Color ASCII Footer */}
      <div className={`stage-scene stage-fx-void ${sceneState(7, activeScene)}`}>
        <ContactAsciiFooter settings={bundle.settings} />
      </div>

      <FullscreenPlayer item={activePlayer} onClose={() => setActivePlayer(null)} />
    </main>
  )
}
