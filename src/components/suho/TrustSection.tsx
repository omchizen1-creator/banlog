'use client'

import { useEffect, useRef } from 'react'

const LEFT_ITEMS = [
  { name: 'دیجیتال‌بان', stat: '۲.۴M', sub: 'بازدید ویدیویی', bg: '#0f7a55' },
  { name: 'اپل و مک', stat: '۴۸۰K', sub: 'خوانندهٔ نقدها', bg: '#222831' },
  { name: 'پلی‌استیشن', stat: '۹۵۰K', sub: 'مخاطب گیمینگ', bg: '#16386b' },
  { name: 'انویدیا', stat: '۳۱۰K', sub: 'تست سخت‌افزار', bg: '#2b5e2e' },
]

const RIGHT_ITEMS = [
  { name: 'سونی آلفا', stat: '۱۹۰K', sub: 'بررسی دوربین', bg: '#4b2d1b' },
  { name: 'نینتندو', stat: '۲۷۵K', sub: 'پوشش هندهلد', bg: '#7d1e2b' },
  { name: 'سینما A24', stat: '۴۱۰K', sub: 'تحلیل فیلم', bg: '#1e1e24' },
  { name: 'فناوری روز', stat: '۶۲۰K', sub: 'تحلیل و راهنما', bg: '#0c4d43' },
]

/**
 * Exact 1:1 Suho Section 08 (`docs/suho-reference/11_clients_trust_090.png` & `12_trust_dissolve_094.png`):
 * Grainy light-grey surface with giant centered display word ("اعتماد"),
 * dual-column vertical marquees on far left & right edges, DOF-blurred large metrics behind,
 * and a live Canvas pixel-particle dissolve scattering into the black Contact section below.
 */
export function TrustSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const resize = () => {
      canvas.width = canvas.clientWidth || 900
      canvas.height = canvas.clientHeight || 220
    }
    resize()
    window.addEventListener('resize', resize)

    // Deterministic pixel dust particles streaming sideways/downward from the dissolved TRUST text
    const pts = Array.from({ length: 240 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: 0.35 + ((i * 37) % 30) / 100,
      vx: (((i * 29) % 100) / 100 - 0.5) * 0.0022,
      vy: (((i * 53) % 100) / 100 - 0.35) * 0.0014,
      size: 1.5 + (i % 3),
      alpha: 0.25 + ((i * 19) % 60) / 100,
      tint: i % 3 === 0 ? '45, 165, 255' : i % 3 === 1 ? '45, 255, 176' : '90, 110, 220',
    }))

    const draw = () => {
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)
      for (const p of pts) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0.05 || p.x > 0.95 || p.y < 0.1 || p.y > 0.95) {
          p.x = 0.25 + (Math.abs(Math.sin(p.x * 123 + p.y * 71)) * 0.5)
          p.y = 0.45 + (Math.abs(Math.cos(p.x * 91)) * 0.14)
        }
        ctx.fillStyle = `rgba(${p.tint}, ${p.alpha})`
        ctx.fillRect(p.x * w, p.y * h, p.size, p.size)
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <section
      id="clients"
      className="s-trust"
      data-universe-theme="light"
      data-section-label="اعتماد"
      aria-label="اعتماد و اکوسیستم دیجیتال‌بان"
    >
      {/* Top Stage: Dual Vertical Marquees + DOF Blurred Metrics + Giant Centered TRUST */}
      <div className="s-trust__stage">
        {/* Depth-of-field blurred huge metric numbers floating in background */}
        <div className="s-trust__dof" aria-hidden>
          <span className="s-trust__dof-a">2.4M</span>
          <span className="s-trust__dof-b">480K</span>
          <span className="s-trust__dof-c">950K</span>
          <span className="s-trust__dof-d">161K</span>
        </div>

        {/* Left vertical marquee column */}
        <div className="s-trust__col s-trust__col--left" aria-hidden>
          <div className="s-trust__marquee s-trust__marquee--up">
            {[...LEFT_ITEMS, ...LEFT_ITEMS].map((item, idx) => (
              <div key={idx} className="s-trust__item">
                <div className="s-trust__sq" style={{ background: item.bg }}>
                  {item.name.slice(0, 2)}
                </div>
                <div>
                  <strong>{item.name}</strong>
                  <span>
                    <b>{item.stat}</b> {item.sub}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Giant centered muted display word (mirrors Suho "TRUST") */}
        <h2 className="s-trust__word">اعتماد</h2>

        {/* Right vertical marquee column */}
        <div className="s-trust__col s-trust__col--right" aria-hidden>
          <div className="s-trust__marquee s-trust__marquee--down">
            {[...RIGHT_ITEMS, ...RIGHT_ITEMS].map((item, idx) => (
              <div key={idx} className="s-trust__item s-trust__item--rev">
                <div>
                  <strong>{item.name}</strong>
                  <span>
                    <b>{item.stat}</b> {item.sub}
                  </span>
                </div>
                <div className="s-trust__sq" style={{ background: item.bg }}>
                  {item.name.slice(0, 2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Dissolve Threshold (mirrors 12_trust_dissolve_094.png) */}
      <div className="s-trust__dissolve">
        <canvas ref={canvasRef} className="s-trust__canvas" aria-hidden />
        <div className="s-trust__word-solid" aria-hidden>
          اعتماد
        </div>
      </div>
    </section>
  )
}
