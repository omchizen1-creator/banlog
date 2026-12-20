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
      {/* Fixed 3D Owl Sanctuary WebGL layer — shifts back in 3D perspective on Universe Shift */}
      <div id="sanctuary-canvas-wrap" className="canvas-wrap">
        <Experience />
      </div>

      <Hud news={hudNews} />
      <Loader />

      {/* Universe 0: 3D Owl Sanctuary Scroll Runway */}
      <section
        id="hero-runway"
        className="hero-runway"
        data-universe-theme="dark"
        data-section-label="تالار جغد"
        data-section-eyebrow="دروازهٔ ورودی"
        aria-label="تجربهٔ سه‌بعدی دروازهٔ جغد"
      />

      {/* Universes 1–3: Light Paper Editorial → Dark Cinema/Video → Emerald Digitalban Store Bridge */}
      <EditorialUniverse bundle={bundle} zoneCounts={zoneCounts} />

      {/* Floating Adaptive Frosted-Glass Bottom Dock + Upward Drawer */}
      <BottomDock settings={bundle.settings} zoneCounts={zoneCounts} />

      {/* 7-Column Staggered Vertical Refraction Wipe */}
      <PageWipe />
    </SmoothScroll>
  )
}
