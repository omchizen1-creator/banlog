'use client'

import dynamic from 'next/dynamic'
import { SmoothScroll } from '../scroll/SmoothScroll'
import { Loader } from '../loader/Loader'
import { Hud } from '../hud/Hud'
import { BottomDock, type DockZoneCounts } from './BottomDock'
import { EditorialUniverse, type HomeEditorialBundle } from './EditorialUniverse'
import { PageWipe } from './PageWipe'

// WebGL never renders on the server
const Experience = dynamic(() => import('../experience/Experience'), { ssr: false })

export function World({
  bundle,
  zoneCounts,
}: {
  bundle: HomeEditorialBundle
  zoneCounts: DockZoneCounts
}) {
  const hudNews = bundle.hotNews.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    publishedAt: p.publishedAt,
  }))

  return (
    <SmoothScroll>
      {/* Fixed 3D Owl Sanctuary WebGL Stage (auto-pauses past Universe Shift) */}
      <div id="sanctuary-canvas-wrap" className="canvas-wrap">
        <Experience />
      </div>

      <Hud news={hudNews} />
      <Loader />

      {/* Hero 3D Scroll Runway (hidden scrollbar via CSS + Lenis smooth scroll) */}
      <section
        id="hero-runway"
        className="hero-runway"
        data-universe-theme="dark"
        data-section-label="خانه"
        aria-label="تجربهٔ سه‌بعدی دروازهٔ جغد"
      />

      {/* Exact 1:1 Suho Post-Door Experience */}
      <EditorialUniverse bundle={bundle} zoneCounts={zoneCounts} />

      {/* Swapped & Framed 3-Element Rectangular Adaptive Bottom Dock */}
      <BottomDock settings={bundle.settings} zoneCounts={zoneCounts} />

      <PageWipe />
    </SmoothScroll>
  )
}
