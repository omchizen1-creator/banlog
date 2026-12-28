'use client'

import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import { SmoothScroll } from '../scroll/SmoothScroll'
import { Loader } from '../loader/Loader'
import { Hud } from '../hud/Hud'
import { BottomDock, type DockZoneCounts } from './BottomDock'
import { DirectReadingView } from './DirectReadingView'
import { EditorialNav } from './EditorialNav'
import { EditorialUniverse, type HomeEditorialBundle } from './EditorialUniverse'
import { PageWipe } from './PageWipe'
import { usePreferencesStore } from '../store/usePreferencesStore'

// WebGL never renders on the server
const Experience = dynamic(() => import('../experience/Experience'), { ssr: false })

export function World({
  bundle,
  zoneCounts,
}: {
  bundle: HomeEditorialBundle
  zoneCounts: DockZoneCounts
}) {
  const readingMode = usePreferencesStore((s) => s.readingMode)
  const hydrate = usePreferencesStore((s) => s.hydrate)
  const refreshWorldClock = usePreferencesStore((s) => s.refreshWorldClock)

  useEffect(() => {
    hydrate()
    const tick = () => {
      if (!document.hidden) {
        refreshWorldClock()
      }
    }
    const timer = window.setInterval(tick, 60_000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [hydrate, refreshWorldClock])

  const hudNews = bundle.hotNews.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    publishedAt: p.publishedAt,
  }))

  if (readingMode === 'direct') {
    return (
      <>
        <EditorialNav showModeSwitch />
        <DirectReadingView posts={bundle.allPosts} dbError={bundle.dbError} />
      </>
    )
  }

  return (
    <SmoothScroll>
      <EditorialNav showModeSwitch />

      {/* Fixed 3D Owl Sanctuary WebGL layer — pauses cleanly on Castle Exit into Paper World */}
      <div id="sanctuary-canvas-wrap" className="canvas-wrap">
        <Experience />
      </div>

      <Hud news={hudNews} />
      <Loader />

      {/* Section 01: 3D Owl Sanctuary Castle Scroll Runway */}
      <section
        id="hero-runway"
        className="hero-runway"
        data-universe-theme="dark"
        data-section-label="قلعهٔ بان‌لاگ"
        aria-label="تجربهٔ سه‌بعدی قلعه و جغد بان‌لاگ"
      />

      {/* Section 02 («جهانِ بین سطرها») + Editorial Universe */}
      <EditorialUniverse bundle={bundle} zoneCounts={zoneCounts} />

      {/* Adaptive Bottom Navigation Dock */}
      <BottomDock settings={bundle.settings} zoneCounts={zoneCounts} />

      {/* Staggered Vertical Refraction Wipe */}
      <PageWipe />
    </SmoothScroll>
  )
}
