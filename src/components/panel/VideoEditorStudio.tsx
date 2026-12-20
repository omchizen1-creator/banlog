'use client'

import { useEffect, useRef, useState } from 'react'

export interface VideoClip {
  id: string
  title: string
  src: string
  start: number
  duration: number
  transition: 'cut' | 'dissolve' | 'diagonal' | 'flash'
}

export interface VideoEditExport {
  targetSlot: string
  filterCss: string
  caption: string
  speed: number
  aspect: '16/9' | '9/16' | '1/1'
}

const INITIAL_CLIPS: VideoClip[] = [
  { id: 'c1', title: 'ورودی تالار جغد', src: '/assets/editorial/cathedral.webp', start: 0, duration: 10, transition: 'cut' },
  { id: 'c2', title: 'نمایشگر Tandem OLED', src: '/assets/editorial/oled.webp', start: 10, duration: 12, transition: 'diagonal' },
  { id: 'c3', title: 'لنز آنامورفیک سینما', src: '/assets/editorial/cinema.webp', start: 22, duration: 11, transition: 'dissolve' },
  { id: 'c4', title: 'هدفون پرچمدار دیجیتال‌بان', src: '/assets/editorial/headphones.webp', start: 33, duration: 12, transition: 'flash' },
]

const LUT_PRESETS = [
  { id: 'orig', name: 'اصل', exp: 100, con: 100, sat: 100, temp: 0, vig: 15, grain: 8 },
  { id: 'banlog', name: 'سینمایی بان‌لاگ', exp: 95, con: 122, sat: 90, temp: -6, vig: 48, grain: 22 },
  { id: 'cyber', name: 'نئون گیمینگ', exp: 104, con: 128, sat: 135, temp: -12, vig: 40, grain: 16 },
  { id: 'warm', name: 'فیلم آنامورفیک گرم', exp: 98, con: 114, sat: 108, temp: 16, vig: 42, grain: 28 },
  { id: 'noir', name: 'نوآر سیاه‌وسفید', exp: 96, con: 138, sat: 0, temp: 0, vig: 55, grain: 34 },
]

/**
 * Advanced Non-Linear Video Editor (NLE) Studio inside BANLOG /panel:
 * - Live Canvas/Preview Monitor with SMPTE timecode, Play/Pause, +/-1 frame step, safe-zone guides & 16:9 / 9:16 / 1:1 framing
 * - 4-Track Interactive Timeline: V1 (Clips with Split/Trim/Duplicate/Delete/Transitions), T1 (Timed Persian Lower-Third/Subtitles),
 *   FX (Real-time Color Grading + 5 Pro LUTs + Vignette + Film Grain), A1 (Audio Mixer + Fade In/Out + Waveform)
 * - Strict Persian tooltips (`data-tip`) on every single control
 */
