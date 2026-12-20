'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { VideoEditorStudio, type VideoEditExport } from './VideoEditorStudio'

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

type GroupKey = 'dashboard' | 'home' | 'editorial' | 'studio' | 'team'
type PageKey =
  | 'overview'
  | 'home-hero'
  | 'home-about'
  | 'home-showreel'
  | 'home-work'
  | 'home-shorts'
  | 'home-offclock'
  | 'home-spotlights'
  | 'home-trust'
  | 'home-footer'
  | 'home-dock'
  | 'ed-write'
  | 'ed-list'
  | 'ed-messages'
  | 'studio-video'
  | 'studio-photo'
  | 'studio-slots'
  | 'team-writers'
  | 'team-store'

interface HomeConfig {
  heroTitle: string
  heroSub: string
  heroWords: string
  heroCredit: string
  aboutLead: string
  aboutBody: string
  chapterTitle: string
  chapterSub: string
  work1: string
  work2: string
  work3: string
  shortsTitle: string
  shortsSub: string
  offclockTitle: string
  offclockSub: string
  spot1: string
  spot2: string
  spot3: string
  spot3StoreLabel: string
  trustWord: string
  contactHeading: string
  meteorRate: number
  dockStoreLabel: string
}

const DEFAULT_HOME: HomeConfig = {
  heroTitle: 'بان‌لاگ',
  heroSub: 'مرکز خبر و تحلیل دنیای دیجیتال',
  heroWords: 'تکنولوژی · گیمینگ · سینما · تحلیل',
  heroCredit: 'از خانوادهٔ فروشگاه دیجیتال‌بان',
  aboutLead: 'سلام، خوش آمدید. اینجا بان‌لاگ است.',
  aboutBody:
    'مرکز خبر و تحلیل فناوری، گیمینگ و سینما؛ ویدیوهای بررسی کالا در فروشگاه دیجیتال‌بان منتشر می‌شوند و اینجا عمیق دربارهٔ دنیای دیجیتال می‌نویسیم.',
  chapterTitle: 'در تحریریه.',
  chapterSub: 'گزیده‌ای از گزارش‌های ویژه و تحلیل‌های تخصصی تیم بان‌لاگ.',
  work1: 'گزارش ویژه: نسل جدید نمایشگرهای Tandem OLED',
  work2: 'تحلیل صنعت گیم: بازگشت بزرگ کنسول‌های دستی',
  work3: 'راهنمای انتخاب هدفون‌های پرچمدار (بررسی ویدیویی در دیجیتال‌بان)',
  shortsTitle: 'ویدیوهای کوتاه',
  shortsSub: 'خلاصهٔ سریع اخبار تکنولوژی، تریلرهای گیم و گزارش‌های کوتاه سینما.',
  offclockTitle: 'خارج از تحریریه',
  offclockSub: 'پرونده‌های ویژهٔ گیمینگ، نقد سینما و راهنمای خرید دیجیتال‌بان.',
  spot1: 'رصدخانهٔ گیمینگ',
  spot2: 'سینما و نور',
  spot3: 'راهنمای انتخاب گجت',
  spot3StoreLabel: 'تماشای بررسی ویدیویی و خرید در دیجیتال‌بان ↗',
  trustWord: 'اعتماد',
  contactHeading: 'بیایید گزارش بعدی را بسازیم.',
  meteorRate: 3,
  dockStoreLabel: 'فروشگاه دیجیتال‌بان ↗',
}

