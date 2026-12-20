'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useScrollStore } from '../scroll/store'
import type { SiteConfig, ZoneId } from '../lib/zones'

export type DockZoneCounts = Record<ZoneId, number>

const NAV_ITEMS = [
  { id: 'about', label: 'درباره', target: '#about' },
  { id: 'work', label: 'برگزیده‌ها', target: '#work-cover' },
  { id: 'shorts', label: 'ریلز', target: '#shorts' },
  { id: 'personal-edits', label: 'نقد و گیم', target: '#off-clock-cover' },
  { id: 'clients', label: 'اعتماد', target: '#clients' },
] as const

/**
 * Exact 1:1 Suho Unified Expanding Rectangular Dock (`docs/suho-reference/18_open_menu_drawer.png`):
 * - Single seamless sharp-bordered frosted box (`~456px` wide, `border-radius: 0`)
 * - Expands UPWARD as one unified container (NOT a separate detached box!)
 * - Clean vertical stack of large links (no hairline dividers between links) + small "تماس با تحریریه"
 * - Swapped & cleanly framed 56px icon cells at the bottom rail (`=` start, Owl mark end)
 * - Auto-hides cleanly during `#about` tilted-card Universe Shift exit and at 100% ASCII footer
 */
export function BottomDock({
  settings,
}: {
  settings: SiteConfig
  zoneCounts?: DockZoneCounts
}) {
  const theme = useScrollStore((s) => s.dockTheme)
  const active = useScrollStore((s) => s.activeSection)
  const drawerOpen = useScrollStore((s) => s.drawerOpen)
  const toggleDrawer = useScrollStore((s) => s.toggleDrawer)
  const setDrawerOpen = useScrollStore((s) => s.setDrawerOpen)
  const navigateToSection = useScrollStore((s) => s.navigateToSection)

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen, setDrawerOpen])

  return (
    <>
      {drawerOpen && (
        <div className="sdock-backdrop" onClick={() => setDrawerOpen(false)} aria-hidden />
      )}

      <div className={`sdock-shell sdock-shell--${theme} ${drawerOpen ? 'sdock-shell--open' : ''}`}>
        {/* Single Unified Suho Navigation Box (expands upward seamlessly from the bottom rail) */}
        <div className="sdock-unified" data-lenis-prevent>
          <div className="sdock-panel" aria-hidden={!drawerOpen}>
            <div className="sdock-panel__inner">
              <div className="sdock-panel__links">
                {NAV_ITEMS.map((item) => {
                  const isCurrent = active.id === item.id || active.label === item.label
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`sdock-panel__link ${isCurrent ? 'is-current' : ''}`}
                      onClick={() => navigateToSection(item.target, { wipe: true })}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>

              <div className="sdock-panel__sub">
                <button
                  type="button"
                  className="sdock-panel__contact"
                  onClick={() => navigateToSection('#contact', { wipe: true })}
                >
                  تماس با تحریریه
                </button>
                <div className="sdock-panel__ext">
                  <a href={settings.storeUrl} target="_blank" rel="noreferrer">
                    {settings.storeName} ↗
                  </a>
                  <Link href="/panel" onClick={() => setDrawerOpen(false)}>
                    مرکز فرمان بان‌لاگ
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Rail: Swapped & cleanly framed 3-element bar */}
          <nav className="sdock" aria-label="ناوبری بان‌لاگ">
            <button
              type="button"
              className={`sdock__icon-btn sdock__cell-start sdock__burger ${drawerOpen ? 'sdock__burger--open' : ''}`}
              onClick={toggleDrawer}
              aria-expanded={drawerOpen}
              aria-label={drawerOpen ? 'بستن فهرست' : 'باز کردن فهرست'}
            >
              <span />
              <span />
            </button>

            <span className="sdock__label" aria-live="polite">
              {active.label}
            </span>

            <button
              type="button"
              className="sdock__icon-btn sdock__cell-end"
              onClick={() => navigateToSection('#top', { wipe: true })}
              aria-label="بازگشت به خانه"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/brand/owl-logo.webp"
                alt="بان‌لاگ"
                width={26}
                height={26}
                style={{
                  width: 26,
                  height: 26,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.45))',
                }}
              />
            </button>
          </nav>
        </div>
      </div>
    </>
  )
}
