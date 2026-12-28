'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { BookOpen, Feather, Menu, Search, Sparkles, X } from 'lucide-react'
import { PUBLIC_NAV_CATEGORIES } from '../lib/editorial-sections'
import { usePreferencesStore } from '../store/usePreferencesStore'

const COMPANION_LABELS = {
  full: 'پویایی: فعال',
  reduced: 'پویایی: آرام',
  off: 'پویایی: خاموش',
} as const

/**
 * Discreet persistent editorial header providing immediate access to all core sections,
 * search, Direct Reading Mode toggle, and Living Environment motion preference.
 */
export function EditorialNav({ showModeSwitch = true }: { showModeSwitch?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const companionMode = usePreferencesStore((s) => s.companionMode)
  const readingMode = usePreferencesStore((s) => s.readingMode)
  const cycleCompanionMode = usePreferencesStore((s) => s.cycleCompanionMode)
  const setReadingMode = usePreferencesStore((s) => s.setReadingMode)
  const hydrate = usePreferencesStore((s) => s.hydrate)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <>
      <header className="enav" role="banner">
        <div className="enav__inner">
          {/* Brand: Official BANLOG Owl identity */}
          <Link href="/" className="enav__brand" aria-label="بان‌لاگ — صفحه اصلی">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/brand/owl-logo.webp" alt="" width={28} height={28} />
            <span className="enav__brand-text">
              <strong>BANLOG</strong>
              <small>بان‌لاگ</small>
            </span>
          </Link>

          {/* Primary Persistent Editorial Links */}
          <nav className="enav__links" aria-label="ناوبری اصلی نشریه بان‌لاگ">
            {PUBLIC_NAV_CATEGORIES.map((item) => (
              <Link key={item.key} href={item.href} className="enav__link">
                {item.label}
              </Link>
            ))}
            <Link href="/news?focus=search" className="enav__link enav__link--search" aria-label="جست‌وجو در مطالب">
              <Search size={14} aria-hidden />
              <span>جست‌وجو</span>
            </Link>
          </nav>

          {/* Discreet Utility Controls: Direct Mode + Owl Companion Preference + Mobile Menu */}
          <div className="enav__tools">
            {showModeSwitch && (
              <button
                type="button"
                className={`enav__pill ${readingMode === 'direct' ? 'is-active' : ''}`}
                onClick={() => setReadingMode(readingMode === 'direct' ? 'cinematic' : 'direct')}
                title="جابه‌جایی بین جهان سینمایی و حالت مطالعهٔ مستقیم بدون از دست دادن مسیر"
              >
                {readingMode === 'direct' ? <Sparkles size={13} aria-hidden /> : <BookOpen size={13} aria-hidden />}
                <span>{readingMode === 'direct' ? 'جهان سینمایی' : 'مطالعه مستقیم'}</span>
              </button>
            )}

            <button
              type="button"
              className={`enav__pill enav__pill--owl ${companionMode !== 'full' ? 'is-muted' : ''}`}
              onClick={cycleCompanionMode}
              title="تنظیم پویایی و جزئیات متحرک محیط (فعال / آرام / خاموش)"
              aria-label={`تنظیم پویایی محیط: وضعیت فعلی ${COMPANION_LABELS[companionMode]}`}
            >
              <Feather size={13} aria-hidden />
              <span>{COMPANION_LABELS[companionMode]}</span>
            </button>

            <button
              type="button"
              className="enav__burger"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'بستن منوی ناوبری' : 'باز کردن منوی ناوبری'}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="enav-drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <nav
            className="enav-drawer"
            aria-label="فهرست موبایل بان‌لاگ"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="enav-drawer__head">
              <strong>فهرست بان‌لاگ</strong>
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="بستن منو">
                <X size={18} />
              </button>
            </div>
            <div className="enav-drawer__links">
              {PUBLIC_NAV_CATEGORIES.map((item) => (
                <Link key={item.key} href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </Link>
              ))}
              <Link href="/news?focus=search" onClick={() => setMenuOpen(false)}>
                جست‌وجو در آرشیو
              </Link>
            </div>
            <div className="enav-drawer__controls">
              {showModeSwitch && (
                <button
                  type="button"
                  className="enav__pill"
                  onClick={() => {
                    setReadingMode(readingMode === 'direct' ? 'cinematic' : 'direct')
                    setMenuOpen(false)
                  }}
                >
                  {readingMode === 'direct' ? 'بازگشت به جهان سینمایی' : 'فعال‌سازی حالت مطالعه مستقیم'}
                </button>
              )}
              <button type="button" className="enav__pill" onClick={cycleCompanionMode}>
                {COMPANION_LABELS[companionMode]}
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  )
}
