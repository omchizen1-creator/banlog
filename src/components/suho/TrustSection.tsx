'use client'

import { useEffect, useRef } from 'react'

const LEFT_ITEMS = [
  { name: 'دیجیتال‌بان', stat: '2.4M', sub: 'بازدید ویدیویی', bg: '#0f7a55' },
  { name: 'اپل و مک', stat: '480K', sub: 'خوانندهٔ نقدها', bg: '#222831' },
  { name: 'پلی‌استیشن', stat: '950K', sub: 'مخاطب گیمینگ', bg: '#16386b' },
  { name: 'انویدیا', stat: '310K', sub: 'تست سخت‌افزار', bg: '#2b5e2e' },
]

const RIGHT_ITEMS = [
  { name: 'سونی آلفا', stat: '190K', sub: 'بررسی دوربین', bg: '#4b2d1b' },
  { name: 'نینتندو', stat: '275K', sub: 'پوشش هندهلد', bg: '#7d1e2b' },
  { name: 'سینما A24', stat: '410K', sub: 'تحلیل فیلم', bg: '#1e1e24' },
  { name: 'گجت‌لب', stat: '620K', sub: 'آنباکسینگ زنده', bg: '#0c4d43' },
]

/**
 * Exact 1:1 Suho `#clients` (`10b_creators_who_trust.png` -> `11_clients_trust_090.png` -> `12_trust_dissolve_094.png`):
 * 1. Centered grainy grey hero: "رسانه‌هایی که به / اعتماد / بان‌لاگ باور دارند."
 * 2. Dual-column vertical marquees + DOF blurred metrics + faded centered "اعتماد"
 * 3. Solid black "اعتماد" with horizontal blue/lavender pixel-particle dissolve into #contact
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
      canvas.width = canvas.clientWidth || 1000
      canvas.height = canvas.clientHeight || 260
    }
    resize()
    window.addEventListener('resize', resize)

    const pts = Array.from({ length: 280 }, (_, i) => ({
      x: 0.35 + (((i * 73) % 100) / 100) * 0.3,
      y: 0.42 + (((i * 37) % 100) / 100) * 0.16,
      vx: (((i * 29) % 100) / 100 - 0.5) * 0.0042,
      vy: (((i * 53) % 100) / 100 - 0.5) * 0.0012,
      size: 1.5 + (i % 3),
      alpha: 0.25 + ((i * 19) % 60) / 100,
      tint: i % 2 === 0 ? '110, 128, 224' : '82, 162, 238',
    }))

    const draw = () => {
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)
      for (const p of pts) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0.04 || p.x > 0.96 || p.y < 0.1 || p.y > 0.9) {
          p.x = 0.42 + (Math.abs(Math.sin(p.x * 91 + p.y * 57)) * 0.16)
          p.y = 0.44 + (Math.abs(Math.cos(p.x * 113)) * 0.12)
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
      className="s-trust s-grain-grey"
      data-universe-theme="light"
      data-section-label="اعتماد"
      aria-label="اعتماد و اکوسیستم دیجیتال‌بان"
    >
      {/* Part 1: "Creators who TRUST my edit." (`10b_creators_who_trust.png`) */}
      <div className="s-trust__intro">
        <h2>
          <span>برندها و مخاطبانی که به</span>
          <strong>اعتماد</strong>
          <span>بان‌لاگ تکیه دارند.</span>
        </h2>
      </div>

      {/* Part 2: Dual Vertical Marquees + DOF Blurred Metrics + Giant Faded "اعتماد" */}
      <div className="s-trust__stage">
        <div className="s-trust__dof" aria-hidden>
          <span className="s-trust__dof-a">2.4M</span>
          <span className="s-trust__dof-b">480K</span>
          <span className="s-trust__dof-c">950K</span>
          <span className="s-trust__dof-d">161K</span>
        </div>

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

        <h2 className="s-trust__word">اعتماد</h2>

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

      {/* Part 3: Solid black "اعتماد" dissolving horizontally into blue/lavender pixels */}
      <div className="s-trust__dissolve">
        <canvas ref={canvasRef} className="s-trust__canvas" aria-hidden />
        <div className="s-trust__word-solid" aria-hidden>
          اعتماد
        </div>
      </div>
    </section>
  )
}
