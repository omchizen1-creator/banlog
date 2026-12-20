'use client'

import dynamic from 'next/dynamic'
import { Loader } from '../loader/Loader'
import { Hud } from '../hud/Hud'
import { BottomDock, type DockZoneCounts } from './BottomDock'
import { EditorialUniverse, type HomeEditorialBundle } from './EditorialUniverse'
import { PageWipe } from './PageWipe'
import { StageViewportEngine } from './suho/StageViewportEngine'
import { useScrollStore } from '../scroll/store'

// WebGL never renders on the server
const Experience = dynamic(() => import('../experience/Experience'), { ssr: false })

export function World({
  bundle,
  zoneCounts,
}: {
  bundle: HomeEditorialBundle
  zoneCounts: DockZoneCounts
}) {
  const activeScene = useScrollStore((s) => s.activeScene)

  const hudNews = bundle.hotNews.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    publishedAt: p.publishedAt,
  }))

  return (
    <StageViewportEngine>
      {/* Scene 0: Fixed 100dvh 3D Owl Sanctuary WebGL Stage */}
      <div
        id="sanctuary-canvas-wrap"
        className={`stage-scene stage-scene--hero ${activeScene === 0 ? 'is-active' : 'is-past'}`}
      >
        <div className="canvas-wrap">
          <Experience />
        </div>
        <Hud news={hudNews} />
      </div>

      {/* Scenes 1–7: Full-Viewport Fixed Worlds with Unique Cinematic Transitions */}
      <EditorialUniverse bundle={bundle} zoneCounts={zoneCounts} />

      <Loader />
      <BottomDock settings={bundle.settings} zoneCounts={zoneCounts} />
      <PageWipe />
    </StageViewportEngine>
  )
}
