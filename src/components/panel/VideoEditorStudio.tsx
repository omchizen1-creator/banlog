'use client'

import { useEffect, useRef, useState } from 'react'

export interface VideoClip {
  id: string
  title: string
  src: string
  isVideo?: boolean
  start: number
  duration: number
  transition: 'cut' | 'dissolve' | 'diagonal' | 'flash'
}

export interface VideoSlotOption {
  id: string
  label: string
  group: string
}

export interface VideoEditExport {
  slotId: string
  slotLabel: string
  src: string
  isVideo?: boolean
  filterCss: string
  caption: string
  speed: number
  aspect: '16/9' | '9/16' | '1/1'
}

const DEFAULT_SLOTS: VideoSlotOption[] = [
  { id: 'hero-bg', label: '۱. ویدیوی پس‌زمینه ورودی (دروازه جغد)', group: 'بالای صفحه' },
  { id: 'pill-1', label: '۲. کادر کوچک ۱ وسط متن معرفی', group: 'متن معرفی' },
  { id: 'pill-2', label: '۳. کادر کوچک ۲ وسط متن معرفی', group: 'متن معرفی' },
  { id: 'pill-3', label: '۴. کادر کوچک ۳ وسط متن معرفی', group: 'متن معرفی' },
  { id: 'pill-4', label: '۵. کادر کوچک ۴ وسط متن معرفی', group: 'متن معرفی' },
  { id: 'pill-5', label: '۶. کادر کوچک ۵ وسط متن معرفی', group: 'متن معرفی' },
  { id: 'main-video', label: '۷. ویدیوی بزرگ اصلی صفحه اول', group: 'ویدیوی اصلی' },
  { id: 'slide-1', label: '۸. اسلاید ۱ (اسلایدر مشکی)', group: 'اسلایدر گزارش‌ها' },
  { id: 'slide-2', label: '۹. اسلاید ۲ (اسلایدر مشکی)', group: 'اسلایدر گزارش‌ها' },
  { id: 'slide-3', label: '۱۰. اسلاید ۳ (اسلایدر مشکی)', group: 'اسلایدر گزارش‌ها' },
  { id: 'short-1', label: '۱۱. ویدیوی کوتاه عمودی ۱', group: 'ویدیوهای کوتاه' },
  { id: 'short-2', label: '۱۲. ویدیوی کوتاه عمودی ۲', group: 'ویدیوهای کوتاه' },
  { id: 'short-3', label: '۱۳. ویدیوی کوتاه عمودی ۳', group: 'ویدیوهای کوتاه' },
  { id: 'special-cover', label: '۱۴. عکس بزرگ وسط صفحه (بخش پرونده‌ها)', group: 'بخش‌های ویژه' },
  { id: 'spot-1', label: '۱۵. ویدیو/عکس بخش گیمینگ', group: 'بخش‌های ویژه' },
  { id: 'spot-2', label: '۱۶. ویدیو/عکس بخش سینما', group: 'بخش‌های ویژه' },
  { id: 'spot-3', label: '۱۷. ویدیو/عکس بخش راهنمای خرید (دیجیتال‌بان)', group: 'بخش‌های ویژه' },
]

const INITIAL_CLIPS: VideoClip[] = [
  { id: 'c1', title: 'ورودی دروازه جغد', src: '/assets/editorial/cathedral.webp', start: 0, duration: 10, transition: 'cut' },
  { id: 'c2', title: 'گزارش نمایشگر OLED', src: '/assets/editorial/oled.webp', start: 10, duration: 12, transition: 'diagonal' },
  { id: 'c3', title: 'پشت‌صحنه سینما', src: '/assets/editorial/cinema.webp', start: 22, duration: 11, transition: 'dissolve' },
  { id: 'c4', title: 'هدفون پرچمدار', src: '/assets/editorial/headphones.webp', start: 33, duration: 12, transition: 'flash' },
]

const COLOR_PRESETS = [
  { id: 'orig', name: 'عادی', exp: 100, con: 100, sat: 100, temp: 0, vig: 12, grain: 0 },
  { id: 'cinema', name: 'سینمایی تیره', exp: 95, con: 122, sat: 90, temp: -6, vig: 44, grain: 18 },
  { id: 'gaming', name: 'رنگ زنده گیمینگ', exp: 104, con: 126, sat: 132, temp: -10, vig: 35, grain: 10 },
  { id: 'warm', name: 'گرم و فیلمی', exp: 99, con: 112, sat: 108, temp: 14, vig: 38, grain: 22 },
  { id: 'bw', name: 'سیاه‌وسفید', exp: 96, con: 135, sat: 0, temp: 0, vig: 48, grain: 25 },
]