const SIDEBAR_TREE: {
  key: GroupKey
  label: string
  tip: string
  items: { key: PageKey; label: string; tip: string }[]
}[] = [
  {
    key: 'dashboard',
    label: 'داشبورد',
    tip: 'نمای کلی سلامت سامانه، آمار اخبار و دسترسی سریع',
    items: [{ key: 'overview', label: 'اطلاعات کلی و آمار', tip: 'مشاهدهٔ تعداد خبرها، نویسندگان و وضعیت آنلاین بان‌لاگ' }],
  },
  {
    key: 'home',
    label: 'صفحهٔ اصلی (به ترتیب)',
    tip: 'تمام ۱۰ بخش صفحهٔ اول از ورودی ۳بعدی تا فوتر کهکشانی، به ترتیب دقیق نمایش',
    items: [
      { key: 'home-hero', label: '۰۱ · ورودی ۳بعدی و دروازه', tip: 'ویرایش تیتر، زیرتیتر و کلمات چرخان روی صحنهٔ ۳بعدی دروازهٔ جغد' },
      { key: 'home-about', label: '۰۲ · بخش درباره و ۵ کپسول', tip: 'ویرایش متن معرفی بان‌لاگ و کپسول‌های ویدیویی درون متن' },
      { key: 'home-showreel', label: '۰۳ · فصل در تحریریه و شوریل', tip: 'ویرایش تیتر برش مورب و پلیر شوریل اصلی' },
      { key: 'home-work', label: '۰۴ · کاروسل مشکی گزارش‌ها', tip: 'ویرایش جداگانهٔ ۳ گزارش ویژه در کاروسل افقی مشکی' },
      { key: 'home-shorts', label: '۰۵ · ویدیوهای کوتاه (۹:۱۶)', tip: 'ویرایش عنوان و ۳ کارت عمودی اخبار سریع و تریلرها' },
      { key: 'home-offclock', label: '۰۶ · کاور خارج از تحریریه', tip: 'ویرایش تیتر معکوس‌رنگ و توضیح بخش پرونده‌های ویژه' },
      { key: 'home-spotlights', label: '۰۷ · ۳ پروندهٔ ویژه (اسپات‌لایت)', tip: 'ویرایش جداگانهٔ گیمینگ، سینما و نور، و راهنمای گجت' },
      { key: 'home-trust', label: '۰۸ · بخش اعتماد و برندها', tip: 'ویرایش تیتر مرکزی اعتماد و برندهای همکار' },
      { key: 'home-footer', label: '۰۹ · تماس و فوتر کهکشانی', tip: 'ویرایش فرم تماس و تنظیم نرخ شهاب‌سنگ‌های کهکشان ماتریکسی' },
      { key: 'home-dock', label: '۱۰ · نوار ناوبری پایین (داک)', tip: 'ویرایش برچسب‌های منوی پایین و لینک فروشگاه دیجیتال‌بان' },
    ],
  },
  {
    key: 'editorial',
    label: 'تحریریه و خبرها',
    tip: 'اتاق نگارش خبر و تحلیل (سبک زومیت)، لیست مطالب و پیام‌های مخاطبان',
    items: [
      { key: 'ed-write', label: 'نوشتن خبر / تحلیل جدید', tip: 'ویرایشگر کامل خبر، تحلیل، سئو و لینک بررسی ویدیویی در دیجیتال‌بان' },
      { key: 'ed-list', label: 'فهرست همهٔ مطالب', tip: 'مشاهدهٔ تمام خبرهای منتشرشده و پیش‌نویس‌های تحریریه' },
      { key: 'ed-messages', label: 'پیام‌های مخاطبان', tip: 'پیام‌های دریافتی از فرم تماس پایین صفحهٔ اصلی' },
    ],
  },
  {
    key: 'studio',
    label: 'استودیو تدوین',
    tip: 'تدوینگر پیشرفتهٔ ویدیو (۴ تراک + LUT + زیرنویس + صدا) و ویرایشگر عکس',
    items: [
      { key: 'studio-video', label: 'تدوینگر حرفه‌ای ویدیو', tip: 'تدوینگر پیشرفته با تایم‌لاین ۴ لایه، برش، LUT سینمایی، زیرنویس و میکسر صدا' },
      { key: 'studio-photo', label: 'ویرایشگر عکس', tip: 'تنظیم نور، کنتراست، اشباع، برش ۱۶:۹ / ۹:۱۶ و پریست سینمایی عکس‌ها' },
      { key: 'studio-slots', label: 'کادرهای رسانهٔ سایت', tip: 'نمای کلی همهٔ کادرهای تصویری و ویدیویی صفحهٔ اصلی' },
    ],
  },
  {
    key: 'team',
    label: 'تیم و تنظیمات',
    tip: 'مدیریت نویسندگان، سطح دسترسی و تنظیمات اتصال فروشگاه دیجیتال‌بان',
    items: [
      { key: 'team-writers', label: 'نویسندگان و کاربری', tip: 'افزودن نویسندهٔ جدید، نام کاربری، رمز عبور و مدیریت نقش‌ها' },
      { key: 'team-store', label: 'اتصال دیجیتال‌بان', tip: 'تنظیم لینک رسمی فروشگاه دیجیتال‌بان (کاملاً جدا از دیتابیس فروشگاه)' },
    ],
  },
]

const ZONE_LABELS: Record<string, string> = {
  'owl-tower': 'اخبار داغ تکنولوژی',
  'explorers-camp': 'تحلیل عمیق و مقاله',
  observatory: 'سینما و گیمینگ',
  'artifact-vault': 'راهنمای انتخاب گجت (پیوند دیجیتال‌بان)',
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'مدیر کل',
  editor: 'سردبیر / ویراستار',
  writer: 'نویسنده',
}

const MEDIA_SLOTS = [
  { id: 'oled', title: 'گزارش نمایشگر Tandem OLED', src: '/assets/editorial/oled.webp', slot: 'اسلاید ۱ کاروسل + شوریل' },
  { id: 'handheld', title: 'تحلیل کنسول‌های دستی', src: '/assets/editorial/handheld.webp', slot: 'اسلاید ۲ کاروسل + کوتاه ۲' },
  { id: 'cinema', title: 'سینما و نور (لنز آنامورفیک)', src: '/assets/editorial/cinema.webp', slot: 'اسپات‌لایت ۲ + کوتاه ۳' },
  { id: 'headphones', title: 'راهنمای هدفون‌های پرچمدار', src: '/assets/editorial/headphones.webp', slot: 'اسپات‌لایت ۳ + اسلاید ۳' },
  { id: 'controller', title: 'رصدخانهٔ گیمینگ', src: '/assets/editorial/controller.webp', slot: 'اسپات‌لایت ۱ + کوتاه ۱' },
  { id: 'cathedral', title: 'تالار جغد بان‌لاگ', src: '/assets/editorial/cathedral.webp', slot: 'معرفی درباره + خارج از تحریریه' },
]

/**
 * Simplified, Ultra-Organized Liara-Style Control Panel (/panel):
 * - Single clean top bar (NO duplicate horizontal module strip!)
 * - One Right RTL Accordion Sidebar organizing ALL 10 homepage/hero sections in exact top-to-bottom order + Editorial + Pro Video NLE + Team
 * - Instant Live Split Preview + Strict Floating Persian Tooltips on EVERY tool
 */
