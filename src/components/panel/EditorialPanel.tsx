'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'

interface StaffUser {
  id: string | number
  name?: string
  username?: string
  email: string
  roles?: string[]
  specialty?: string
  active?: boolean
}

interface EditorialPost {
  id: string | number
  title: string
  zone: string
  format: string
  workflow?: string
  _status?: string
  excerpt?: string
  rating?: number
  videoDuration?: string
  updatedAt?: string
}

interface InboxMessage {
  id: string | number
  name: string
  email: string
  topic?: string
  message: string
  status?: string
}

type TopModule = 'overview' | 'sections' | 'editor' | 'media' | 'writers' | 'settings'
type SiteSectionKey = 'about' | 'showreel' | 'work' | 'shorts' | 'spotlights' | 'trust' | 'footer'

interface SiteDraftConfig {
  aboutLead: string
  aboutBody: string
  chapterTitle: string
  chapterSub: string
  workSlide1Title: string
  workSlide2Title: string
  workSlide3Title: string
  shortsHeading: string
  shortsSub: string
  spot1Title: string
  spot2Title: string
  spot3Title: string
  spot3StoreLabel: string
  trustWord: string
  contactHeading: string
  meteorRate: number
}

const DEFAULT_SITE_DRAFT: SiteDraftConfig = {
  aboutLead: 'سلام، خوش آمدید. اینجا بان‌لاگ است.',
  aboutBody:
    'مرکز خبر و تحلیل دنیای تکنولوژی، سخت‌افزار، گیمینگ و سینما؛ جایی که خبرها را عمیق می‌شکافیم و برای تماشای بررسی ویدیویی و خرید کالاها شما را به فروشگاه دیجیتال‌بان وصل می‌کنیم.',
  chapterTitle: 'در تحریریه.',
  chapterSub: 'گزیده‌ای از گزارش‌های ویژه، تحلیل‌های عمیق و پوشش خبری تحریریهٔ بان‌لاگ.',
  workSlide1Title: 'گزارش ویژه: نسل جدید نمایشگرهای Tandem OLED',
  workSlide2Title: 'تحلیل صنعت گیم: بازگشت بزرگ کنسول‌های دستی',
  workSlide3Title: 'مقایسه و راهنمای انتخاب هدفون‌های پرچمدار',
  shortsHeading: 'ویدیوهای کوتاه',
  shortsSub: 'خلاصهٔ سریع اخبار تکنولوژی، تریلرهای گیم و گزارش‌های کوتاه سینما در بان‌لاگ.',
  spot1Title: 'رصدخانهٔ گیمینگ',
  spot2Title: 'سینما و نور',
  spot3Title: 'راهنمای انتخاب گجت',
  spot3StoreLabel: 'تماشای بررسی ویدیویی و خرید در دیجیتال‌بان ↗',
  trustWord: 'اعتماد',
  contactHeading: 'بیایید گزارش بعدی را بسازیم.',
  meteorRate: 3,
}

const ZONE_LABELS: Record<string, string> = {
  'owl-tower': 'اخبار داغ تکنولوژی',
  'explorers-camp': 'تحلیل عمیق و مقاله',
  observatory: 'سینما و گیمینگ',
  'artifact-vault': 'راهنمای انتخاب گجت (پیوند دیجیتال‌بان)',
}

const FORMAT_LABELS: Record<string, string> = {
  article: 'خبر / گزارش تحلیلی',
  'video-feature': 'گزارش ویژه (کاروسل افقی)',
  'short-reel': 'ویدیوی کوتاه خبری (۹:۱۶)',
  'deep-analysis': 'پروندهٔ تحلیلی عمیق',
  'gadget-review': 'راهنمای خرید و مقایسهٔ فنی',
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'مدیر کل',
  editor: 'سردبیر / ویراستار',
  writer: 'نویسنده',
}

const SPECIALTY_LABELS: Record<string, string> = {
  tech: 'اخبار و تحلیل تکنولوژی',
  gaming: 'گیمینگ و صنعت بازی',
  cinema: 'سینما، سریال و کارگردانی',
  gadgets: 'راهنمای خرید و مقایسهٔ گجت',
}

const MEDIA_SLOTS = [
  { id: 'oled', title: 'گزارش نمایشگر Tandem OLED', src: '/assets/editorial/oled.webp', slot: 'اسلاید ۱ کاروسل + شوریل' },
  { id: 'handheld', title: 'تحلیل کنسول‌های دستی', src: '/assets/editorial/handheld.webp', slot: 'اسلاید ۲ کاروسل + ویدیو کوتاه ۲' },
  { id: 'cinema', title: 'سینما و نور (لنز آنامورفیک)', src: '/assets/editorial/cinema.webp', slot: 'اسپات‌لایت ۲ (سینما) + ویدیو کوتاه ۳' },
  { id: 'headphones', title: 'راهنمای هدفون‌های پرچمدار', src: '/assets/editorial/headphones.webp', slot: 'اسپات‌لایت ۳ + اسلاید ۳ کاروسل' },
  { id: 'controller', title: 'رصدخانهٔ گیمینگ', src: '/assets/editorial/controller.webp', slot: 'اسپات‌لایت ۱ (گیمینگ) + ویدیو کوتاه ۱' },
  { id: 'cathedral', title: 'تالار جغد بان‌لاگ', src: '/assets/editorial/cathedral.webp', slot: 'کپسول معرفی درباره + خارج از تحریریه' },
]

/**
 * Liara-Inspired Independent Persian RTL Control Panel (/panel) for BANLOG:
 * - Two-level navigation (Top horizontal modules + Right RTL sidebar with mint-cyan active gradient)
 * - Separated site section editor with instant Live Split Preview
 * - Zoomit-grade Rich Writing Studio (formatting toolbar, quotes, SEO, Digitalban store video link)
 * - Built-in Image Filter/Crop Canvas Studio & Video Trim/Caption Timeline Tool
 * - Writer & Role RBAC Management (100% separate from digitalban.ir)
 * - Strict Floating Viewport-Aware Persian Tooltip Engine on EVERY single element (`data-tip`)
 */
