'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useScrollStore } from '../scroll/store'
import type { SiteConfig, ZoneId } from '../lib/zones'

export type DockZoneCounts = Record<ZoneId, number>

const NAV_ITEMS = [
  { num: '01', label: 'خانه — دروازهٔ جغد', target: '#top' },
  { num: '02', label: 'دربارهٔ بان‌لاگ', target: '#universe-editorial' },
  { num: '03', label: 'برگزیده‌ها و ویدیوها', target: '#work-cover' },
  { num: '04', label: 'ریلزهای کوتاه ۹:۱۶', target: '#shorts' },
  { num: '05', label: 'نقد گیم، سینما و گجت', target: '#personal-edits' },
  { num: '06', label: 'اعتماد و تماس', target: '#clients' },
] as const

/**
 * Exact 1:1 Suho Razor-Sharp Rectangular Bottom Dock (`docs/suho-reference/03_hero_000.png`):
 * - Sharp rectangular bar (border-radius: 0, ~460px x 52px, 1px hairline border)
 * - Strictly 3 elements: Owl twin-eye SVG mark, centered section label, 2-line `=` menu button
 * - Adapts seamlessly across `dark`, `light`, `accent`, and `hidden` (at 100% ASCII footer)
 * - Minimal rectangular upward hairline drawer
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

      <div className={`sdock-shell sdock-shell--${theme}`}>
        {/* Minimal Rectangular Upward Hairline Drawer */}
        <aside
          className={`sdock-drawer ${drawerOpen ? 'sdock-drawer--open' : ''}`}
          aria-hidden={!drawerOpen}
          aria-label="فهرست بان‌لاگ"
        >
          <div className="sdock-drawer__list">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.num}
                type="button"
                className="sdock-drawer__row"
                onClick={() => navigateToSection(item.target, { wipe: true })}
              >
                <span className="sdock-drawer__num">{item.num}</span>
                <span className="sdock-drawer__label">{item.label}</span>
                <span className="sdock-drawer__arrow">↖</span>
              </button>
            ))}
          </div>

          <div className="sdock-drawer__foot">
            <a href={settings.storeUrl} target="_blank" rel="noreferrer">
              {settings.storeName} ↗
            </a>
            <Link href="/admin" onClick={() => setDrawerOpen(false)}>
              پنل مستقل تحریریه
            </Link>
          </div>
        </aside>

        {/* Razor-Sharp 3-Element Rectangular Suho Bar (swapped & framed for Persian RTL) */}
        <nav className="sdock" aria-label="ناوبری بان‌لاگ">
          {/* Right cell (RTL start): Minimal 2-Line Hamburger `=` Icon */}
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

          {/* Center cell: Single Centered Tracked Section Label */}
          <span className="sdock__label" aria-live="polite">
            {active.label}
          </span>

          {/* Left cell (RTL end): Minimal Twin-Eye Owl Mark */}
          <button
            type="button"
            className="sdock__icon-btn sdock__cell-end"
            onClick={() => navigateToSection('#top', { wipe: true })}
            aria-label="بازگشت به خانه"
          >
            <svg viewBox="0 0 40 20" width="24" height="12" aria-hidden>
              <path
                d="M2 5 C8 5 14 9 17 15 C11 16 5 12 2 5 Z M38 5 C32 5 26 9 23 15 C29 16 35 12 38 5 Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </nav>
      </div>
    </>
  )
}