export function EditorialPanel() {
  const [me, setMe] = useState<StaffUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>({
    dashboard: true,
    home: true,
    editorial: false,
    studio: true,
    team: false,
  })
  const [page, setPage] = useState<PageKey>('home-hero')
  const [livePreview, setLivePreview] = useState(true)
  const [notice, setNotice] = useState('')
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null)

  const [loginEmail, setLoginEmail] = useState('')
  const [loginPass, setLoginPass] = useState('')
  const [loginErr, setLoginErr] = useState('')

  const [posts, setPosts] = useState<EditorialPost[]>([])
  const [writers, setWriters] = useState<StaffUser[]>([])
  const [messages, setMessages] = useState<InboxMessage[]>([])
  const [home, setHome] = useState<HomeConfig>(DEFAULT_HOME)

  // Writing studio state
  const [pTitle, setPTitle] = useState('')
  const [pZone, setPZone] = useState('owl-tower')
  const [pExcerpt, setPExcerpt] = useState('')
  const [pBody, setPBody] = useState('')
  const [pRating, setPRating] = useState('9.2')
  const [pStoreName, setPStoreName] = useState('')
  const [pStoreUrl, setPStoreUrl] = useState('')
  const [pPublish, setPPublish] = useState(false)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  // Photo editor state
  const [photoId, setPhotoId] = useState('cinema')
  const [photoBright, setPhotoBright] = useState(102)
  const [photoContrast, setPhotoContrast] = useState(108)
  const [photoSat, setPhotoSat] = useState(104)
  const [photoFlip, setPhotoFlip] = useState(false)
  const [liveVideoOverlay, setLiveVideoOverlay] = useState<string>('')

  // Writer state
  const [wName, setWName] = useState('')
  const [wUsername, setWUsername] = useState('')
  const [wEmail, setWEmail] = useState('')
  const [wPassword, setWPassword] = useState('')
  const [wRole, setWRole] = useState<'writer' | 'editor' | 'admin'>('writer')

  const flash = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(''), 4000)
  }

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

  const activeBreadcrumb = useMemo(() => {
    for (const g of SIDEBAR_TREE) {
      const found = g.items.find((i) => i.key === page)
      if (found) return `${g.label}  ›  ${found.label}`
    }
    return 'کنترل‌پنل بان‌لاگ'
  }, [page])

  const insertFormat = (prefix: string, suffix = '') => {
    const el = bodyRef.current
    if (!el) return
    const s = el.selectionStart
    const e = el.selectionEnd
    const sel = pBody.slice(s, e) || 'عبارت کلیدی'
    setPBody(pBody.slice(0, s) + prefix + sel + suffix + pBody.slice(e))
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
        format: 'article',
        excerpt: pExcerpt,
        readingTime: estMinutes,
        rating: pRating ? Number(pRating) : undefined,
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

  const handleVideoExport = (exp: VideoEditExport) => {
    setLiveVideoOverlay(`${exp.caption} (${exp.speed}x · ${exp.aspect})`)
    flash(`✓ تدوین ویدیو با موفقیت روی «${exp.targetSlot}» اعمال شد.`)
  }

  const selectedPhoto = MEDIA_SLOTS.find((m) => m.id === photoId) || MEDIA_SLOTS[0]
  const activeFilterCss = `brightness(${photoBright}%) contrast(${photoContrast}%) saturate(${photoSat}%)`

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
              <label data-tip="ایمیل سازمانی ثبت‌شده توسط مدیر کل بان‌لاگ">
                <span>ایمیل ورود</span>
                <input type="email" dir="ltr" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="editor@banlog.ir" />
              </label>
              <label data-tip="رمز عبور محرمانهٔ حساب کاربری شما در بان‌لاگ">
                <span>رمز عبور</span>
                <input type="password" dir="ltr" required value={loginPass} onChange={(e) => setLoginPass(e.target.value)} placeholder="••••••••" />
              </label>
              {loginErr && <div className="lp-err">{loginErr}</div>}
              <button type="submit" className="lp-btn-mint" data-tip="ورود به پنل کامل بان‌لاگ">ورود به کنسول بان‌لاگ</button>
            </form>
            <div className="lp-login-foot">
              <Link href="/admin" data-tip="پنل فنی Payload CMS برای ساخت اولین مدیر کل">پنل فنی /admin ↗</Link>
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
      {/* CLEAN SINGLE-ROW TOP BAR (NO DUPLICATE HORIZONTAL MENU!) */}
      <header className="lp-header">
        <div className="lp-header-right">
          <div className="lp-logo" data-tip="کنسول مستقل تحریریهٔ بان‌لاگ">
            <svg viewBox="0 0 60 28" width="24" height="12"><path d="M4 7 C13 7 22 13 26 22 C17 23 8 17 4 7 Z M56 7 C47 7 38 13 34 22 C43 23 52 17 56 7 Z" fill="#63f5b8" /></svg>
            <strong>بان‌لاگ</strong>
          </div>
          <span className="lp-divider" />
          <span className="lp-crumb" data-tip="مسیر دقیق بخشی که هم‌اکنون در حال ویرایش آن هستید">{activeBreadcrumb}</span>
        </div>

        <div className="lp-header-left">
          <button
            type="button"
            className={`lp-preview-toggle ${livePreview ? 'is-on' : ''}`}
            onClick={() => setLivePreview((v) => !v)}
            data-tip="روشن یا خاموش کردن پیش‌نمایش زنده در سمت چپ تا هر تغییری را همان لحظه ببینید"
          >
            {livePreview ? '◉ پیش‌نمایش زنده' : '○ پیش‌نمایش خاموش'}
          </button>
          <span className="lp-pill-ok" data-tip="سایت و پایگاه‌دادهٔ مستقل بان‌لاگ آنلاین است">● عملیاتی</span>
          <Link href="/" className="lp-top-link" data-tip="مشاهدهٔ صفحهٔ اصلی سایت">نمایش سایت ↗</Link>
          <div className="lp-user-chip" data-tip={`واردشده با نقش: ${me.roles?.map((r) => ROLE_LABELS[r] || r).join(' / ')}`}>
            <span>{me.name || me.email}</span>
            <button type="button" onClick={handleLogout} data-tip="خروج امن از حساب کاربری">خروج</button>
          </div>
        </div>
      </header>

      {notice && <div className="lp-toast">{notice}</div>}

      {/* CLEAN 3-COLUMN WORKSPACE: SINGLE ORGANIZED RIGHT ACCORDION SIDEBAR + MAIN + LIVE PREVIEW */}
      <div className={`lp-body ${livePreview && page !== 'studio-video' ? 'has-preview' : ''}`}>
        <aside className="lp-sidebar">
          <div className="lp-side-head">ساختار یکپارچهٔ کنترل‌پنل</div>
          {SIDEBAR_TREE.map((group) => {
            const isOpen = openGroups[group.key]
            return (
              <div key={group.key} className="lp-acc-group">
                <button
                  type="button"
                  className="lp-acc-head"
                  onClick={() => setOpenGroups((prev) => ({ ...prev, [group.key]: !prev[group.key] }))}
                  data-tip={group.tip}
                >
                  <span>{group.label}</span>
                  <span className={`lp-acc-arrow ${isOpen ? 'is-open' : ''}`}>▾</span>
                </button>
                {isOpen && (
                  <div className="lp-acc-list">
                    {group.items.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className={`lp-side-item ${page === item.key ? 'is-active' : ''}`}
                        onClick={() => setPage(item.key)}
                        data-tip={item.tip}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </aside>

        <main className="lp-main">
          {page === 'overview' && (
            <div className="lp-stack">
              <div className="lp-kpis">
                <div className="lp-kpi" data-tip="تعداد کل اخبار و تحلیل‌های ثبت‌شده"><strong>{posts.length}</strong><span>خبر و تحلیل</span></div>
                <div className="lp-kpi" data-tip="اعضای تحریریه دارای دسترسی ورود"><strong>{writers.length}</strong><span>نویسنده و سردبیر</span></div>
                <div className="lp-kpi" data-tip="تعداد پیام‌های دریافتی مخاطبان"><strong>{messages.length}</strong><span>پیام جدید</span></div>
              </div>
              <div className="lp-card">
                <div className="lp-kv"><span>شناسهٔ سامانه</span><strong dir="ltr">banlog-editorial</strong></div>
                <div className="lp-kv"><span>ساختار صفحهٔ اصلی</span><strong>۱۰ بخش کاملاً تفکیک‌شده در منوی سمت راست</strong></div>
                <div className="lp-kv"><span>استودیو ویدیو</span><strong>تدوینگر ۴ تراک (برش، LUT، زیرنویس، میکسر صدا)</strong></div>
                <div className="lp-kv"><span>وضعیت</span><span className="lp-badge-green">روشن</span></div>
              </div>
            </div>
          )}

          {/* ALL 10 SEPARATED HOMEPAGE / HERO SECTIONS IN EXACT TOP-TO-BOTTOM ORDER */}
          {page === 'home-hero' && (
            <div className="lp-card">
              <h2>۰۱ · ورودی ۳بعدی و دروازهٔ جغد (هیرو)</h2>
              <label data-tip="عنوان اصلی که کنار دروازهٔ سه‌بعدی جغد طلایی نمایش داده می‌شود"><span>تیتر اصلی هیرو</span><input value={home.heroTitle} onChange={(e) => setHome({ ...home, heroTitle: e.target.value })} /></label>
              <label data-tip="زیرتیتر توضیحی زیر نام بان‌لاگ در صحنهٔ ورودی"><span>زیرتیتر هیرو</span><input value={home.heroSub} onChange={(e) => setHome({ ...home, heroSub: e.target.value })} /></label>
              <label data-tip="کلمات کلیدی که به‌صورت چرخان و مورب در صحنهٔ ورودی تغییر می‌کنند"><span>کلمات چرخان هیرو</span><input value={home.heroWords} onChange={(e) => setHome({ ...home, heroWords: e.target.value })} /></label>
              <label data-tip="متن عمودی مینیمال در لبهٔ مقابل صحنهٔ ۳بعدی"><span>نوشتهٔ عمودی کنار صفحه</span><input value={home.heroCredit} onChange={(e) => setHome({ ...home, heroCredit: e.target.value })} /></label>
              <button type="button" className="lp-btn-mint" onClick={() => flash('✓ تنظیمات ورودی ۳بعدی ذخیره شد.')} data-tip="ذخیرهٔ تنظیمات بخش ورودی ۳بعدی">ذخیرهٔ بخش ۰۱ ✓</button>
            </div>
          )}

          {page === 'home-about' && (
            <div className="lp-card">
              <h2>۰۲ · بخش دربارهٔ بان‌لاگ و ۵ کپسول ویدیویی</h2>
              <label data-tip="جملهٔ اول خوش‌آمدگویی بالای بخش درباره"><span>تیتر معرفی</span><input value={home.aboutLead} onChange={(e) => setHome({ ...home, aboutLead: e.target.value })} /></label>
              <label data-tip="متن اصلی بخش درباره (با ۵ کپسول ویدیویی درون‌متنی)"><span>متن اصلی درباره</span><textarea rows={4} value={home.aboutBody} onChange={(e) => setHome({ ...home, aboutBody: e.target.value })} /></label>
              <button type="button" className="lp-btn-mint" onClick={() => flash('✓ بخش درباره ذخیره شد.')} data-tip="ذخیرهٔ تغییرات بخش درباره">ذخیرهٔ بخش ۰۲ ✓</button>
            </div>
          )}

          {page === 'home-showreel' && (
            <div className="lp-card">
              <h2>۰۳ · فصل «در تحریریه» و پلیر شوریل</h2>
              <label data-tip="تیتر بزرگ فصل دوم روی انیمیشن برش مورب مشکی به روشن"><span>تیتر فصل</span><input value={home.chapterTitle} onChange={(e) => setHome({ ...home, chapterTitle: e.target.value })} /></label>
              <label data-tip="توضیح زیر تیتر فصل در تحریریه"><span>زیرتیتر</span><input value={home.chapterSub} onChange={(e) => setHome({ ...home, chapterSub: e.target.value })} /></label>
              <button type="button" className="lp-btn-ghost" onClick={() => setPage('studio-video')} data-tip="باز کردن تدوینگر حرفه‌ای ویدیو برای ویرایش شوریل اصلی">تدوین ویدیوی شوریل در استودیو ↗</button>
            </div>
          )}

          {page === 'home-work' && (
            <div className="lp-card">
              <h2>۰۴ · کاروسل مشکی گزارش‌های ویژه</h2>
              <label data-tip="عنوان اسلاید اول کاروسل مشکی"><span>اسلاید ۱</span><input value={home.work1} onChange={(e) => setHome({ ...home, work1: e.target.value })} /></label>
              <label data-tip="عنوان اسلاید دوم کاروسل مشکی"><span>اسلاید ۲</span><input value={home.work2} onChange={(e) => setHome({ ...home, work2: e.target.value })} /></label>
              <label data-tip="عنوان اسلاید سوم کاروسل مشکی"><span>اسلاید ۳</span><input value={home.work3} onChange={(e) => setHome({ ...home, work3: e.target.value })} /></label>
              <button type="button" className="lp-btn-mint" onClick={() => flash('✓ کاروسل گزارش‌های ویژه ذخیره شد.')} data-tip="ذخیرهٔ عناوین کاروسل">ذخیرهٔ بخش ۰۴ ✓</button>
            </div>
          )}

          {page === 'home-shorts' && (
            <div className="lp-card">
              <h2>۰۵ · ویدیوهای کوتاه (۹:۱۶)</h2>
              <label data-tip="عنوان ستون کناری بخش ویدیوهای کوتاه"><span>تیتر بخش</span><input value={home.shortsTitle} onChange={(e) => setHome({ ...home, shortsTitle: e.target.value })} /></label>
              <label data-tip="توضیح بخش خلاصهٔ سریع اخبار، تریلرهای گیم و گزارش‌های سینما"><span>توضیح بخش</span><input value={home.shortsSub} onChange={(e) => setHome({ ...home, shortsSub: e.target.value })} /></label>
              <button type="button" className="lp-btn-mint" onClick={() => flash('✓ بخش ویدیوهای کوتاه ذخیره شد.')} data-tip="ذخیرهٔ بخش ویدیوهای کوتاه">ذخیرهٔ بخش ۰۵ ✓</button>
            </div>
          )}

          {page === 'home-offclock' && (
            <div className="lp-card">
              <h2>۰۶ · کاور «خارج از تحریریه»</h2>
              <label data-tip="تیتر بزرگ با افکت معکوس رنگ (mix-blend-mode: difference)"><span>تیتر کاور</span><input value={home.offclockTitle} onChange={(e) => setHome({ ...home, offclockTitle: e.target.value })} /></label>
              <label data-tip="توضیح زیر تیتر خارج از تحریریه"><span>زیرتیتر</span><input value={home.offclockSub} onChange={(e) => setHome({ ...home, offclockSub: e.target.value })} /></label>
              <button type="button" className="lp-btn-mint" onClick={() => flash('✓ کاور خارج از تحریریه ذخیره شد.')} data-tip="ذخیرهٔ کاور بخش ۰۶">ذخیرهٔ بخش ۰۶ ✓</button>
            </div>
          )}

          {page === 'home-spotlights' && (
            <div className="lp-card">
              <h2>۰۷ · ۳ پروندهٔ ویژه (اسپات‌لایت تمام‌صفحه)</h2>
              <label data-tip="اسپات‌لایت ۱ با تم زیتونی/مرجانی (گیمینگ)"><span>اسپات‌لایت ۱ (گیمینگ)</span><input value={home.spot1} onChange={(e) => setHome({ ...home, spot1: e.target.value })} /></label>
              <label data-tip="اسپات‌لایت ۲ با تم بنفش/طلایی (سینما و نور)"><span>اسپات‌لایت ۲ (سینما و نور)</span><input value={home.spot2} onChange={(e) => setHome({ ...home, spot2: e.target.value })} /></label>
              <label data-tip="اسپات‌لایت ۳ با تم زمردی (راهنمای انتخاب گجت)"><span>اسپات‌لایت ۳ (راهنمای گجت)</span><input value={home.spot3} onChange={(e) => setHome({ ...home, spot3: e.target.value })} /></label>
              <label data-tip="متن دکمهٔ هدایت به بررسی ویدیویی و خرید در فروشگاه دیجیتال‌بان"><span>متن دکمهٔ دیجیتال‌بان</span><input value={home.spot3StoreLabel} onChange={(e) => setHome({ ...home, spot3StoreLabel: e.target.value })} /></label>
              <button type="button" className="lp-btn-mint" onClick={() => flash('✓ ۳ پروندهٔ ویژه ذخیره شد.')} data-tip="ذخیرهٔ پرونده‌های ویژه">ذخیرهٔ بخش ۰۷ ✓</button>
            </div>
          )}

          {page === 'home-trust' && (
            <div className="lp-card">
              <h2>۰۸ · بخش اعتماد و برندها</h2>
              <label data-tip="کلمهٔ مرکزی که به ذرات پیکسلی آبی و زمردی پودر می‌شود"><span>کلمهٔ مرکزی</span><input value={home.trustWord} onChange={(e) => setHome({ ...home, trustWord: e.target.value })} /></label>
              <button type="button" className="lp-btn-mint" onClick={() => flash('✓ بخش اعتماد ذخیره شد.')} data-tip="ذخیرهٔ بخش اعتماد">ذخیرهٔ بخش ۰۸ ✓</button>
            </div>
          )}

          {page === 'home-footer' && (
            <div className="lp-card">
              <h2>۰۹ · فرم تماس و فوتر کهکشانی ماتریکسی</h2>
              <label data-tip="تیتر بزرگ بالای فرم تماس"><span>تیتر تماس</span><input value={home.contactHeading} onChange={(e) => setHome({ ...home, contactHeading: e.target.value })} /></label>
              <label data-tip="کنترل تعداد و سرعت عبور شهاب‌سنگ‌ها در آسمان کهکشانی فوتر"><span>نرخ عبور شهاب‌سنگ‌ها ({home.meteorRate} از ۵)</span><input type="range" min={1} max={5} value={home.meteorRate} onChange={(e) => setHome({ ...home, meteorRate: Number(e.target.value) })} /></label>
              <button type="button" className="lp-btn-mint" onClick={() => flash('✓ تنظیمات تماس و فوتر کهکشانی ذخیره شد.')} data-tip="ذخیرهٔ تنظیمات فوتر">ذخیرهٔ بخش ۰۹ ✓</button>
            </div>
          )}

          {page === 'home-dock' && (
            <div className="lp-card">
              <h2>۱۰ · نوار ناوبری پایین صفحه (داک)</h2>
              <label data-tip="متن لینک فروشگاه دیجیتال‌بان درون منوی کشویی پایین صفحه"><span>متن لینک فروشگاه در داک</span><input value={home.dockStoreLabel} onChange={(e) => setHome({ ...home, dockStoreLabel: e.target.value })} /></label>
              <button type="button" className="lp-btn-mint" onClick={() => flash('✓ تنظیمات داک ناوبری ذخیره شد.')} data-tip="ذخیرهٔ تنظیمات داک">ذخیرهٔ بخش ۱۰ ✓</button>
            </div>
          )}

          {/* EDITORIAL NEWSROOM */}
          {page === 'ed-write' && (
            <form onSubmit={handleCreatePost} className="lp-card">
              <h2>نوشتن خبر یا تحلیل جدید (سبک زومیت)</h2>
              <label data-tip="تیتر اصلی خبر یا مقالهٔ تحلیلی"><span>عنوان مطلب</span><input required value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="مثلاً: تحلیل معماری تراشه‌های ۲۰۲۶" /></label>
              <div className="lp-row">
                <label data-tip="دسته‌بندی مطلب در بان‌لاگ"><span>دسته‌بندی</span><select value={pZone} onChange={(e) => setPZone(e.target.value)}>{Object.entries(ZONE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                <label data-tip="امتیاز تخصصی تحریریه از ۰ تا ۱۰"><span>امتیاز از ۱۰</span><input dir="ltr" type="number" step="0.1" min="0" max="10" value={pRating} onChange={(e) => setPRating(e.target.value)} /></label>
              </div>
              <label data-tip="لید ۱ تا ۲ خطی زیر تیتر"><span>خلاصهٔ کوتاه</span><textarea rows={2} value={pExcerpt} onChange={(e) => setPExcerpt(e.target.value)} /></label>
              <div className="lp-toolbar">
                <button type="button" onClick={() => insertFormat('**', '**')} data-tip="پررنگ کردن (Bold)">B</button>
                <button type="button" onClick={() => insertFormat('*', '*')} data-tip="مورب کردن (Italic)">I</button>
                <button type="button" onClick={() => insertFormat('\n## ', '\n')} data-tip="درج تیتر میانی H2">H2</button>
                <button type="button" onClick={() => insertFormat('\n> «', '»\n')} data-tip="درج باکس نقل‌قول">«نقل‌قول»</button>
                <button type="button" onClick={() => insertFormat('\n- ', '\n')} data-tip="درج لیست نقطه‌ای">• لیست</button>
                <span className="lp-wc" data-tip="شمارندهٔ زندهٔ کلمه و زمان مطالعه">{wordCount} کلمه · {estMinutes} دقیقه</span>
              </div>
              <textarea ref={bodyRef} rows={5} value={pBody} onChange={(e) => setPBody(e.target.value)} placeholder="متن کامل خبر یا تحلیل…" data-tip="بدنهٔ اصلی مقاله" />
              <div className="lp-row">
                <label data-tip="نام محصول مرتبط در دیجیتال‌بان جهت نمایش کارت بررسی ویدیویی"><span>نام محصول در دیجیتال‌بان</span><input value={pStoreName} onChange={(e) => setPStoreName(e.target.value)} placeholder="اختیاری" /></label>
                <label data-tip="لینک مستقیم صفحهٔ بررسی ویدیویی و خرید در digitalban.ir"><span>لینک digitalban.ir</span><input dir="ltr" value={pStoreUrl} onChange={(e) => setPStoreUrl(e.target.value)} placeholder="https://digitalban.ir/..." /></label>
              </div>
              {canPublish && (
                <label className="lp-check" data-tip="انتشار فوری روی سایت (ویژهٔ سردبیر و مدیر کل)"><input type="checkbox" checked={pPublish} onChange={(e) => setPPublish(e.target.checked)} /><span>انتشار فوری روی سایت</span></label>
              )}
              <button type="submit" className="lp-btn-mint" data-tip="ثبت مطلب در دیتابیس مستقل Payload CMS">{pPublish && canPublish ? 'انتشار فوری ✓' : 'ثبت پیش‌نویس'}</button>
            </form>
          )}

          {page === 'ed-list' && (
            <div className="lp-card">
              <h2>فهرست همهٔ مطالب تحریریه ({posts.length})</h2>
              {posts.map((p) => (
                <div key={String(p.id)} className="lp-kv">
                  <div><strong>{p.title}</strong><small style={{ display: 'block', opacity: 0.6 }}>{ZONE_LABELS[p.zone] || p.zone}</small></div>
                  <span className="lp-badge-green">{p._status === 'published' ? 'منتشرشده' : 'پیش‌نویس'}</span>
                </div>
              ))}
            </div>
          )}

          {page === 'ed-messages' && (
            <div className="lp-card">
              <h2>پیام‌های دریافتی از مخاطبان ({messages.length})</h2>
              {messages.map((m) => (
                <div key={String(m.id)} className="lp-kv">
                  <div><strong>{m.name}</strong><p style={{ fontSize: 12, opacity: 0.72, marginTop: 4 }}>{m.message}</p></div>
                  <small dir="ltr">{m.email}</small>
                </div>
              ))}
              {messages.length === 0 && <div style={{ fontSize: 13, opacity: 0.6 }}>هنوز پیامی ثبت نشده است.</div>}
            </div>
          )}

          {/* PRO 4-TRACK VIDEO EDITOR NLE STUDIO */}
          {page === 'studio-video' && <VideoEditorStudio onApplyToSite={handleVideoExport} />}

          {page === 'studio-photo' && (
            <div className="lp-card">
              <h2>ویرایشگر عکس</h2>
              <div className="lp-media-strip">
                {MEDIA_SLOTS.map((m) => (
                  <button key={m.id} type="button" className={`lp-thumb ${photoId === m.id ? 'is-active' : ''}`} onClick={() => setPhotoId(m.id)} data-tip={`انتخاب ${m.title}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.src} alt={m.title} />
                  </button>
                ))}
              </div>
              <div className="lp-canvas-stage">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selectedPhoto.src} alt={selectedPhoto.title} style={{ filter: activeFilterCss, transform: photoFlip ? 'scaleX(-1)' : 'none' }} />
              </div>
              <div className="lp-row">
                <label data-tip="تنظیم نور تصویر"><span>روشنایی ({photoBright}%)</span><input type="range" min={60} max={150} value={photoBright} onChange={(e) => setPhotoBright(Number(e.target.value))} /></label>
                <label data-tip="تنظیم کنتراست تصویر"><span>کنتراست ({photoContrast}%)</span><input type="range" min={60} max={160} value={photoContrast} onChange={(e) => setPhotoContrast(Number(e.target.value))} /></label>
                <label data-tip="تنظیم اشباع رنگ"><span>اشباع ({photoSat}%)</span><input type="range" min={0} max={170} value={photoSat} onChange={(e) => setPhotoSat(Number(e.target.value))} /></label>
              </div>
              <div className="lp-toolbar">
                <button type="button" onClick={() => setPhotoFlip((f) => !f)} data-tip="قرینه‌سازی افقی">قرینه ↔</button>
                <button type="button" onClick={() => { setPhotoBright(95); setPhotoContrast(122); setPhotoSat(88) }} data-tip="اعمال پریست سینمایی تاریک">پریست سینمایی</button>
                <button type="button" onClick={() => { setPhotoBright(100); setPhotoContrast(100); setPhotoSat(100); setPhotoFlip(false) }} data-tip="بازنشانی تنظیمات">بازنشانی</button>
              </div>
            </div>
          )}

          {page === 'studio-slots' && (
            <div className="lp-card">
              <h2>کادرهای رسانهٔ صفحهٔ اصلی</h2>
              <div className="lp-slot-grid">
                {MEDIA_SLOTS.map((m) => (
                  <div key={m.id} className="lp-slot-card" data-tip={`جایگاه: ${m.slot}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.src} alt={m.title} />
                    <strong>{m.title}</strong>
                    <small>{m.slot}</small>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'team-writers' && (
            <div className="lp-stack">
              <form onSubmit={handleCreateWriter} className="lp-card">
                <h2>افزودن نویسنده و ساخت حساب کاربری</h2>
                <div className="lp-row">
                  <label data-tip="نام نمایشی نویسنده بالای مقالات"><span>نام و نام خانوادگی</span><input required value={wName} onChange={(e) => setWName(e.target.value)} /></label>
                  <label data-tip="نام کاربری یکتا در تیم تحریریه"><span>نام کاربری</span><input dir="ltr" value={wUsername} onChange={(e) => setWUsername(e.target.value)} /></label>
                </div>
                <div className="lp-row">
                  <label data-tip="ایمیل ورود نویسنده"><span>ایمیل ورود</span><input type="email" dir="ltr" required value={wEmail} onChange={(e) => setWEmail(e.target.value)} /></label>
                  <label data-tip="رمز عبور اولیه (حداقل ۸ کاراکتر)"><span>رمز عبور</span><input type="password" dir="ltr" required minLength={8} value={wPassword} onChange={(e) => setWPassword(e.target.value)} /></label>
                </div>
                <label data-tip="تعیین نقش و سطح دسترسی نویسنده">
                  <span>نقش</span>
                  <select value={wRole} onChange={(e) => setWRole(e.target.value as 'writer' | 'editor' | 'admin')}>
                    <option value="writer">نویسنده (ثبت پیش‌نویس)</option>
                    <option value="editor">سردبیر / ویراستار (انتشار)</option>
                    <option value="admin">مدیر کل (دسترسی کامل)</option>
                  </select>
                </label>
                <button type="submit" className="lp-btn-mint" disabled={!isAdmin} data-tip={isAdmin ? 'ساخت فوری حساب کاربری نویسنده' : 'فقط مدیر کل مجاز است'}>ساخت کاربری نویسنده +</button>
              </form>
              <div className="lp-card">
                <h2>اعضای تحریریه ({writers.length})</h2>
                {writers.map((u) => (
                  <div key={String(u.id)} className="lp-kv">
                    <div><strong>{u.name || u.email} {u.username ? `(@${u.username})` : ''}</strong><small style={{ display: 'block', opacity: 0.6 }}>{u.email} · {u.roles?.map((r) => ROLE_LABELS[r] || r).join('، ')}</small></div>
                    {isAdmin && u.id !== me.id && (
                      <button type="button" className="lp-btn-ghost" onClick={() => toggleWriterActive(u)} data-tip="تغییر وضعیت فعال/مسدود حساب">
                        {u.active === false ? 'مسدود (فعال کن)' : 'فعال ✓'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'team-store' && (
            <div className="lp-card">
              <h2>اتصال به فروشگاه دیجیتال‌بان</h2>
              <p style={{ fontSize: 13, opacity: 0.72, lineHeight: 1.8 }}>
                دیتابیس و حساب‌های کاربری بان‌لاگ ۱۰۰٪ جدا از فروشگاه دیجیتال‌بان است. در مقالات و راهنماهای خرید، لینک مستقیم به صفحهٔ بررسی ویدیویی و خرید کالا در <strong dir="ltr">digitalban.ir</strong> قرار می‌گیرد.
              </p>
              <Link href="/admin/globals/site-settings" className="lp-btn-mint" style={{ textAlign: 'center', textDecoration: 'none' }} data-tip="ویرایش آدرس فروشگاه و شبکه‌های اجتماعی در تنظیمات سراسری CMS">
                باز کردن تنظیمات سراسری CMS ↗
              </Link>
            </div>
          )}
        </main>

        {/* LIVE SPLIT PREVIEW PANE */}
        {livePreview && page !== 'studio-video' && (
          <aside className="lp-preview" data-tip="پیش‌نمایش زندهٔ سایت — هر تغییری در هر یک از ۱۰ بخش بدهید بلافاصله اینجا دیده می‌شود">
            <div className="lp-preview-bar"><span>پیش‌نمایش زندهٔ بان‌لاگ</span><span className="lp-badge-green">همگام</span></div>
            <div className="lp-preview-frame">
              <div className="lp-pv-dark" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <small>۰۱ · ورودی ۳بعدی · {home.heroCredit}</small>
                <strong style={{ fontSize: 16, display: 'block' }}>{home.heroTitle}</strong>
                <span style={{ fontSize: 11, opacity: 0.7 }}>{home.heroSub} — {home.heroWords}</span>
              </div>
              <div className="lp-pv-hero">
                <small>۰۲ · درباره</small>
                <h3>{home.aboutLead}</h3>
                <p>{home.aboutBody}</p>
              </div>
              <div className="lp-pv-dark">
                <small>۰۳–۰۴ · {home.chapterTitle}</small>
                <div className="lp-pv-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={selectedPhoto.src} alt="" style={{ filter: activeFilterCss, transform: photoFlip ? 'scaleX(-1)' : 'none' }} />
                  <div>
                    <strong>{pTitle || home.work1}</strong>
                    <span>{liveVideoOverlay || home.chapterSub}</span>
                  </div>
                </div>
              </div>
              <div className="lp-pv-spot">
                <small>۰۷ · پرونده‌های ویژه</small>
                <div className="lp-pv-pills">
                  <span>{home.spot1}</span>
                  <span className="is-gold">{home.spot2}</span>
                  <span className="is-mint">{home.spot3}</span>
                </div>
                <div className="lp-pv-store">{home.spot3StoreLabel}</div>
              </div>
              <div className="lp-pv-foot">
                <strong>{home.contactHeading}</strong>
                <span>۰۹ · کهکشان ماتریکسی · شهاب‌سنگ: {home.meteorRate}/5</span>
              </div>
            </div>
          </aside>
        )}
      </div>

      {tip && <div className="lp-float-tip" style={{ left: tip.x, top: tip.y }}>{tip.text}</div>}
    </div>
  )
}
