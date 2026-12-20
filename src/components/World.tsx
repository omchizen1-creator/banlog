'use client'

import dynamic from 'next/dynamic'
import { SmoothScroll } from '../scroll/SmoothScroll'
import { Loader } from '../loader/Loader'
import { Hud, type NewsItem } from '../hud/Hud'

// WebGL never renders on the server
const Experience = dynamic(() => import('../experience/Experience'), { ssr: false })

export function World({ news }: { news: NewsItem[] }) {
  return (
    <SmoothScroll>
      <div className="canvas-wrap">
        <Experience />
      </div>
      <Hud news={news} />
      <Loader />
      {/* The journey length: taller = slower, more cinematic camera travel */}
      <div id="scroll-track" style={{ height: '1500vh' }} aria-hidden />
    </SmoothScroll>
  )
}
