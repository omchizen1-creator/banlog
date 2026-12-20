'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { ArrowUpLeft, Compass, ExternalLink, Flame, Layers, Menu, ShieldCheck, X } from 'lucide-react'
import { useScrollStore } from '../scroll/store'
import { ZONE_META, type SiteConfig, type ZoneId } from '../lib/zones'

export type DockZoneCounts = Record<ZoneId, number>

/**
 * Floating Adaptive Frosted-Glass Bottom Dock + Upward Drawer (Suho craft, Persian RTL).
 * Automatically adapts between `dark` (3D Sanctuary / Cinema), `light` (Editorial Paper),
 * and `emerald` (Digitalban Store Bridge) as the user scrolls across universes.
 */
export function BottomDock({
  settings,
  zoneCounts,
}: {
  settings: SiteConfig
  zoneCounts: DockZoneCounts
}) {
  const theme = useScrollStore((s) => s.dockTheme)
  const active = useScrollStore((s) => s.activeSection)
  const drawerOpen = useScrollStore((s) => s.drawerOpen)
  const toggleDrawer = useScrollStore((s) => s.toggleDrawer)
  const setDrawerOpen = useScrollStore((s) => s.setDrawerOpen)
  const navigateToSection = useScrollStore((s) => s.navigateToSection)

  // Close drawer on Escape
  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen, setDrawerOpen])

  const zones = Object.values(ZONE_META)

  return (
    <>
      {drawerOpen && (
        <div
          className="dock-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden
        />
      )}

      <div className={`dock-shell dock-shell--${theme}`}>
        {/* Upward Frosted-Glass Drawer */}
        <aside
          className={`dock-drawer ${drawerOpen ? 'dock-drawer--open' : ''}`}
          aria-hidden={!drawerOpen}
          aria-label="فهرست بخش‌های بان‌لاگ"
        >
          <div className="dock-drawer__head">
            <div>
              <span className="dock-drawer__eyebrow">نقشهٔ تالارهای بان‌لاگ</span>
              <h3>کاوش در دنیای دیجیتال، گیمینگ و سینما</h3>
            </div>
            <Link href="/admin" className="dock-drawer__admin" onClick={() => setDrawerOpen(false)}>
              <ShieldCheck size={14} />
              <span>پنل تحریریه</span>
            </Link>
          </div>

          <div className="dock-drawer__zones">
            {zones.map((z) => (
              <button
                key={z.id}
                type="button"
                className="dock-zone-card"
                onClick={() => navigateToSection('#universe-editorial', { wipe: true })}
              >
                <div className="dock-zone-card__top">
                  <span className="dock-zone-card__dot" style={{ background: z.accent }} />
                  <span className="dock-zone-card__cat">{z.faShort}</span>
                  <span className="dock-zone-card__count">{zoneCounts[z.id] ?? 0} مطلب</span>
                </div>
                <strong>{z.faTitle}</strong>
                <p>{z.faCategory}</p>
              </button>
            ))}
          </div>

          <div className="dock-drawer__foot">
            <div className="dock-drawer__jumps">
              <button type="button" onClick={() => navigateToSection('#top', { wipe: true })}>
                دروازهٔ سه‌بعدی
              </button>
              <button type="button" onClick={() => navigateToSection('#universe-editorial', { wipe: true })}>
                تحریریهٔ زنده
              </button>
              <button type="button" onClick={() => navigateToSection('#universe-showcase', { wipe: true })}>
                ویترین ویدیو
              </button>
              <button type="button" onClick={() => navigateToSection('#universe-store', { wipe: true })}>
                فروشگاه دیجیتال‌بان
              </button>
            </div>
            <a
              href={settings.storeUrl}
              target="_blank"
              rel="noreferrer"
              className="dock-drawer__store"
            >
              <span>{settings.storeName}</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </aside>

        {/* Main Floating Adaptive Pill */}
        <nav className="dock" aria-label="ناوبری شناور بان‌لاگ">
          <button
            type="button"
            className="dock__brand"
            onClick={() => navigateToSection('#top', { wipe: true })}
            title="بازگشت به دروازهٔ جغد"
          >
            <svg viewBox="0 0 64 64" width="24" height="24" className="dock__owl" aria-hidden>
              <path
                d="M32 8 C19 8 12 18 12 31 C12 46 22 55 32 57 C42 55 52 46 52 31 C52 18 45 8 32 8 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              />
              <circle cx="24" cy="30" r="5.5" fill="none" stroke="#ffb35c" strokeWidth="2.8" />
              <circle cx="40" cy="30" r="5.5" fill="none" stroke="#ffb35c" strokeWidth="2.8" />
              <path d="M32 35 L29 40 L32 43 L35 40 Z" fill="#2dffb0" />
            </svg>
            <span className="dock__brand-name">{settings.siteName}</span>
          </button>

          <div className="dock__divider" aria-hidden />

          <div className="dock__status" aria-live="polite">
            <span className="dock__pulse" />
            <span className="dock__label">{active.label}</span>
          </div>

          <div className="dock__links">
            <button
              type="button"
              className="dock__pill"
              onClick={() => navigateToSection('#universe-editorial', { wipe: true })}
            >
              <Flame size={14} />
              <span>تحریریه</span>
            </button>
            <button
              type="button"
              className="dock__pill"
              onClick={() => navigateToSection('#universe-showcase', { wipe: true })}
            >
              <Layers size={14} />
              <span>ویدیو</span>
            </button>
            <a
              href={settings.storeUrl}
              target="_blank"
              rel="noreferrer"
              className="dock__pill dock__pill--store"
            >
              <Compass size={14} />
              <span>دیجیتال‌بان</span>
              <ArrowUpLeft size={13} />
            </a>
          </div>

          <button
            type="button"
            className={`dock__menu ${drawerOpen ? 'dock__menu--active' : ''}`}
            onClick={toggleDrawer}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? 'بستن فهرست' : 'باز کردن فهرست'}
          >
            {drawerOpen ? <X size={16} /> : <Menu size={16} />}
            <span>{drawerOpen ? 'بستن' : 'فهرست'}</span>
          </button>
        </nav>
      </div>
    </>
  )
}