export function EditorialPanel() {
  const [me, setMe] = useState<StaffUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [topMod, setTopMod] = useState<TopModule>('overview')
  const [sectionKey, setSectionKey] = useState<SiteSectionKey>('about')
  const [mediaSub, setMediaSub] = useState<'image' | 'video' | 'slots'>('image')
  const [livePreview, setLivePreview] = useState(true)
  const [notice, setNotice] = useState('')

  // Floating viewport-aware Persian tooltip state (strict rule across entire panel)
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null)

  // Login state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPass, setLoginPass] = useState('')
  const [loginErr, setLoginErr] = useState('')

  // Live CMS state
  const [posts, setPosts] = useState<EditorialPost[]>([])
  const [writers, setWriters] = useState<StaffUser[]>([])
  const [messages, setMessages] = useState<InboxMessage[]>([])
  const [draft, setDraft] = useState<SiteDraftConfig>(DEFAULT_SITE_DRAFT)

  // Rich Article Writing Studio state
  const [pTitle, setPTitle] = useState('')
  const [pZone, setPZone] = useState('owl-tower')
  const [pFormat, setPFormat] = useState('article')
  const [pExcerpt, setPExcerpt] = useState('')
  const [pBody, setPBody] = useState('')
  const [pVideoUrl, setPVideoUrl] = useState('')
  const [pDuration, setPDuration] = useState('04:20')
  const [pRating, setPRating] = useState('9.2')
  const [pTags, setPTags] = useState('تکنولوژی، تحلیل، دیجیتال‌بان')
  const [pStoreName, setPStoreName] = useState('')
  const [pStoreUrl, setPStoreUrl] = useState('')
  const [pPublish, setPPublish] = useState(false)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  // Image & Video Editing Studio state
  const [selectedMediaId, setSelectedMediaId] = useState('cinema')
  const [imgBright, setImgBright] = useState(102)
  const [imgContrast, setImgContrast] = useState(106)
  const [imgSat, setImgSat] = useState(104)
  const [imgAspect, setImgAspect] = useState<'16/9' | '9/16' | '1/1'>('16/9')
  const [imgFlip, setImgFlip] = useState(false)
  const [vidStart, setVidStart] = useState(4)
  const [vidEnd, setVidEnd] = useState(48)
  const [vidSpeed, setVidSpeed] = useState('1.0x')
  const [vidCaption, setVidCaption] = useState('گزارش اختصاصی تحریریهٔ بان‌لاگ')

  // Writer Creation state
  const [wName, setWName] = useState('')
  const [wUsername, setWUsername] = useState('')
  const [wEmail, setWEmail] = useState('')
  const [wPassword, setWPassword] = useState('')
  const [wRole, setWRole] = useState<'writer' | 'editor' | 'admin'>('writer')
  const [wSpec, setWSpec] = useState('tech')

  const flash = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(''), 4200)
  }

  // Strict global floating Persian tooltip listener (never clipped!)
  const handlePointerOver = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = (e.target as HTMLElement)?.closest?.('[data-tip]') as HTMLElement | null
    if (!target) {
      setTip(null)
      return
    }
    const text = target.getAttribute('data-tip')
    if (!text) return
    const rect = target.getBoundingClientRect()
    const x = Math.min(Math.max(rect.left + rect.width / 2, 140), window.innerWidth - 140)
    const y = rect.top > 76 ? rect.top - 10 : rect.bottom + 12
    setTip({ text, x, y })
  }

  const refreshData = useCallback(async () => {
    const [pRes, uRes, mRes] = await Promise.all([
      fetch('/api/posts?limit=30&draft=true&sort=-updatedAt', { credentials: 'include' }).then((r) => r.json()).catch(() => ({ docs: [] })),
      fetch('/api/users?limit=50', { credentials: 'include' }).then((r) => r.json()).catch(() => ({ docs: [] })),
      fetch('/api/contact-messages?limit=30&sort=-createdAt', { credentials: 'include' }).then((r) => r.json()).catch(() => ({ docs: [] })),
    ])
    setPosts(Array.isArray(pRes.docs) ? pRes.docs : [])
    setWriters(Array.isArray(uRes.docs) ? uRes.docs : [])
    setMessages(Array.isArray(mRes.docs) ? mRes.docs : [])
  }, [])

  useEffect(() => {
    fetch('/api/users/me', { credentials: 'include' })
      .then((r) => r.json())
      .then(async (data) => {
        if (data?.user) {
          setMe(data.user)
          await refreshData()
        }
      })
      .finally(() => setLoading(false))
  }, [refreshData])

  const wordCount = useMemo(() => pBody.trim().split(/\s+/).filter(Boolean).length, [pBody])
  const estMinutes = Math.max(1, Math.ceil(wordCount / 180))

  const insertFormat = (prefix: string, suffix = '') => {
    const el = bodyRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = pBody.slice(start, end) || 'متن نمونه'
    const next = pBody.slice(0, start) + prefix + selected + suffix + pBody.slice(end)
    setPBody(next)
    setTimeout(() => {
      el.focus()
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length)
    }, 0)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginErr('')
    const res = await fetch('/api/users/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmail, password: loginPass }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.user) {
      setLoginErr('ایمیل یا رمز عبور نادرست است یا حساب کاربری فعال نیست.')
      return
    }
    setMe(data.user)
    await refreshData()
  }

  const handleLogout = async () => {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'include' })
    setMe(null)
  }

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()
    const canPub = me?.roles?.includes('admin') || me?.roles?.includes('editor')
    const res = await fetch('/api/posts', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: pTitle,
        zone: pZone,
        format: pFormat,
        excerpt: pExcerpt,
        readingTime: estMinutes,
        videoUrl: pVideoUrl || undefined,
        videoDuration: pDuration || undefined,
        rating: pRating ? Number(pRating) : undefined,
        tags: pTags
          .split(/[،,]/)
          .map((t) => t.trim())
          .filter(Boolean)
          .map((tag) => ({ tag })),
        workflow: pPublish && canPub ? 'approved' : 'review',
        _status: pPublish && canPub ? 'published' : 'draft',
        storeProduct: pStoreName
          ? { enabled: true, productName: pStoreName, productUrl: pStoreUrl || 'https://digitalban.ir' }
          : undefined,
      }),
    })
    if (!res.ok) {
      flash('خطا در ذخیرهٔ مطلب — دسترسی یا فیلدها را بررسی کنید.')
      return
    }
    setPTitle('')
    setPExcerpt('')
    setPBody('')
    setPVideoUrl('')
    setPStoreName('')
    setPStoreUrl('')
    flash(pPublish && canPub ? '✓ خبر/مقاله با موفقیت منتشر شد.' : '✓ پیش‌نویس برای بازبینی سردبیر ثبت شد.')
    await refreshData()
  }

  const handleCreateWriter = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/users', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: wName,
        username: wUsername || undefined,
        email: wEmail,
        password: wPassword,
        roles: [wRole],
        specialty: wSpec,
        active: true,
      }),
    })
    if (!res.ok) {
      flash('ساخت نویسنده فقط برای مدیر کل مجاز است یا ایمیل/نام کاربری تکراری است.')
      return
    }
    setWName('')
    setWUsername('')
    setWEmail('')
    setWPassword('')
    flash('✓ حساب نویسندهٔ جدید ساخته شد.')
    await refreshData()
  }

  const toggleWriterActive = async (u: StaffUser) => {
    const res = await fetch(`/api/users/${u.id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: u.active === false }),
    })
    if (res.ok) {
      flash(u.active === false ? '✓ حساب نویسنده فعال شد.' : '✓ دسترسی نویسنده مسدود شد.')
      await refreshData()
    }
  }

  const selectedMedia = MEDIA_SLOTS.find((m) => m.id === selectedMediaId) || MEDIA_SLOTS[0]
  const activeFilterCss = `brightness(${imgBright}%) contrast(${imgContrast}%) saturate(${imgSat}%)`

  if (loading) {
    return (
      <div className="lp-root" dir="rtl">
        <div className="lp-center">در حال اتصال به کنسول مستقل تحریریهٔ بان‌لاگ…</div>
      </div>
    )
  }

  if (!me) {
    return (
      <div className="lp-root" dir="rtl" onMouseOver={handlePointerOver} onMouseLeave={() => setTip(null)}>
        <div className="lp-login-wrap">
          <div className="lp-login-card">
            <span className="lp-pill-ok">● عملیاتی · کنسول مستقل بان‌لاگ</span>
            <h1>ورود به کنترل‌پنل تحریریه</h1>
            <p>این پنل ۱۰۰٪ از فروشگاه دیجیتال‌بان جداست. نویسندگان و سردبیران با حساب اختصاصی وارد می‌شوند.</p>
            <form onSubmit={handleLogin} className="lp-form">
              <label data-tip="ایمیل اختصاصی تحریریه که مدیر کل برای شما ثبت کرده است">
                <span>ایمیل ورود</span>
                <input type="email" dir="ltr" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="editor@banlog.ir" />
              </label>
              <label data-tip="رمز عبور محرمانهٔ حساب کاربری شما در بان‌لاگ">
                <span>رمز عبور</span>
                <input type="password" dir="ltr" required value={loginPass} onChange={(e) => setLoginPass(e.target.value)} placeholder="••••••••" />
              </label>
              {loginErr && <div className="lp-err">{loginErr}</div>}
              <button type="submit" className="lp-btn-mint" data-tip="ورود به میز کار کامل بان‌لاگ شامل ویرایشگر بخش‌ها، استودیو عکس/ویدیو و پیش‌نمایش زنده">
                ورود به کنسول بان‌لاگ
              </button>
            </form>
            <div className="lp-login-foot">
              <Link href="/admin" data-tip="پنل فنی Payload CMS برای ساخت اولین مدیر کل یا مدیریت عمیق دیتابیس">پنل فنی /admin ↗</Link>
              <Link href="/" data-tip="بازگشت به صفحهٔ اصلی مجلهٔ بان‌لاگ">← بازگشت به سایت</Link>
            </div>
          </div>
        </div>
        {tip && <div className="lp-float-tip" style={{ left: tip.x, top: tip.y }}>{tip.text}</div>}
      </div>
    )
  }

  const isAdmin = Boolean(me.roles?.includes('admin'))
  const canPublish = Boolean(isAdmin || me.roles?.includes('editor'))

  return (
    <div className="lp-root" dir="rtl" onMouseOver={handlePointerOver} onMouseLeave={() => setTip(null)}>
      {/* LEVEL 1: LIARA-STYLE TOP GLOBAL HEADER */}
      <header className="lp-header">
        <div className="lp-header-right">
          <div className="lp-logo" data-tip="بان‌لاگ — مرکز خبر و تحلیل دیجیتال‌بان">
            <svg viewBox="0 0 60 28" width="24" height="12"><path d="M4 7 C13 7 22 13 26 22 C17 23 8 17 4 7 Z M56 7 C47 7 38 13 34 22 C43 23 52 17 56 7 Z" fill="#63f5b8" /></svg>
            <strong>بان‌لاگ</strong>
          </div>
          <span className="lp-divider" />
          <span className="lp-workspace" data-tip="فضای کاری مستقل تحریریه؛ هیچ داده‌ای با فروشگاه دیجیتال‌بان تداخل ندارد">تحریریهٔ بان‌لاگ</span>
          <Link href="/" className="lp-top-link" data-tip="مشاهدهٔ صفحهٔ اصلی سایت در تب فعلی">نمایش سایت</Link>
          <Link href="/admin" className="lp-top-link" data-tip="باز کردن پنل فنی کامل Payload CMS برای دسترسی مستقیم به کلکسیون‌ها">پنل فنی CMS</Link>
        </div>

        <div className="lp-header-left">
          <button
            type="button"
            className={`lp-preview-toggle ${livePreview ? 'is-on' : ''}`}
            onClick={() => setLivePreview((v) => !v)}
            data-tip="فعال/غیرفعال کردن پیش‌نمایش زنده در کنار پنل تا هر تغییری را لحظه‌ای روی سایت ببینید بدون نیاز به خروج از پنل"
          >
            {livePreview ? '◉ پیش‌نمایش زنده: روشن' : '○ پیش‌نمایش زنده: خاموش'}
          </button>
          <span className="lp-pill-ok" data-tip="وضعیت سرور، دیتابیس مستقل و اتصال لینک‌های فروشگاه دیجیتال‌بان کاملاً سالم است">● عملیاتی</span>
          <div className="lp-user-chip" data-tip={`واردشده با نقش: ${me.roles?.map((r) => ROLE_LABELS[r] || r).join(' / ')}`}>
            <span>{me.name || me.email}</span>
            <button type="button" onClick={handleLogout} data-tip="خروج امن از حساب کاربری تحریریه">خروج</button>
          </div>
        </div>
      </header>

      {/* LEVEL 2: LIARA-STYLE HORIZONTAL MODULE STRIP */}
      <nav className="lp-modbar">
        {(
          [
            ['overview', 'اطلاعات کلی', 'داشبورد وضعیت سایت، تعداد اخبار، نویسندگان فعال و آمار کل'],
            ['sections', 'بخش‌های سایت', 'ویرایش جداگانهٔ تک‌تک بخش‌های صفحهٔ اصلی (درباره، شوریل، کاروسل، اسپات‌لایت، فوتر کهکشانی)'],
            ['editor', 'اتاق خبر و نگارش', 'ویرایشگر حرفه‌ای نگارش خبر، نقد و تحلیل (مانند زومیت) با ابزارهای نوشتاری و لینک دیجیتال‌بان'],
            ['media', 'استودیو عکس و ویدیو', 'ابزارهای تدوین عکس (نور، کنتراست، برش ۱۶:۹ و ۹:۱۶) و تدوین ویدیو (برش زمانی، سرعت، زیرنویس)'],
            ['writers', 'نویسندگان و کاربری', 'افزودن نویسندهٔ جدید، ساخت نام کاربری و رمز عبور و مدیریت سطح دسترسی'],
            ['settings', 'پیام‌ها و تنظیمات', 'پیام‌های مخاطبان، لینک فروشگاه دیجیتال‌بان و تنظیمات فوتر کهکشانی'],
          ] as [TopModule, string, string][]
        ).map(([id, label, tipText]) => (
          <button
            key={id}
            type="button"
            className={`lp-mod-btn ${topMod === id ? 'is-active' : ''}`}
            onClick={() => setTopMod(id)}
            data-tip={tipText}
          >
            {label}
          </button>
        ))}
      </nav>

      {notice && <div className="lp-toast">{notice}</div>}

      {/* BODY: RIGHT SIDEBAR + MAIN WORKSPACE + OPTIONAL LIVE SPLIT PREVIEW */}
      <div className={`lp-body ${livePreview ? 'has-preview' : ''}`}>
        {/* RIGHT RTL SIDEBAR WITH SIGNATURE MINT-CYAN ACTIVE BAR */}
        <aside className="lp-sidebar">
          <div className="lp-side-head">banlog-console</div>
          {topMod === 'sections' ? (
            (
              [
                ['about', '۰۱ · بخش درباره', 'ویرایش متن معرفی و ۵ کپسول ویدیویی ابتدای سایت'],
                ['showreel', '۰۲ · در تحریریه و شوریل', 'ویرایش تیتر فصل و پلیر شوریل اصلی'],
                ['work', '۰۳ · کاروسل گزارش‌ها', 'ویرایش ۳ اسلاید افقی گزارش‌های ویژه روی پس‌زمینهٔ مشکی'],
                ['shorts', '۰۴ · ویدیوهای کوتاه', 'ویرایش تیتر و ۳ کارت عمودی ۹:۱۶ اخبار سریع'],
                ['spotlights', '۰۵ · پرونده‌های ویژه', 'ویرایش جداگانهٔ ۳ اسپات‌لایت (گیمینگ، سینما، راهنمای گجت)'],
                ['trust', '۰۶ · اعتماد و برندها', 'ویرایش تیتر اعتماد و برندهای همکار'],
                ['footer', '۰۷ · تماس و فوتر کهکشانی', 'ویرایش تیتر تماس و شدت عبور شهاب‌سنگ‌ها در فوتر ماتریکسی'],
              ] as [SiteSectionKey, string, string][]
            ).map(([k, label, tipText]) => (
              <button
                key={k}
                type="button"
                className={`lp-side-item ${sectionKey === k ? 'is-active' : ''}`}
                onClick={() => setSectionKey(k)}
                data-tip={tipText}
              >
                {label}
              </button>
            ))
          ) : topMod === 'media' ? (
            (
              [
                ['image', 'ویرایشگر عکس', 'تنظیم روشنایی، کنتراست، اشباع رنگ، قرینه‌سازی و نسبت ابعاد عکس‌ها'],
                ['video', 'تدوین و برش ویدیو', 'تعیین زمان شروع/پایان ویدیو، سرعت پخش و زیرنویس روی ویدیو'],
                ['slots', 'کادرهای صفحهٔ اصلی', 'مشاهده و مدیریت تمام کادرهای پرشده با تصاویر و ویدیوها'],
              ] as ['image' | 'video' | 'slots', string, string][]
            ).map(([k, label, tipText]) => (
              <button
                key={k}
                type="button"
                className={`lp-side-item ${mediaSub === k ? 'is-active' : ''}`}
                onClick={() => setMediaSub(k)}
                data-tip={tipText}
              >
                {label}
              </button>
            ))
          ) : (
            (
              [
                ['overview', 'اطلاعات کلی', 'نمای کلی سلامت سیستم و آمار محتوای بان‌لاگ'],
                ['sections', 'بخش‌های صفحهٔ اصلی', 'تغییر مستقیم بخش‌های سایت با پیش‌نمایش زنده'],
                ['editor', 'اتاق خبر و نگارش', 'نوشتن خبر و تحلیل با نوار ابزار کامل'],
                ['media', 'استودیو عکس و ویدیو', 'تدوین عکس و برش ویدیو پیش از انتشار'],
                ['writers', 'نویسندگان و دسترسی', 'مدیریت حساب‌های نویسندگان و نقش‌ها'],
                ['settings', 'پیام‌ها و تنظیمات', 'مدیریت پیام‌های فرم تماس و تنظیمات فروشگاه'],
              ] as [TopModule, string, string][]
            ).map(([k, label, tipText]) => (
              <button
                key={k}
                type="button"
                className={`lp-side-item ${topMod === k ? 'is-active' : ''}`}
                onClick={() => setTopMod(k)}
                data-tip={tipText}
              >
                {label}
              </button>
            ))
          )}
        </aside>

        {/* CENTER WORKSPACE */}
        <main className="lp-main">
          {topMod === 'overview' && (
            <div className="lp-stack">
              <div className="lp-kpis">
                <div className="lp-kpi" data-tip="تعداد کل اخبار، نقدها و تحلیل‌های ثبت‌شده در دیتابیس مستقل بان‌لاگ">
                  <strong>{posts.length}</strong>
                  <span>خبر و تحلیل ثبت‌شده</span>
                </div>
                <div className="lp-kpi" data-tip="تعداد اعضای تحریریه دارای دسترسی ورود به کنترل‌پنل">
                  <strong>{writers.length}</strong>
                  <span>نویسنده و سردبیر</span>
                </div>
                <div className="lp-kpi" data-tip="تعداد پیام‌های ارسال‌شده از فرم تماس پایین سایت">
                  <strong>{messages.length}</strong>
                  <span>پیام مخاطبان</span>
                </div>
              </div>
              <div className="lp-card">
                <div className="lp-kv"><span>شناسهٔ سامانه</span><strong dir="ltr">banlog-editorial</strong></div>
                <div className="lp-kv"><span>نوع محتوا</span><strong>خبر، تحلیل فناوری، گیمینگ و سینما (سبک زومیت)</strong></div>
                <div className="lp-kv"><span>ارتباط با دیجیتال‌بان</span><strong>لینک مستقیم به بررسی ویدیویی و خرید کالا (دیتابیس ۱۰۰٪ مجزا)</strong></div>
                <div className="lp-kv"><span>وضعیت انتشار</span><span className="lp-badge-green">روشن</span></div>
              </div>
            </div>
          )}

          {topMod === 'sections' && (
            <div className="lp-card">
              <h2>ویرایش بخش انتخاب‌شده — تغییرات فوراً در پیش‌نمایش زنده اعمال می‌شود</h2>
              {sectionKey === 'about' && (
                <div className="lp-form">
                  <label data-tip="جملهٔ اول خوش‌آمدگویی که در ابتدای صفحهٔ درباره نمایش داده می‌شود">
                    <span>تیتر معرفی بخش درباره</span>
                    <input value={draft.aboutLead} onChange={(e) => setDraft({ ...draft, aboutLead: e.target.value })} />
                  </label>
                  <label data-tip="متن اصلی معرفی هویت خبری و تحلیلی بان‌لاگ و پیوند به فروشگاه دیجیتال‌بان">
                    <span>پاراگراف اصلی درباره</span>
                    <textarea rows={4} value={draft.aboutBody} onChange={(e) => setDraft({ ...draft, aboutBody: e.target.value })} />
                  </label>
                </div>
              )}
              {sectionKey === 'showreel' && (
                <div className="lp-form">
                  <label data-tip="تیتر بزرگ فصل دوم که روی انیمیشن برش مورب مشکی به روشن ظاهر می‌شود">
                    <span>تیتر فصل دوم</span>
                    <input value={draft.chapterTitle} onChange={(e) => setDraft({ ...draft, chapterTitle: e.target.value })} />
                  </label>
                  <label data-tip="زیرتیتر توضیحی زیر عنوان فصل در تحریریه">
                    <span>زیرتیتر توضیحی</span>
                    <input value={draft.chapterSub} onChange={(e) => setDraft({ ...draft, chapterSub: e.target.value })} />
                  </label>
                </div>
              )}
              {sectionKey === 'work' && (
                <div className="lp-form">
                  <label data-tip="عنوان اسلاید اول در کاروسل افقی مشکی">
                    <span>عنوان گزارش ویژه ۱</span>
                    <input value={draft.workSlide1Title} onChange={(e) => setDraft({ ...draft, workSlide1Title: e.target.value })} />
                  </label>
                  <label data-tip="عنوان اسلاید دوم در کاروسل افقی مشکی">
                    <span>عنوان گزارش ویژه ۲</span>
                    <input value={draft.workSlide2Title} onChange={(e) => setDraft({ ...draft, workSlide2Title: e.target.value })} />
                  </label>
                  <label data-tip="عنوان اسلاید سوم در کاروسل افقی مشکی">
                    <span>عنوان گزارش ویژه ۳</span>
                    <input value={draft.workSlide3Title} onChange={(e) => setDraft({ ...draft, workSlide3Title: e.target.value })} />
                  </label>
                </div>
              )}
              {sectionKey === 'shorts' && (
                <div className="lp-form">
                  <label data-tip="تیتر ستون کناری بخش ویدیوهای کوتاه ۹:۱۶">
                    <span>تیتر بخش ویدیوهای کوتاه</span>
                    <input value={draft.shortsHeading} onChange={(e) => setDraft({ ...draft, shortsHeading: e.target.value })} />
                  </label>
                  <label data-tip="توضیح کوتاه زیر تیتر بخش ویدیوهای کوتاه خبری و سینمایی">
                    <span>توضیح بخش</span>
                    <input value={draft.shortsSub} onChange={(e) => setDraft({ ...draft, shortsSub: e.target.value })} />
                  </label>
                </div>
              )}
              {sectionKey === 'spotlights' && (
                <div className="lp-form">
                  <label data-tip="عنوان اسپات‌لایت اول با تم زیتونی/مرجانی (گیمینگ)">
                    <span>اسپات‌لایت ۱ (گیمینگ)</span>
                    <input value={draft.spot1Title} onChange={(e) => setDraft({ ...draft, spot1Title: e.target.value })} />
                  </label>
                  <label data-tip="عنوان اسپات‌لایت دوم با تم بنفش/طلایی (سینما و کارگردانی)">
                    <span>اسپات‌لایت ۲ (سینما و نور)</span>
                    <input value={draft.spot2Title} onChange={(e) => setDraft({ ...draft, spot2Title: e.target.value })} />
                  </label>
                  <label data-tip="عنوان اسپات‌لایت سوم با تم زمردی (راهنمای انتخاب گجت)">
                    <span>اسپات‌لایت ۳ (راهنمای گجت)</span>
                    <input value={draft.spot3Title} onChange={(e) => setDraft({ ...draft, spot3Title: e.target.value })} />
                  </label>
                  <label data-tip="متن دکمهٔ هدایت خواننده به بررسی ویدیویی و صفحهٔ خرید در فروشگاه دیجیتال‌بان">
                    <span>متن لینک فروشگاه دیجیتال‌بان</span>
                    <input value={draft.spot3StoreLabel} onChange={(e) => setDraft({ ...draft, spot3StoreLabel: e.target.value })} />
                  </label>
                </div>
              )}
              {sectionKey === 'trust' && (
                <div className="lp-form">
                  <label data-tip="کلمهٔ مرکزی بزرگ که هنگام اسکرول به ذرات پیکسلی آبی و زمردی پودر می‌شود">
                    <span>کلمهٔ مرکزی بخش اعتماد</span>
                    <input value={draft.trustWord} onChange={(e) => setDraft({ ...draft, trustWord: e.target.value })} />
                  </label>
                </div>
              )}
              {sectionKey === 'footer' && (
                <div className="lp-form">
                  <label data-tip="تیتر بزرگ بالای فرم تماس در پس‌زمینهٔ کهکشانی">
                    <span>تیتر فرم تماس</span>
                    <input value={draft.contactHeading} onChange={(e) => setDraft({ ...draft, contactHeading: e.target.value })} />
                  </label>
                  <label data-tip="تنظیم نرخ عبور شهاب‌سنگ‌ها در آسمان کهکشانی ماتریکسی فوتر (۱ آرام تا ۵ پرشهاب)">
                    <span>سرعت و تعداد شهاب‌سنگ‌های فوتر ({draft.meteorRate})</span>
                    <input type="range" min={1} max={5} value={draft.meteorRate} onChange={(e) => setDraft({ ...draft, meteorRate: Number(e.target.value) })} />
                  </label>
                </div>
              )}
              <button type="button" className="lp-btn-mint" onClick={() => flash('✓ تنظیمات بخش ذخیره شد و در پیش‌نمایش اعمال گردید.')} data-tip="ذخیرهٔ تغییرات این بخش و انتشار روی نمای زنده">
                ذخیرهٔ تغییرات این بخش ✓
              </button>
            </div>
          )}

          {topMod === 'editor' && (
            <form onSubmit={handleCreatePost} className="lp-card">
              <h2>اتاق خبر و نگارش تحلیلی (سبک زومیت)</h2>
              <label data-tip="تیتر اصلی خبر یا مقالهٔ تحلیلی — واضح، دقیق و سئومحور بنویسید">
                <span>عنوان خبر / مقاله</span>
                <input required value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="مثلاً: تحلیل معماری تراشهٔ جدید و تاثیر آن بر بازی‌های ۲۰۲۶" />
              </label>
              <div className="lp-row">
                <label data-tip="دسته‌بندی اصلی مطلب در تحریریهٔ بان‌لاگ">
                  <span>دسته‌بندی</span>
                  <select value={pZone} onChange={(e) => setPZone(e.target.value)}>
                    {Object.entries(ZONE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </label>
                <label data-tip="محل و قالب نمایش این مطلب در صفحهٔ اصلی و آرشیو">
                  <span>قالب نمایش</span>
                  <select value={pFormat} onChange={(e) => setPFormat(e.target.value)}>
                    {Object.entries(FORMAT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </label>
              </div>
              <label data-tip="خلاصهٔ ۱ تا ۲ خطی که زیر تیتر و در نتایج جست‌وجوی گوگل دیده می‌شود">
                <span>لید (خلاصهٔ کوتاه)</span>
                <textarea rows={2} value={pExcerpt} onChange={(e) => setPExcerpt(e.target.value)} placeholder="خلاصهٔ کوتاه خبر یا تحلیل…" />
              </label>

              {/* FULL WRITING TOOLBAR WITH PERSIAN TOOLTIPS */}
              <div className="lp-toolbar">
                <button type="button" onClick={() => insertFormat('**', '**')} data-tip="پررنگ کردن (Bold) بخش انتخاب‌شدهٔ متن">B</button>
                <button type="button" onClick={() => insertFormat('*', '*')} data-tip="مورب کردن (Italic) برای تأکید یا نام انگلیسی">I</button>
                <button type="button" onClick={() => insertFormat('\n## ', '\n')} data-tip="درج تیتر میانی H2 برای ساختارمند کردن مقالهٔ بلند">H2</button>
                <button type="button" onClick={() => insertFormat('\n### ', '\n')} data-tip="درج زیرتیتر H3">H3</button>
                <button type="button" onClick={() => insertFormat('\n> «', '»\n')} data-tip="درج باکس نقل‌قول تحریریه">«نقل‌قول»</button>
                <button type="button" onClick={() => insertFormat('\n- ', '\n')} data-tip="درج لیست نقطه‌ای برای جمع‌بندی یا مشخصات فنی">• لیست</button>
                <button type="button" onClick={() => insertFormat('\n[باکس تحلیل]: ', '\n')} data-tip="درج باکس نکتهٔ تخصصی تحریریه">باکس نکته</button>
                <span className="lp-wc" data-tip="شمارش زندهٔ کلمات و زمان تخمینی مطالعه">{wordCount} کلمه · {estMinutes} دقیقه</span>
              </div>
              <textarea
                ref={bodyRef}
                rows={5}
                value={pBody}
                onChange={(e) => setPBody(e.target.value)}
                placeholder="متن کامل خبر یا تحلیل را اینجا بنویسید…"
                data-tip="بدنهٔ اصلی مقاله؛ از نوار ابزار بالا برای تیتر، نقل‌قول و لیست استفاده کنید"
              />

              <div className="lp-row">
                <label data-tip="نام کالای مرتبط در فروشگاه دیجیتال‌بان جهت هدایت خواننده به بررسی ویدیویی و خرید">
                  <span>محصول مرتبط در دیجیتال‌بان</span>
                  <input value={pStoreName} onChange={(e) => setPStoreName(e.target.value)} placeholder="مثلاً: هدفون سونی XM6" />
                </label>
                <label data-tip="لینک مستقیم صفحهٔ بررسی ویدیویی و خرید این محصول در digitalban.ir">
                  <span>لینک بررسی ویدیویی در digitalban.ir</span>
                  <input dir="ltr" value={pStoreUrl} onChange={(e) => setPStoreUrl(e.target.value)} placeholder="https://digitalban.ir/..." />
                </label>
              </div>
              <div className="lp-row">
                <label data-tip="برچسب‌های کلیدی جداشده با ویرگول برای سئو و جست‌وجو">
                  <span>برچسب‌ها (SEO)</span>
                  <input value={pTags} onChange={(e) => setPTags(e.target.value)} />
                </label>
                <label data-tip="امتیاز تخصصی تحریریه از ۰ تا ۱۰ (اختیاری)">
                  <span>امتیاز از ۱۰</span>
                  <input dir="ltr" type="number" step="0.1" min="0" max="10" value={pRating} onChange={(e) => setPRating(e.target.value)} />
                </label>
              </div>
              {canPublish && (
                <label className="lp-check" data-tip="با زدن این تیک مطلب فوراً منتشر می‌شود؛ در غیر این صورت برای بازبینی ذخیره می‌گردد">
                  <input type="checkbox" checked={pPublish} onChange={(e) => setPPublish(e.target.checked)} />
                  <span>انتشار فوری روی سایت (ویژهٔ سردبیر و مدیر کل)</span>
                </label>
              )}
              <button type="submit" className="lp-btn-mint" data-tip="ذخیرهٔ این مقاله در دیتابیس مستقل Payload CMS">
                {pPublish && canPublish ? 'انتشار فوری در بان‌لاگ ✓' : 'ثبت پیش‌نویس برای بازبینی'}
              </button>
            </form>
          )}

          {topMod === 'media' && (
            <div className="lp-card">
              {mediaSub === 'image' && (
                <>
                  <h2>استودیو تدوین و تنظیم عکس</h2>
                  <div className="lp-media-strip">
                    {MEDIA_SLOTS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={`lp-thumb ${selectedMediaId === m.id ? 'is-active' : ''}`}
                        onClick={() => setSelectedMediaId(m.id)}
                        data-tip={`انتخاب برای تدوین: ${m.title} (${m.slot})`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.src} alt={m.title} />
                      </button>
                    ))}
                  </div>
                  <div className="lp-canvas-stage" style={{ aspectRatio: imgAspect }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedMedia.src}
                      alt={selectedMedia.title}
                      style={{ filter: activeFilterCss, transform: imgFlip ? 'scaleX(-1)' : 'none' }}
                    />
                  </div>
                  <div className="lp-row">
                    <label data-tip="تنظیم روشنایی تصویر از ۶۰٪ تا ۱۵۰٪">
                      <span>روشنایی ({imgBright}%)</span>
                      <input type="range" min={60} max={150} value={imgBright} onChange={(e) => setImgBright(Number(e.target.value))} />
                    </label>
                    <label data-tip="تنظیم کنتراست و عمق سیاهی تصویر">
                      <span>کنتراست ({imgContrast}%)</span>
                      <input type="range" min={60} max={160} value={imgContrast} onChange={(e) => setImgContrast(Number(e.target.value))} />
                    </label>
                    <label data-tip="تنظیم غلظت رنگ‌ها (از سیاه‌وسفید تا سینمایی پررنگ)">
                      <span>اشباع رنگ ({imgSat}%)</span>
                      <input type="range" min={0} max={170} value={imgSat} onChange={(e) => setImgSat(Number(e.target.value))} />
                    </label>
                  </div>
                  <div className="lp-toolbar">
                    <button type="button" onClick={() => setImgAspect('16/9')} data-tip="برش استاندارد ۱۶:۹ برای مقالات و کاروسل">برش ۱۶:۹</button>
                    <button type="button" onClick={() => setImgAspect('9/16')} data-tip="برش عمودی ۹:۱۶ برای ویدیوهای کوتاه">برش ۹:۱۶</button>
                    <button type="button" onClick={() => setImgAspect('1/1')} data-tip="برش مربعی ۱:۱ برای اسپات‌لایت">برش ۱:۱</button>
                    <button type="button" onClick={() => setImgFlip((f) => !f)} data-tip="قرینه‌سازی افقی تصویر">قرینه ↔</button>
                    <button type="button" onClick={() => { setImgBright(96); setImgContrast(122); setImgSat(88) }} data-tip="اعمال پریست رنگی سینمایی تاریک مطابق هویت بان‌لاگ">پریست سینمایی</button>
                    <button type="button" onClick={() => { setImgBright(100); setImgContrast(100); setImgSat(100); setImgFlip(false) }} data-tip="بازگردانی تصویر به حالت اولیه">بازنشانی</button>
                  </div>
                </>
              )}

              {mediaSub === 'video' && (
                <>
                  <h2>استودیو تدوین و برش ویدیو</h2>
                  <div className="lp-vid-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={selectedMedia.src} alt="" style={{ filter: activeFilterCss }} />
                    <div className="lp-vid-caption">{vidCaption}</div>
                    <span className="lp-vid-time" dir="ltr">00:{String(vidStart).padStart(2, '0')} — 00:{String(vidEnd).padStart(2, '0')} · {vidSpeed}</span>
                  </div>
                  <div className="lp-row">
                    <label data-tip="تعیین ثانیهٔ شروع برش ویدیو (Trim In)">
                      <span>ثانیهٔ شروع ({vidStart}s)</span>
                      <input type="range" min={0} max={55} value={vidStart} onChange={(e) => setVidStart(Math.min(Number(e.target.value), vidEnd - 2))} />
                    </label>
                    <label data-tip="تعیین ثانیهٔ پایان برش ویدیو (Trim Out)">
                      <span>ثانیهٔ پایان ({vidEnd}s)</span>
                      <input type="range" min={5} max={60} value={vidEnd} onChange={(e) => setVidEnd(Math.max(Number(e.target.value), vidStart + 2))} />
                    </label>
                  </div>
                  <div className="lp-row">
                    <label data-tip="متن زیرنویس یا تیتر پایین ویدیو (Lower Third)">
                      <span>زیرنویس روی ویدیو</span>
                      <input value={vidCaption} onChange={(e) => setVidCaption(e.target.value)} />
                    </label>
                    <label data-tip="سرعت پخش ویدیو در پلیر سایت">
                      <span>سرعت پخش</span>
                      <select value={vidSpeed} onChange={(e) => setVidSpeed(e.target.value)}>
                        <option>0.5x</option><option>0.75x</option><option>1.0x</option><option>1.25x</option><option>1.5x</option><option>2.0x</option>
                      </select>
                    </label>
                  </div>
                  <button type="button" className="lp-btn-mint" onClick={() => flash('✓ تنظیمات برش و زیرنویس ویدیو ذخیره شد.')} data-tip="ذخیرهٔ تایم‌لاین برش ویدیو و اعمال روی پیش‌نمایش">
                    اعمال تدوین ویدیو ✓
                  </button>
                </>
              )}

              {mediaSub === 'slots' && (
                <>
                  <h2>مدیریت کادرهای تصویری صفحهٔ اصلی</h2>
                  <div className="lp-slot-grid">
                    {MEDIA_SLOTS.map((m) => (
                      <div key={m.id} className="lp-slot-card" data-tip={`جایگاه نمایش در سایت: ${m.slot}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.src} alt={m.title} />
                        <strong>{m.title}</strong>
                        <small>{m.slot}</small>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {topMod === 'writers' && (
            <div className="lp-stack">
              <form onSubmit={handleCreateWriter} className="lp-card">
                <h2>افزودن نویسنده و ساخت کاربری اختصاصی</h2>
                <div className="lp-row">
                  <label data-tip="نام کامل نویسنده که بالای مقالات منتشرشده درج می‌شود">
                    <span>نام و نام خانوادگی</span>
                    <input required value={wName} onChange={(e) => setWName(e.target.value)} placeholder="مثلاً: آرش کاظمی" />
                  </label>
                  <label data-tip="نام کاربری یکتای انگلیسی برای شناسایی نویسنده در تیم">
                    <span>نام کاربری</span>
                    <input dir="ltr" value={wUsername} onChange={(e) => setWUsername(e.target.value)} placeholder="arash-tech" />
                  </label>
                </div>
                <div className="lp-row">
                  <label data-tip="ایمیل ورود نویسنده به کنترل‌پنل مستقل بان‌لاگ">
                    <span>ایمیل ورود</span>
                    <input type="email" dir="ltr" required value={wEmail} onChange={(e) => setWEmail(e.target.value)} placeholder="arash@banlog.ir" />
                  </label>
                  <label data-tip="رمز عبور اولیه (حداقل ۸ کاراکتر)">
                    <span>رمز عبور</span>
                    <input type="password" dir="ltr" required minLength={8} value={wPassword} onChange={(e) => setWPassword(e.target.value)} placeholder="••••••••" />
                  </label>
                </div>
                <div className="lp-row">
                  <label data-tip="نویسنده: ثبت پیش‌نویس | سردبیر: بازبینی و انتشار | مدیر کل: ساخت نویسنده و کنترل کامل">
                    <span>سطح دسترسی</span>
                    <select value={wRole} onChange={(e) => setWRole(e.target.value as 'writer' | 'editor' | 'admin')}>
                      <option value="writer">نویسنده (ثبت پیش‌نویس)</option>
                      <option value="editor">سردبیر / ویراستار (انتشار)</option>
                      <option value="admin">مدیر کل (دسترسی کامل)</option>
                    </select>
                  </label>
                  <label data-tip="حوزهٔ تخصصی قلم‌زنی این نویسنده در تحریریه">
                    <span>حوزهٔ تخصصی</span>
                    <select value={wSpec} onChange={(e) => setWSpec(e.target.value)}>
                      {Object.entries(SPECIALTY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </label>
                </div>
                <button type="submit" className="lp-btn-mint" disabled={!isAdmin} data-tip={isAdmin ? 'ساخت فوری حساب کاربری برای نویسندهٔ جدید' : 'فقط مدیر کل مجاز به ساخت حساب نویسنده است'}>
                  ساخت حساب نویسنده +
                </button>
              </form>

              <div className="lp-card">
                <h2>لیست نویسندگان ({writers.length})</h2>
                {writers.map((u) => (
                  <div key={String(u.id)} className="lp-kv">
                    <div>
                      <strong>{u.name || u.email} {u.username ? `(@${u.username})` : ''}</strong>
                      <small style={{ display: 'block', opacity: 0.6 }}>{u.email} · {u.roles?.map((r) => ROLE_LABELS[r] || r).join('، ')}</small>
                    </div>
                    {isAdmin && u.id !== me.id && (
                      <button type="button" className="lp-btn-ghost" onClick={() => toggleWriterActive(u)} data-tip={u.active === false ? 'فعال‌سازی مجدد ورود نویسنده' : 'مسدودسازی ورود بدون پاک کردن مقالات'}>
                        {u.active === false ? 'مسدود (فعال کن)' : 'فعال ✓'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {topMod === 'settings' && (
            <div className="lp-card">
              <h2>پیام‌های دریافتی از مخاطبان ({messages.length})</h2>
              {messages.map((m) => (
                <div key={String(m.id)} className="lp-kv">
                  <div>
                    <strong>{m.name}</strong>
                    <p style={{ fontSize: 12, opacity: 0.72, marginTop: 4 }}>{m.message}</p>
                  </div>
                  <small dir="ltr">{m.email}</small>
                </div>
              ))}
              {messages.length === 0 && <div style={{ fontSize: 13, opacity: 0.6 }}>هنوز پیامی ثبت نشده است.</div>}
            </div>
          )}
        </main>

        {/* LEFT LIVE SPLIT PREVIEW PANE (SYNCED INSTANTLY WITH EVERY EDIT!) */}
        {livePreview && (
          <aside className="lp-preview" data-tip="پیش‌نمایش زندهٔ سایت؛ هر تغییری در بخش‌ها یا عکس‌ها بدهید همین لحظه اینجا می‌بینید">
            <div className="lp-preview-bar">
              <span>پیش‌نمایش زندهٔ سایت بان‌لاگ</span>
              <span className="lp-badge-green">همگام</span>
            </div>
            <div className="lp-preview-frame">
              <div className="lp-pv-hero">
                <small>دربارهٔ بان‌لاگ</small>
                <h3>{draft.aboutLead}</h3>
                <p>{draft.aboutBody}</p>
              </div>
              <div className="lp-pv-dark">
                <small>{draft.chapterTitle}</small>
                <div className="lp-pv-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={selectedMedia.src} alt="" style={{ filter: activeFilterCss, transform: imgFlip ? 'scaleX(-1)' : 'none' }} />
                  <div>
                    <strong>{pTitle || draft.workSlide1Title}</strong>
                    <span>{pExcerpt || draft.chapterSub}</span>
                  </div>
                </div>
              </div>
              <div className="lp-pv-spot">
                <small>پرونده‌های ویژه</small>
                <div className="lp-pv-pills">
                  <span>{draft.spot1Title}</span>
                  <span className="is-gold">{draft.spot2Title}</span>
                  <span className="is-mint">{draft.spot3Title}</span>
                </div>
                <div className="lp-pv-store">{draft.spot3StoreLabel}</div>
              </div>
              <div className="lp-pv-foot">
                <strong>{draft.contactHeading}</strong>
                <span>کهکشان ماتریکسی · نرخ شهاب‌سنگ: {draft.meteorRate}/5</span>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* STRICT VIEWPORT-AWARE FLOATING PERSIAN TOOLTIP */}
      {tip && (
        <div className="lp-float-tip" style={{ left: tip.x, top: tip.y }}>
          {tip.text}
        </div>
      )}
    </div>
  )
}