export function VideoEditorStudio({
  onApplyToSite,
}: {
  onApplyToSite: (payload: VideoEditExport) => void
}) {
  const [clips, setClips] = useState<VideoClip[]>(INITIAL_CLIPS)
  const [selectedClipId, setSelectedClipId] = useState<string>('c2')
  const [playhead, setPlayhead] = useState<number>(12.4)
  const [playing, setPlaying] = useState<boolean>(false)
  const [speed, setSpeed] = useState<number>(1)
  const [aspect, setAspect] = useState<'16/9' | '9/16' | '1/1'>('16/9')
  const [showGrid, setShowGrid] = useState<boolean>(false)
  const [kenBurns, setKenBurns] = useState<boolean>(true)
  const [inspectorTab, setInspectorTab] = useState<'color' | 'text' | 'audio' | 'export'>('color')

  // Color Grading (FX Track)
  const [exp, setExp] = useState(96)
  const [con, setCon] = useState(118)
  const [sat, setSat] = useState(95)
  const [temp, setTemp] = useState(0)
  const [vig, setVig] = useState(38)
  const [grain, setGrain] = useState(18)

  // Text / Lower-Third Track (T1)
  const [caption, setCaption] = useState('گزارش ویژهٔ تحریریهٔ بان‌لاگ · بررسی معماری OLED')
  const [captionStyle, setCaptionStyle] = useState<'suho' | 'zoomit' | 'subtitle'>('suho')
  const [captionPos, setCaptionPos] = useState<'bottom' | 'center' | 'top'>('bottom')
  const [captionStart, setCaptionStart] = useState(2)
  const [captionEnd, setCaptionEnd] = useState(36)

  // Audio Track (A1)
  const [masterVol, setMasterVol] = useState(85)
  const [bgmVol, setBgmVol] = useState(40)
  const [fadeIn, setFadeIn] = useState(1.5)
  const [fadeOut, setFadeOut] = useState(2.0)
  const [muted, setMuted] = useState(false)

  // Target Slot Export
  const [targetSlot, setTargetSlot] = useState('شوریل اصلی صفحهٔ اول')

  const totalDur = Math.max(10, clips.reduce((acc, c) => Math.max(acc, c.start + c.duration), 0))

  // Playback loop
  const rafRef = useRef<number>(0)
  const lastRef = useRef<number>(0)
  useEffect(() => {
    if (!playing) return
    lastRef.current = performance.now()
    const tick = (now: number) => {
      const dt = ((now - lastRef.current) / 1000) * speed
      lastRef.current = now
      setPlayhead((p) => {
        const next = p + dt
        return next >= totalDur ? 0 : next
      })
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [playing, speed, totalDur])

  const activeClip =
    clips.find((c) => playhead >= c.start && playhead < c.start + c.duration) ||
    clips.find((c) => c.id === selectedClipId) ||
    clips[0]

  const selectedClip = clips.find((c) => c.id === selectedClipId) || clips[0]

  const formatSmpte = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = Math.floor(sec % 60)
    const f = Math.floor((sec % 1) * 24)
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`
  }

  const filterCss = `brightness(${exp}%) contrast(${con}%) saturate(${sat}%) hue-rotate(${temp}deg)`

  const splitAtPlayhead = () => {
    const target = clips.find((c) => playhead > c.start + 1 && playhead < c.start + c.duration - 1)
    if (!target) return
    const leftDur = Number((playhead - target.start).toFixed(1))
    const rightDur = Number((target.duration - leftDur).toFixed(1))
    const rightClip: VideoClip = {
      ...target,
      id: `c-${Date.now()}`,
      title: `${target.title} (بخش ۲)`,
      start: Number(playhead.toFixed(1)),
      duration: rightDur,
      transition: 'cut',
    }
    setClips((prev) =>
      prev.flatMap((c) => (c.id === target.id ? [{ ...c, duration: leftDur }, rightClip] : [c]))
    )
    setSelectedClipId(rightClip.id)
  }

  const deleteSelectedClip = () => {
    if (clips.length <= 1) return
    setClips((prev) => {
      const rest = prev.filter((c) => c.id !== selectedClip.id)
      let cursor = 0
      return rest.map((c) => {
        const mapped = { ...c, start: cursor }
        cursor += c.duration
        return mapped
      })
    })
  }

  const duplicateSelectedClip = () => {
    const copy: VideoClip = {
      ...selectedClip,
      id: `c-${Date.now()}`,
      title: `${selectedClip.title} (کپی)`,
      start: totalDur,
    }
    setClips((prev) => [...prev, copy])
    setSelectedClipId(copy.id)
  }

  const updateClipTransition = (tr: VideoClip['transition']) => {
    setClips((prev) => prev.map((c) => (c.id === selectedClip.id ? { ...c, transition: tr } : c)))
  }

  const applyLut = (lut: (typeof LUT_PRESETS)[number]) => {
    setExp(lut.exp)
    setCon(lut.con)
    setSat(lut.sat)
    setTemp(lut.temp)
    setVig(lut.vig)
    setGrain(lut.grain)
  }

  const captionVisible = playhead >= captionStart && playhead <= captionEnd && caption.trim().length > 0

  return (
    <div className="nle-wrap">
      {/* TOP MONITOR + RIGHT INSPECTOR */}
      <div className="nle-top">
        {/* MONITOR PANEL */}
        <div className="nle-monitor-col">
          <div className="nle-mon-bar">
            <span className="nle-tc" dir="ltr" data-tip="تایم‌کد دقیق SMPTE (دقیقه:ثانیه:فریم ۲۴fps)">
              {formatSmpte(playhead)} / {formatSmpte(totalDur)}
            </span>
            <div className="nle-mon-toggles">
              {(['16/9', '9/16', '1/1'] as const).map((ar) => (
                <button
                  key={ar}
                  type="button"
                  className={aspect === ar ? 'is-on' : ''}
                  onClick={() => setAspect(ar)}
                  data-tip={`تغییر نسبت قاب ویدیو به ${ar}`}
                >
                  {ar}
                </button>
              ))}
              <button
                type="button"
                className={showGrid ? 'is-on' : ''}
                onClick={() => setShowGrid((g) => !g)}
                data-tip="نمایش خطوط راهنمای یک‌سوم و محدودهٔ امن کادر (Safe Zone)"
              >
                شبکه
              </button>
              <button
                type="button"
                className={kenBurns ? 'is-on' : ''}
                onClick={() => setKenBurns((k) => !k)}
                data-tip="اعمال حرکت نرم زوم سینمایی (Ken Burns) روی کلیپ"
              >
                زوم نرم
              </button>
            </div>
          </div>

          <div className="nle-canvas-box">
            <div className="nle-frame" style={{ aspectRatio: aspect }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeClip?.src}
                alt={activeClip?.title}
                style={{
                  filter: filterCss,
                  transform: kenBurns ? `scale(${(1 + ((playhead % 8) / 8) * 0.08).toFixed(3)})` : 'none',
                }}
              />
              <div
                className="nle-vignette"
                style={{
                  background: `radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,${(vig / 100).toFixed(2)}) 100%)`,
                }}
              />
              {grain > 0 && <div className="nle-grain" style={{ opacity: grain / 100 }} />}
              {showGrid && <div className="nle-safegrid" />}
              {captionVisible && (
                <div className={`nle-cap nle-cap--${captionStyle} nle-cap--${captionPos}`}>
                  {caption}
                </div>
              )}
              <span className="nle-clip-pill">{activeClip?.title} · {activeClip?.transition}</span>
            </div>
          </div>

          {/* TRANSPORT & TIMELINE ACTIONS */}
          <div className="nle-transport">
            <div className="nle-trans-group">
              <button type="button" onClick={() => setPlayhead(0)} data-tip="پرش به ابتدای تایم‌لاین">⏮</button>
              <button type="button" onClick={() => setPlayhead((p) => Math.max(0, p - 1 / 24))} data-tip="یک فریم به عقب (-1f)">◀|</button>
              <button
                type="button"
                className="nle-play-btn"
                onClick={() => setPlaying((v) => !v)}
                data-tip={playing ? 'توقف پخش ویدیو' : 'پخش زندهٔ تایم‌لاین با افکت‌ها و زیرنویس'}
              >
                {playing ? '⏸ توقف' : '▶ پخش'}
              </button>
              <button type="button" onClick={() => setPlayhead((p) => Math.min(totalDur, p + 1 / 24))} data-tip="یک فریم به جلو (+1f)">|▶</button>
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                data-tip="سرعت پخش و خروجی (اسلوموشن 0.25x تا تایم‌لپس 2x)"
              >
                <option value={0.25}>0.25x</option>
                <option value={0.5}>0.5x</option>
                <option value={1}>1.0x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2.0x</option>
              </select>
            </div>
            <div className="nle-trans-group">
              <button type="button" onClick={splitAtPlayhead} data-tip="برش کلیپ دقیقاً در محل خط زمان (Razor Split)">✂ برش</button>
              <button type="button" onClick={duplicateSelectedClip} data-tip="تکثیر کلیپ انتخاب‌شده در انتهای تایم‌لاین">⧉ کپی</button>
              <button type="button" onClick={deleteSelectedClip} data-tip="حذف کلیپ انتخاب‌شده و بستن خودکار فاصله (Ripple Delete)">🗑 حذف</button>
            </div>
          </div>
        </div>

        {/* INSPECTOR PANEL (COLOR / TEXT / AUDIO / EXPORT) */}
        <div className="nle-inspector">
          <div className="nle-itabs">
            <button type="button" className={inspectorTab === 'color' ? 'is-on' : ''} onClick={() => setInspectorTab('color')} data-tip="تنظیم رنگ‌شناسی حرفه‌ای، LUTهای آماده، وینیت و گرین سینمایی">رنگ و LUT</button>
            <button type="button" className={inspectorTab === 'text' ? 'is-on' : ''} onClick={() => setInspectorTab('text')} data-tip="افزودن و قالب‌بندی زیرنویس، نوار خبری و تیتر روی ویدیو">متن و زیرنویس</button>
            <button type="button" className={inspectorTab === 'audio' ? 'is-on' : ''} onClick={() => setInspectorTab('audio')} data-tip="میکسر صدای اصلی، موسیقی پس‌زمینه و فید ورودی/خروجی صدا">میکسر صدا</button>
            <button type="button" className={inspectorTab === 'export' ? 'is-on' : ''} onClick={() => setInspectorTab('export')} data-tip="تنظیم ترنزیشن بین کلیپ‌ها و ارسال مستقیم ویدیو به بخش‌های سایت">ترنزیشن و خروجی</button>
          </div>

          <div className="nle-ibody">
            {inspectorTab === 'color' && (
              <>
                <div className="nle-luts">
                  {LUT_PRESETS.map((lut) => (
                    <button key={lut.id} type="button" onClick={() => applyLut(lut)} data-tip={`اعمال پروفایل رنگی «${lut.name}» روی کل ویدیو`}>
                      {lut.name}
                    </button>
                  ))}
                </div>
                <label data-tip="میزان نوردهی و روشنایی کلی تصویر (Exposure)"><span>نوردهی ({exp}%)</span><input type="range" min={60} max={150} value={exp} onChange={(e) => setExp(Number(e.target.value))} /></label>
                <label data-tip="شدت تضاد میان نقاط روشن و تاریک تصویر (Contrast)"><span>کنتراست ({con}%)</span><input type="range" min={60} max={165} value={con} onChange={(e) => setCon(Number(e.target.value))} /></label>
                <label data-tip="غلظت رنگ‌ها از سیاه‌وسفید کامل (۰٪) تا اشباع بالا"><span>اشباع رنگ ({sat}%)</span><input type="range" min={0} max={170} value={sat} onChange={(e) => setSat(Number(e.target.value))} /></label>
                <label data-tip="تغییر دمای رنگ به سمت سرد سینمایی یا گرم کهربایی"><span>دمای رنگ ({temp}°)</span><input type="range" min={-35} max={35} value={temp} onChange={(e) => setTemp(Number(e.target.value))} /></label>
                <label data-tip="تیرگی نرم گوشه‌های قاب برای تمرکز چشم روی سوژه (Vignette)"><span>وینیت حاشیه ({vig}%)</span><input type="range" min={0} max={85} value={vig} onChange={(e) => setVig(Number(e.target.value))} /></label>
                <label data-tip="بافت دانه‌دانهٔ فیلم سینمایی (Film Grain)"><span>گرین فیلم ({grain}%)</span><input type="range" min={0} max={60} value={grain} onChange={(e) => setGrain(Number(e.target.value))} /></label>
              </>
            )}

            {inspectorTab === 'text' && (
              <>
                <label data-tip="متن زیرنویس یا تیتر روی ویدیو — بلافاصله روی مانیتور نمایش داده می‌شود">
                  <span>متن روی ویدیو</span>
                  <input value={caption} onChange={(e) => setCaption(e.target.value)} />
                </label>
                <label data-tip="انتخاب سبک بصری زیرنویس (مینیمال سوهو، نوار خبری زومیت یا زیرنویس سینمایی)">
                  <span>قالب نمایش متن</span>
                  <select value={captionStyle} onChange={(e) => setCaptionStyle(e.target.value as 'suho' | 'zoomit' | 'subtitle')}>
                    <option value="suho">مینیمال شیشه‌ای سوهو</option>
                    <option value="zoomit">نوار خبری تحریریه</option>
                    <option value="subtitle">زیرنویس سینمایی وسط</option>
                  </select>
                </label>
                <label data-tip="جایگاه قرارگیری متن در بالا، مرکز یا پایین قاب ویدیو">
                  <span>موقعیت در قاب</span>
                  <select value={captionPos} onChange={(e) => setCaptionPos(e.target.value as 'bottom' | 'center' | 'top')}>
                    <option value="bottom">پایین قاب</option>
                    <option value="center">مرکز قاب</option>
                    <option value="top">بالای قاب</option>
                  </select>
                </label>
                <label data-tip="زمان ورود زیرنویس روی تایم‌لاین (ثانیه)"><span>زمان شروع ({captionStart}s)</span><input type="range" min={0} max={totalDur - 2} value={captionStart} onChange={(e) => setCaptionStart(Number(e.target.value))} /></label>
                <label data-tip="زمان خروج زیرنویس از قاب (ثانیه)"><span>زمان پایان ({captionEnd}s)</span><input type="range" min={2} max={totalDur} value={captionEnd} onChange={(e) => setCaptionEnd(Number(e.target.value))} /></label>
              </>
            )}

            {inspectorTab === 'audio' && (
              <>
                <label data-tip="بلندی صدای اصلی گوینده یا صدای محیط ویدیو"><span>صدای اصلی ({muted ? 0 : masterVol}%)</span><input type="range" min={0} max={100} value={masterVol} onChange={(e) => setMasterVol(Number(e.target.value))} /></label>
                <label data-tip="بلندی موسیقی متن پس‌زمینه زیر صدای اصلی"><span>موسیقی پس‌زمینه ({muted ? 0 : bgmVol}%)</span><input type="range" min={0} max={100} value={bgmVol} onChange={(e) => setBgmVol(Number(e.target.value))} /></label>
                <label data-tip="مدت‌زمان ورود نرم صدا در ابتدای ویدیو (Fade In)"><span>فید ورودی ({fadeIn}s)</span><input type="range" min={0} max={5} step={0.5} value={fadeIn} onChange={(e) => setFadeIn(Number(e.target.value))} /></label>
                <label data-tip="مدت‌زمان محو شدن نرم صدا در انتهای ویدیو (Fade Out)"><span>فید خروجی ({fadeOut}s)</span><input type="range" min={0} max={5} step={0.5} value={fadeOut} onChange={(e) => setFadeOut(Number(e.target.value))} /></label>
                <button type="button" className="lp-btn-ghost" onClick={() => setMuted((m) => !m)} data-tip="قطع یا وصل کردن صدای خروجی تایم‌لاین">
                  {muted ? '🔇 صدا قطع است (وصل کن)' : '🔊 صدا فعال است (قطع کن)'}
                </button>
              </>
            )}

            {inspectorTab === 'export' && (
              <>
                <label data-tip={`انتخاب انیمیشن جابه‌جایی برای کلیپ «${selectedClip?.title}»`}>
                  <span>ترنزیشن کلیپ انتخاب‌شده</span>
                  <select value={selectedClip?.transition} onChange={(e) => updateClipTransition(e.target.value as VideoClip['transition'])}>
                    <option value="cut">کات تیز سینمایی (Hard Cut)</option>
                    <option value="dissolve">دیزالو نرم (Cross Dissolve)</option>
                    <option value="diagonal">برش مورّب سوهو (Diagonal Wipe)</option>
                    <option value="flash">فلاش نوری سریع (Light Flash)</option>
                  </select>
                </label>
                <label data-tip="مشخص کنید ویدیوی تدوین‌شده در کدام کادر صفحهٔ اصلی سایت قرار بگیرد">
                  <span>ارسال مستقیم به بخش سایت</span>
                  <select value={targetSlot} onChange={(e) => setTargetSlot(e.target.value)}>
                    <option>شوریل اصلی صفحهٔ اول</option>
                    <option>کاروسل گزارش‌ها · اسلاید ۱</option>
                    <option>کاروسل گزارش‌ها · اسلاید ۲</option>
                    <option>ویدیوهای کوتاه ۹:۱۶ · کارت ۱</option>
                    <option>پروندهٔ ویژه · سینما و نور</option>
                  </select>
                </label>
                <button
                  type="button"
                  className="lp-btn-mint"
                  onClick={() => onApplyToSite({ targetSlot, filterCss, caption, speed, aspect })}
                  data-tip="اعمال تمام رنگ‌شناسی، برش‌ها و زیرنویس روی کادر انتخاب‌شده در پیش‌نمایش زندهٔ سایت"
                >
                  ذخیره و اعمال روی سایت ✓
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM 4-TRACK MULTI-LAYER TIMELINE */}
      <div className="nle-timeline" dir="ltr">
        <div className="nle-tl-head">
          <span>TIMELINE · 4 TRACKS (V1 / T1 / FX / A1)</span>
          <input
            type="range"
            min={0}
            max={totalDur}
            step={0.1}
            value={playhead}
            onChange={(e) => setPlayhead(Number(e.target.value))}
            className="nle-scrub"
            data-tip="خط زمان (Playhead): بکشید تا به هر لحظه از ویدیو بروید"
          />
        </div>

        <div className="nle-tracks">
          {/* Playhead vertical needle */}
          <div className="nle-needle" style={{ left: `calc(54px + ${(playhead / totalDur) * 100}% * 0.92)` }} />

          <div className="nle-track">
            <span className="nle-tlabel" data-tip="لایهٔ ویدیو و کلیپ‌ها (V1)">V1</span>
            <div className="nle-lane">
              {clips.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`nle-clip ${selectedClipId === c.id ? 'is-sel' : ''}`}
                  style={{ width: `${(c.duration / totalDur) * 100}%` }}
                  onClick={() => {
                    setSelectedClipId(c.id)
                    setPlayhead(c.start + 0.5)
                  }}
                  data-tip={`کلیپ «${c.title}» · مدت ${c.duration} ثانیه · ترنزیشن: ${c.transition}`}
                >
                  <span>{c.title}</span>
                  <small>{c.duration}s</small>
                </button>
              ))}
            </div>
          </div>

          <div className="nle-track">
            <span className="nle-tlabel" data-tip="لایهٔ زیرنویس و تیترهای متنی روی ویدیو (T1)">T1</span>
            <div className="nle-lane">
              <div
                className="nle-tclip"
                style={{
                  marginLeft: `${(captionStart / totalDur) * 100}%`,
                  width: `${Math.max(8, ((captionEnd - captionStart) / totalDur) * 100)}%`,
                }}
                onClick={() => setInspectorTab('text')}
                data-tip="لایهٔ زیرنویس فعال — برای ویرایش متن و زمان‌بندی کلیک کنید"
              >
                {caption || 'زیرنویس خالی'}
              </div>
            </div>
          </div>

          <div className="nle-track">
            <span className="nle-tlabel" data-tip="لایهٔ رنگ‌شناسی و افکت‌های سینمایی (FX)">FX</span>
            <div className="nle-lane">
              <div
                className="nle-fxclip"
                onClick={() => setInspectorTab('color')}
                data-tip="لایهٔ رنگ‌شناسی فعال (LUT + نوردهی + کنتراست + گرین)"
              >
                COLOR GRADE · EXP {exp}% · CON {con}% · SAT {sat}% · GRAIN {grain}%
              </div>
            </div>
          </div>

          <div className="nle-track">
            <span className="nle-tlabel" data-tip="لایهٔ موج صدا و موسیقی پس‌زمینه (A1)">A1</span>
            <div className="nle-lane">
              <div
                className={`nle-aclip ${muted ? 'is-muted' : ''}`}
                onClick={() => setInspectorTab('audio')}
                data-tip="تراک صوتی — کلیک کنید تا میکسر صدا و فید ورودی/خروجی باز شود"
              >
                {muted ? 'MUTED' : `AUDIO MIX · MASTER ${masterVol}% · BGM ${bgmVol}% · FADE ${fadeIn}s/${fadeOut}s`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