/**
 * Friendly, easy-to-understand Pro 4-Track Video Editor for BANLOG (/panel).
 * Everyday Persian labels, direct file upload, split/copy/delete clips, color filters,
 * timed subtitles/lower-thirds, audio mixer, and 1-click publish to any of the 17 homepage slots.
 */
export function VideoEditorStudio({
  initialSlotId,
  initialSrc,
  initialTitle,
  slots = DEFAULT_SLOTS,
  onApplyToSite,
}: {
  initialSlotId?: string
  initialSrc?: string
  initialTitle?: string
  slots?: VideoSlotOption[]
  onApplyToSite: (payload: VideoEditExport) => void
}) {
  const [clips, setClips] = useState<VideoClip[]>(() => {
    if (initialSrc && initialTitle) {
      return [
        { id: 'c-focus', title: initialTitle, src: initialSrc, start: 0, duration: 14, transition: 'cut' },
        ...INITIAL_CLIPS.slice(1).map((c, idx) => ({ ...c, start: 14 + idx * 11, duration: 11 })),
      ]
    }
    return INITIAL_CLIPS
  })
  const [selectedClipId, setSelectedClipId] = useState<string>(initialSrc ? 'c-focus' : 'c2')
  const [playhead, setPlayhead] = useState<number>(initialSrc ? 2 : 12)
  const [playing, setPlaying] = useState<boolean>(false)
  const [speed, setSpeed] = useState<number>(1)
  const [aspect, setAspect] = useState<'16/9' | '9/16' | '1/1'>('16/9')
  const [showGrid, setShowGrid] = useState<boolean>(false)
  const [kenBurns, setKenBurns] = useState<boolean>(true)
  const [inspectorTab, setInspectorTab] = useState<'color' | 'text' | 'audio' | 'export'>('color')

  // Color settings
  const [exp, setExp] = useState(98)
  const [con, setCon] = useState(112)
  const [sat, setSat] = useState(100)
  const [temp, setTemp] = useState(0)
  const [vig, setVig] = useState(28)
  const [grain, setGrain] = useState(10)

  // Subtitle / text overlay
  const [caption, setCaption] = useState('گزارش جدید بان‌لاگ · بررسی دنیای دیجیتال')
  const [captionStyle, setCaptionStyle] = useState<'suho' | 'zoomit' | 'subtitle'>('zoomit')
  const [captionPos, setCaptionPos] = useState<'bottom' | 'center' | 'top'>('bottom')
  const [captionStart, setCaptionStart] = useState(1)
  const [captionEnd, setCaptionEnd] = useState(34)

  // Audio settings
  const [masterVol, setMasterVol] = useState(85)
  const [bgmVol, setBgmVol] = useState(35)
  const [fadeIn, setFadeIn] = useState(1.5)
  const [fadeOut, setFadeOut] = useState(2.0)
  const [muted, setMuted] = useState(false)

  // Target slot in homepage
  const [targetSlotId, setTargetSlotId] = useState<string>(initialSlotId || 'main-video')

  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoElRef = useRef<HTMLVideoElement>(null)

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

  useEffect(() => {
    const vid = videoElRef.current
    if (!vid || !activeClip?.isVideo) return
    vid.playbackRate = speed
    vid.muted = muted
    vid.volume = Math.min(1, masterVol / 100)
    if (playing) {
      vid.play().catch(() => {})
    } else {
      vid.pause()
    }
  }, [playing, speed, muted, masterVol, activeClip])

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = Math.floor(sec % 60)
    const f = Math.floor((sec % 1) * 24)
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`
  }

  const filterCss = `brightness(${exp}%) contrast(${con}%) saturate(${sat}%) hue-rotate(${temp}deg)`

  const handleUploadClip = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    const isVideo = file.type.startsWith('video/')
    const newClip: VideoClip = {
      id: `upload-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, '').slice(0, 26),
      src: url,
      isVideo,
      start: totalDur,
      duration: 12,
      transition: 'dissolve',
    }
    setClips((prev) => [...prev, newClip])
    setSelectedClipId(newClip.id)
    setPlayhead(newClip.start + 0.5)
    e.target.value = ''
  }

  const splitAtPlayhead = () => {
    const target = clips.find((c) => playhead > c.start + 1 && playhead < c.start + c.duration - 1)
    if (!target) return
    const leftDur = Number((playhead - target.start).toFixed(1))
    const rightDur = Number((target.duration - leftDur).toFixed(1))
    const rightClip: VideoClip = {
      ...target,
      id: `c-${Date.now()}`,
      title: `${target.title} (تکه ۲)`,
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

  const updateSelectedTransition = (tr: VideoClip['transition']) => {
    setClips((prev) => prev.map((c) => (c.id === selectedClip.id ? { ...c, transition: tr } : c)))
  }

  const applyPreset = (p: (typeof COLOR_PRESETS)[number]) => {
    setExp(p.exp)
    setCon(p.con)
    setSat(p.sat)
    setTemp(p.temp)
    setVig(p.vig)
    setGrain(p.grain)
  }

  const captionVisible = caption.trim().length > 0 && playhead >= captionStart && playhead <= captionEnd
  const kbScale = kenBurns ? 1 + ((playhead - activeClip.start) / Math.max(1, activeClip.duration)) * 0.08 : 1
  const chosenSlot = slots.find((s) => s.id === targetSlotId) || slots[0]

  return (
    <div className="nle-wrap">
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,image/*"
        style={{ display: 'none' }}
        onChange={handleUploadClip}
      />

      {/* Top Section: Big Preview Monitor + Simple Settings */}
      <div className="nle-top">
        <div className="nle-monitor-col">
          <div className="nle-mon-bar">
            <span className="nle-tc" data-tip="زمان فعلی ویدیو (دقیقه : ثانیه : فریم)">
              {formatTime(playhead)} / {formatTime(totalDur)}
            </span>
            <div className="nle-mon-toggles">
              <button
                type="button"
                className="lp-btn-mint"
                style={{ padding: '5px 11px', fontSize: 12 }}
                onClick={() => fileInputRef.current?.click()}
                data-tip="یه فایل ویدیو یا عکس از کامپیوترت بیار توی تدوینگر"
              >
                + آپلود ویدیو از سیستم
              </button>
              <button
                type="button"
                className={aspect === '16/9' ? 'is-on' : ''}
                onClick={() => setAspect('16/9')}
                data-tip="قاب افقی عریض (مناسب ویدیوی اصلی و اسلایدر)"
              >
                افقی ۱۶:۹
              </button>
              <button
                type="button"
                className={aspect === '9/16' ? 'is-on' : ''}
                onClick={() => setAspect('9/16')}
                data-tip="قاب عمودی موبایلی (مناسب ویدیوهای کوتاه)"
              >
                عمودی ۹:۱۶
              </button>
              <button
                type="button"
                className={showGrid ? 'is-on' : ''}
                onClick={() => setShowGrid((g) => !g)}
                data-tip="خطوط کمکی کادربندی رو روشن یا خاموش می‌کنه"
              >
                خط‌کش کادر
              </button>
              <button
                type="button"
                className={kenBurns ? 'is-on' : ''}
                onClick={() => setKenBurns((k) => !k)}
                data-tip="حرکت زوم نرم و آهسته روی تصویر"
              >
                زوم نرم
              </button>
            </div>
          </div>

          <div className="nle-canvas-box">
            <div className="nle-frame" style={{ aspectRatio: aspect }}>
              {activeClip.isVideo ? (
                <video
                  ref={videoElRef}
                  src={activeClip.src}
                  loop
                  playsInline
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: filterCss,
                    transform: `scale(${kbScale.toFixed(3)})`,
                  }}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeClip.src}
                  alt={activeClip.title}
                  style={{
                    filter: filterCss,
                    transform: `scale(${kbScale.toFixed(3)})`,
                  }}
                />
              )}
              <div
                className="nle-vignette"
                style={{ boxShadow: `inset 0 0 ${vig * 2}px rgba(0,0,0,${(vig / 100) * 0.9})` }}
              />
              {grain > 0 && <div className="nle-grain" style={{ opacity: grain / 100 }} />}
              {showGrid && <div className="nle-safegrid" />}
              {captionVisible && (
                <div className={`nle-cap nle-cap--${captionPos} nle-cap--${captionStyle}`}>{caption}</div>
              )}
              <span className="nle-clip-pill">{activeClip.title}</span>
            </div>
          </div>

          {/* Playback & Cut Buttons */}
          <div className="nle-transport">
            <div className="nle-trans-group">
              <button
                type="button"
                onClick={() => setPlayhead(0)}
                data-tip="برگشتن به اول ویدیو"
              >
                ⏮
              </button>
              <button
                type="button"
                onClick={() => setPlayhead((p) => Math.max(0, p - 0.5))}
                data-tip="نیم ثانیه عقب"
              >
                ⏪
              </button>
              <button
                type="button"
                className="nle-play-btn"
                onClick={() => setPlaying((p) => !p)}
                data-tip="پخش یا توقف ویدیو"
              >
                {playing ? '⏸ توقف' : '▶ پخش'}
              </button>
              <button
                type="button"
                onClick={() => setPlayhead((p) => Math.min(totalDur, p + 0.5))}
                data-tip="نیم ثانیه جلو"
              >
                ⏩
              </button>
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                data-tip="تند یا کند کردن سرعت پخش ویدیو"
              >
                <option value={0.5}>سرعت ۰.۵x (آهسته)</option>
                <option value={1}>سرعت عادی ۱x</option>
                <option value={1.5}>سرعت ۱.۵x</option>
                <option value={2}>سرعت ۲x (تند)</option>
              </select>
            </div>

            <div className="nle-trans-group">
              <button
                type="button"
                onClick={splitAtPlayhead}
                data-tip="ویدیو رو دقیقاً از جای خط قرمز دو تکه می‌کنه"
              >
                ✂️ برش اینجا
              </button>
              <button
                type="button"
                onClick={duplicateSelectedClip}
                data-tip="یه کپی از تکه انتخاب‌شده می‌سازه"
              >
                📋 کپی
              </button>
              <button
                type="button"
                onClick={deleteSelectedClip}
                data-tip="تکه انتخاب‌شده رو حذف می‌کنه"
              >
                🗑 حذف
              </button>
              <select
                value={selectedClip.transition}
                onChange={(e) => updateSelectedTransition(e.target.value as VideoClip['transition'])}
                data-tip="افکت رفتن از این ویدیو به ویدیوی بعدی"
              >
                <option value="cut">بدون افکت (برش ساده)</option>
                <option value="dissolve">محو شدن نرم</option>
                <option value="diagonal">برش مورب</option>
                <option value="flash">فلش نوری</option>
              </select>
            </div>
          </div>
        </div>

        {/* Simple Settings Box */}
        <div className="nle-inspector">
          <div className="nle-itabs">
            <button
              type="button"
              className={inspectorTab === 'color' ? 'is-on' : ''}
              onClick={() => setInspectorTab('color')}
              data-tip="تنظیم نور، رنگ و فیلترهای آماده روی ویدیو"
            >
              🎨 رنگ و فیلتر
            </button>
            <button
              type="button"
              className={inspectorTab === 'text' ? 'is-on' : ''}
              onClick={() => setInspectorTab('text')}
              data-tip="اضافه کردن نوشته یا زیرنویس فارسی روی ویدیو"
            >
              ✍️ نوشته و زیرنویس
            </button>
            <button
              type="button"
              className={inspectorTab === 'audio' ? 'is-on' : ''}
              onClick={() => setInspectorTab('audio')}
              data-tip="کم و زیاد کردن صدای ویدیو و موزیک پس‌زمینه"
            >
              🔊 صدا و موزیک
            </button>
            <button
              type="button"
              className={inspectorTab === 'export' ? 'is-on' : ''}
              onClick={() => setInspectorTab('export')}
              data-tip="انتخاب کن این ویدیو بره تو کدوم کادر صفحه اول سایت"
            >
              ✅ ذخیره در سایت
            </button>
          </div>

          {inspectorTab === 'color' && (
            <div className="nle-ibody">
              <div className="nle-luts">
                {COLOR_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p)}
                    data-tip={`اعمال فیلتر آماده «${p.name}» روی کل ویدیو`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
              <label data-tip="روشنایی ویدیو رو کم یا زیاد می‌کنه">
                <span>روشنایی ({exp}%)</span>
                <input type="range" min={50} max={150} value={exp} onChange={(e) => setExp(Number(e.target.value))} />
              </label>
              <label data-tip="تفاوت بین قسمت‌های روشن و تاریک تصویر">
                <span>کنتراست ({con}%)</span>
                <input type="range" min={60} max={160} value={con} onChange={(e) => setCon(Number(e.target.value))} />
              </label>
              <label data-tip="غلظت و زنده بودن رنگ‌ها (صفر یعنی سیاه‌وسفید)">
                <span>رنگ و لعاب ({sat}%)</span>
                <input type="range" min={0} max={180} value={sat} onChange={(e) => setSat(Number(e.target.value))} />
              </label>
              <label data-tip="سردتر یا گرم‌تر کردن رنگ ویدیو">
                <span>گرما و سردی رنگ ({temp}°)</span>
                <input type="range" min={-35} max={35} value={temp} onChange={(e) => setTemp(Number(e.target.value))} />
              </label>
              <label data-tip="تیره‌تر کردن گوشه‌های تصویر برای تمرکز بیشتر روی وسط">
                <span>سایه دور تصویر ({vig}%)</span>
                <input type="range" min={0} max={80} value={vig} onChange={(e) => setVig(Number(e.target.value))} />
              </label>
            </div>
          )}

          {inspectorTab === 'text' && (
            <div className="nle-ibody">
              <label data-tip="متنی که می‌خوای روی ویدیو دیده بشه اینجا بنویس">
                <span>متن روی ویدیو</span>
                <input value={caption} onChange={(e) => setCaption(e.target.value)} />
              </label>
              <label data-tip="مدل نمایش نوشته روی ویدیو">
                <span>ظاهر نوشته</span>
                <select value={captionStyle} onChange={(e) => setCaptionStyle(e.target.value as 'suho' | 'zoomit' | 'subtitle')}>
                  <option value="zoomit">کادر خبری خط‌سبز</option>
                  <option value="suho">کادر شیشه‌ای تیره</option>
                  <option value="subtitle">زیرنویس ساده</option>
                </select>
              </label>
              <label data-tip="نوشته کجای ویدیو باشه؟">
                <span>جای نوشته</span>
                <select value={captionPos} onChange={(e) => setCaptionPos(e.target.value as 'bottom' | 'center' | 'top')}>
                  <option value="bottom">پایین ویدیو</option>
                  <option value="center">وسط ویدیو</option>
                  <option value="top">بالای ویدیو</option>
                </select>
              </label>
              <div className="lp-row">
                <label data-tip="از ثانیه چندم متن بیاد؟">
                  <span>شروع (ثانیه {captionStart})</span>
                  <input type="range" min={0} max={Math.max(1, Math.floor(totalDur) - 2)} value={captionStart} onChange={(e) => setCaptionStart(Number(e.target.value))} />
                </label>
                <label data-tip="تا ثانیه چندم متن بمونه؟">
                  <span>پایان (ثانیه {captionEnd})</span>
                  <input type="range" min={captionStart + 1} max={Math.ceil(totalDur)} value={captionEnd} onChange={(e) => setCaptionEnd(Number(e.target.value))} />
                </label>
              </div>
            </div>
          )}

          {inspectorTab === 'audio' && (
            <div className="nle-ibody">
              <label data-tip="بلندی صدای اصلی ویدیو">
                <span>صدای اصلی ({muted ? 'بی‌صدا' : `${masterVol}%`})</span>
                <input type="range" min={0} max={100} value={masterVol} onChange={(e) => setMasterVol(Number(e.target.value))} />
              </label>
              <label data-tip="بلندی موزیک پس‌زمینه">
                <span>صدای موزیک پس‌زمینه ({bgmVol}%)</span>
                <input type="range" min={0} max={100} value={bgmVol} onChange={(e) => setBgmVol(Number(e.target.value))} />
              </label>
              <div className="lp-row">
                <label data-tip="صدا اول ویدیو کم‌کم زیاد بشه">
                  <span>شروع نرم ({fadeIn} ثانیه)</span>
                  <input type="range" min={0} max={5} step={0.5} value={fadeIn} onChange={(e) => setFadeIn(Number(e.target.value))} />
                </label>
                <label data-tip="صدا آخر ویدیو کم‌کم محو بشه">
                  <span>پایان نرم ({fadeOut} ثانیه)</span>
                  <input type="range" min={0} max={5} step={0.5} value={fadeOut} onChange={(e) => setFadeOut(Number(e.target.value))} />
                </label>
              </div>
              <button
                type="button"
                className="lp-btn-ghost"
                onClick={() => setMuted((m) => !m)}
                data-tip="کل صدای ویدیو رو قطع یا وصل می‌کنه"
              >
                {muted ? '🔇 بی‌صداست (بزن وصل بشه)' : '🔊 صدا وصله (بزن بی‌صدا بشه)'}
              </button>
            </div>
          )}

          {inspectorTab === 'export' && (
            <div className="nle-ibody">
              <label data-tip="انتخاب کن این ویدیو دقیقا توی کدوم کادر صفحه اول نمایش داده بشه">
                <span>این ویدیو بره تو کدوم کادر صفحه اول؟</span>
                <select value={targetSlotId} onChange={(e) => setTargetSlotId(e.target.value)}>
                  {slots.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="lp-hint">
                تعداد تکه‌ها: {clips.length} · مدت کل: {Math.round(totalDur)} ثانیه · قاب: {aspect === '16/9' ? 'افقی' : 'عمودی'}
              </p>
              <button
                type="button"
                className="lp-btn-mint"
                onClick={() =>
                  onApplyToSite({
                    slotId: chosenSlot.id,
                    slotLabel: chosenSlot.label,
                    src: activeClip.src,
                    isVideo: activeClip.isVideo,
                    filterCss,
                    caption,
                    speed,
                    aspect,
                  })
                }
                data-tip="ویدیوی تدوین‌شده رو مستقیم می‌ذاره داخل همین کادر در صفحه اول سایت"
              >
                ذخیره و قرار دادن در همین کادر ✓
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4-Track Timeline with Simple Persian Track Labels */}
      <div className="nle-timeline">
        <div className="nle-tl-head">
          <span>نوار زمان ویدیو (روی هر تکه کلیک کن یا خط قرمز رو بکش)</span>
          <input
            type="range"
            min={0}
            max={totalDur}
            step={0.1}
            value={playhead}
            onChange={(e) => setPlayhead(Number(e.target.value))}
            className="nle-scrub"
            data-tip="این نوار رو بکش تا دقیقاً بری به هر ثانیه از ویدیو"
          />
        </div>

        <div className="nle-tracks">
          <div className="nle-needle" style={{ right: `${(playhead / totalDur) * 100}%` }} />

          <div className="nle-track">
            <div className="nle-tlabel" data-tip="ردیف تکه‌های ویدیو">ویدیوها</div>
            <div className="nle-lane">
              {clips.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`nle-clip ${c.id === selectedClip.id ? 'is-sel' : ''}`}
                  style={{ width: `${(c.duration / totalDur) * 100}%` }}
                  onClick={() => {
                    setSelectedClipId(c.id)
                    setPlayhead(c.start + 0.5)
                  }}
                  data-tip={`تکه «${c.title}» (${c.duration} ثانیه) — کلیک کن تا انتخاب بشه`}
                >
                  <span>{c.title}</span>
                  <small>{c.duration}ث</small>
                </button>
              ))}
            </div>
          </div>

          <div className="nle-track">
            <div className="nle-tlabel" data-tip="ردیف نوشته و زیرنویس روی ویدیو">نوشته</div>
            <div className="nle-lane">
              <div
                className="nle-tclip"
                style={{
                  marginRight: `${(captionStart / totalDur) * 100}%`,
                  width: `${Math.max(10, ((captionEnd - captionStart) / totalDur) * 100)}%`,
                }}
                onClick={() => setInspectorTab('text')}
                data-tip="کلیک کن تا متن روی ویدیو رو عوض کنی"
              >
                ✍️ {caption || 'بدون نوشته'}
              </div>
            </div>
          </div>

          <div className="nle-track">
            <div className="nle-tlabel" data-tip="ردیف فیلتر رنگ و نور">رنگ</div>
            <div className="nle-lane">
              <div
                className="nle-fxclip"
                onClick={() => setInspectorTab('color')}
                data-tip="کلیک کن تا رنگ و نور ویدیو رو تنظیم کنی"
              >
                🎨 روشنایی {exp}% · کنتراست {con}% · رنگ {sat}%
              </div>
            </div>
          </div>

          <div className="nle-track">
            <div className="nle-tlabel" data-tip="ردیف صدای ویدیو و موزیک">صدا</div>
            <div className="nle-lane">
              <div
                className={`nle-aclip ${muted ? 'is-muted' : ''}`}
                onClick={() => setInspectorTab('audio')}
                data-tip="کلیک کن تا صدای اصلی و موزیک پس‌زمینه رو تنظیم کنی"
              >
                {muted ? '🔇 بی‌صدا' : `🔊 صدای اصلی ${masterVol}% · موزیک ${bgmVol}%`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
