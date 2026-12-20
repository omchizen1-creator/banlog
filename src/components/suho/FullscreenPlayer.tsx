'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export type PlayerItem = {
  title: string
  subtitle?: string | null
  coverUrl: string
  duration?: string | null
  videoUrl?: string | null
  slug?: string | null
}

/**
 * Minimal architectural fullscreen cinema player modal (Suho style: sharp corners, hairline border).
 */
export function FullscreenPlayer({
  item,
  onClose,
}: {
  item: PlayerItem | null
  onClose: () => void
}) {
  useEffect(() => {
    if (!item) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [item, onClose])

  if (!item) return null

  const isDirectVideo = Boolean(item.videoUrl && /\.(mp4|webm)(\?|$)/i.test(item.videoUrl))

  return (
    <div className="splayer" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <div className="splayer__frame" onClick={(e) => e.stopPropagation()}>
        <div className="splayer__top">
          <span>{item.title}</span>
          <button type="button" onClick={onClose} aria-label="بستن">
            بستن ×
          </button>
        </div>

        <div className="splayer__media">
          {isDirectVideo && item.videoUrl ? (
            <video src={item.videoUrl} poster={item.coverUrl} controls autoPlay playsInline />
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.coverUrl} alt={item.title} className="splayer__kenburns" />
              <div className="splayer__scrubber">
                <div className="splayer__scrubber-fill" />
              </div>
            </>
          )}
        </div>

        <div className="splayer__foot">
          <p>{item.subtitle ?? 'پیش‌نمایش ویدیویی بان‌لاگ'}</p>
          <div className="splayer__actions">
            {item.duration && <span className="splayer__dur">{item.duration}</span>}
            {item.slug && (
              <Link href={`/news/${item.slug}`} onClick={onClose}>
                مطالعهٔ کامل ↖
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
