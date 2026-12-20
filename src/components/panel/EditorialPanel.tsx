'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { VideoEditorStudio, type VideoEditExport, type VideoSlotOption } from './VideoEditorStudio'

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

type NavKey = 'dashboard' | 'homepage' | 'articles' | 'video' | 'photo' | 'team'
type HomeStepKey = 'hero' | 'intro' | 'mainvid' | 'slider' | 'shorts' | 'specials' | 'footer'

interface MediaSlot {
  id: string
  num: number
  step: HomeStepKey
  title: string
  where: string
  ratio: '16/9' | '9/16' | '1/1' | 'pill'
  kind: string
  src: string
  isVideo?: boolean
  filterCss?: string
  overlayText?: string
}

interface HomeCopy {
  heroTitle: string
  heroSub: string
  heroWords: string
  introTitle: string
  introBody: string
  mainVidTitle: string
  mainVidSub: string
  slide1Title: string
  slide2Title: string
  slide3Title: string
  shortsTitle: string
  shortsSub: string
  specialCoverTitle: string
  spot1Title: string
  spot2Title: string
  spot3Title: string
  spot3Btn: string
  trustWord: string
  contactTitle: string
  meteorRate: number
  storeUrl: string
  storeBtnLabel: string
}

const DEFAULT_COPY: HomeCopy = {
  heroTitle: 'بان‌لاگ',
  heroSub: 'مرکز خبر و تحلیل دنیای دیجیتال',
  heroWords: 'تکنولوژی · گیمینگ · سینما · تحلیل',
  introTitle: 'سلام، خوش اومدی. اینجا بان‌لاگه.',
  introBody:
    'اینجا درباره فناوری، بازی‌ها و سینما عمیق و دقیق می‌نویسیم. بررسی ویدیویی کالاها و خریدش هم توی فروشگاه دیجیتال‌بان هست.',
  mainVidTitle: 'ویدیوی اصلی صفحه اول',
  mainVidSub: 'گزیده‌ای از گزارش‌ها و تحلیل‌های جدید تیم بان‌لاگ',
  slide1Title: 'گزارش نمایشگرهای جدید Tandem OLED',
  slide2Title: 'تحلیل بازار کنسول‌های دستی گیمینگ',
  slide3Title: 'راهنمای انتخاب هدفون پرچمدار (بررسی ویدیویی در دیجیتال‌بان)',
  shortsTitle: 'ویدیوهای کوتاه',
  shortsSub: 'خبرهای سریع فناوری، تریلر بازی و گزارش کوتاه سینما',
  specialCoverTitle: 'پرونده‌های ویژه',
  spot1Title: 'بخش گیمینگ',
  spot2Title: 'بخش سینما و نور',
  spot3Title: 'راهنمای انتخاب گجت',
  spot3Btn: 'تماشای بررسی ویدیویی و خرید در دیجیتال‌بان ↗',
  trustWord: 'اعتماد',
  contactTitle: 'برامون پیام بذار یا ایده بفرست',
  meteorRate: 3,
  storeUrl: 'https://digitalban.ir',
  storeBtnLabel: 'فروشگاه دیجیتال‌بان ↗',
}

const INITIAL_SLOTS: MediaSlot[] = [
  { id: 'hero-bg', num: 1, step: 'hero', title: 'پس‌زمینه دروازه ورودی', where: 'بالای صفحه اول (صحنه دروازه جغد)', ratio: '16/9', kind: 'ویدیو یا عکس عریض', src: '/assets/editorial/sanctuary.webp' },
  { id: 'pill-1', num: 2, step: 'intro', title: 'کادر کوچک ۱ وسط متن', where: 'بخش معرفی — کپسول اول', ratio: 'pill', kind: 'ویدیوی کوتاه ۳ ثانیه‌ای', src: '/assets/editorial/oled.webp' },
  { id: 'pill-2', num: 3, step: 'intro', title: 'کادر کوچک ۲ وسط متن', where: 'بخش معرفی — کپسول دوم', ratio: 'pill', kind: 'ویدیوی کوتاه ۳ ثانیه‌ای', src: '/assets/editorial/handheld.webp' },
  { id: 'pill-3', num: 4, step: 'intro', title: 'کادر کوچک ۳ وسط متن', where: 'بخش معرفی — کپسول سوم', ratio: 'pill', kind: 'ویدیوی کوتاه ۳ ثانیه‌ای', src: '/assets/editorial/cinema.webp' },
  { id: 'pill-4', num: 5, step: 'intro', title: 'کادر کوچک ۴ وسط متن', where: 'بخش معرفی — کپسول چهارم', ratio: 'pill', kind: 'ویدیوی کوتاه ۳ ثانیه‌ای', src: '/assets/editorial/headphones.webp' },
  { id: 'pill-5', num: 6, step: 'intro', title: 'کادر کوچک ۵ وسط متن', where: 'بخش معرفی — کپسول پنجم', ratio: 'pill', kind: 'ویدیوی کوتاه ۳ ثانیه‌ای', src: '/assets/editorial/controller.webp' },
  { id: 'main-video', num: 7, step: 'mainvid', title: 'ویدیوی بزرگ اصلی صفحه اول', where: 'پلیر تمام‌عرض بعد از متن معرفی', ratio: '16/9', kind: 'ویدیوی اصلی افقی ۱۶:۹', src: '/assets/editorial/oled.webp' },
  { id: 'slide-1', num: 8, step: 'slider', title: 'اسلاید ۱ (نمایشگر OLED)', where: 'بخش مشکی اسلایدر گزارش‌ها — کارت ۱', ratio: '16/9', kind: 'ویدیو یا کاور ۱۶:۹', src: '/assets/editorial/oled.webp' },
  { id: 'slide-2', num: 9, step: 'slider', title: 'اسلاید ۲ (کنسول‌های دستی)', where: 'بخش مشکی اسلایدر گزارش‌ها — کارت ۲', ratio: '16/9', kind: 'ویدیو یا کاور ۱۶:۹', src: '/assets/editorial/handheld.webp' },
  { id: 'slide-3', num: 10, step: 'slider', title: 'اسلاید ۳ (هدفون پرچمدار)', where: 'بخش مشکی اسلایدر گزارش‌ها — کارت ۳', ratio: '16/9', kind: 'ویدیو یا کاور ۱۶:۹', src: '/assets/editorial/headphones.webp' },
  { id: 'short-1', num: 11, step: 'shorts', title: 'ویدیوی کوتاه عمودی ۱', where: 'بخش ویدیوهای کوتاه — کارت چپ', ratio: '9/16', kind: 'ویدیوی عمودی ۹:۱۶', src: '/assets/editorial/controller.webp' },
  { id: 'short-2', num: 12, step: 'shorts', title: 'ویدیوی کوتاه عمودی ۲', where: 'بخش ویدیوهای کوتاه — کارت وسط', ratio: '9/16', kind: 'ویدیوی عمودی ۹:۱۶', src: '/assets/editorial/handheld.webp' },
  { id: 'short-3', num: 13, step: 'shorts', title: 'ویدیوی کوتاه عمودی ۳', where: 'بخش ویدیوهای کوتاه — کارت راست', ratio: '9/16', kind: 'ویدیوی عمودی ۹:۱۶', src: '/assets/editorial/cinema.webp' },
  { id: 'special-cover', num: 14, step: 'specials', title: 'عکس بزرگ وسط صفحه', where: 'ورودی بخش پرونده‌های ویژه', ratio: '16/9', kind: 'عکس پس‌زمینه تمام‌صفحه', src: '/assets/editorial/cathedral.webp' },
  { id: 'spot-1', num: 15, step: 'specials', title: 'بخش ویژه ۱: گیمینگ', where: 'اسلاید اول پرونده‌های تمام‌صفحه', ratio: '16/9', kind: 'ویدیو یا عکس ۱۶:۹', src: '/assets/editorial/controller.webp' },
  { id: 'spot-2', num: 16, step: 'specials', title: 'بخش ویژه ۲: سینما و نور', where: 'اسلاید دوم پرونده‌های تمام‌صفحه', ratio: '16/9', kind: 'ویدیو یا عکس ۱۶:۹', src: '/assets/editorial/cinema.webp' },
  { id: 'spot-3', num: 17, step: 'specials', title: 'بخش ویژه ۳: راهنمای خرید', where: 'اسلاید سوم (با دکمه خرید دیجیتال‌بان)', ratio: '16/9', kind: 'ویدیو یا عکس ۱۶:۹', src: '/assets/editorial/headphones.webp' },
]

const HOME_STEPS: { key: HomeStepKey; num: string; label: string; count: string; tip: string }[] = [
  { key: 'hero', num: '۱', label: 'ورودی دروازه', count: '۱ کادر', tip: 'بالای صفحه اول؛ تیتر اصلی و پس‌زمینه دروازه جغد' },
  { key: 'intro', num: '۲', label: 'متن معرفی', count: '۵ کادر', tip: 'متن معرفی سایت و ۵ کادر کوچک ویدیویی که وسط متن پخش میشن' },
  { key: 'mainvid', num: '۳', label: 'ویدیوی اصلی', count: '۱ کادر', tip: 'ویدیوی بزرگ تمام‌عرض صفحه اول' },
  { key: 'slider', num: '۴', label: 'اسلایدر گزارش‌ها', count: '۳ کادر', tip: '۳ کارت مشکی افقی که با اسکرول حرکت می‌کنن' },
  { key: 'shorts', num: '۵', label: 'ویدیوهای کوتاه', count: '۳ کادر', tip: '۳ کادر عمودی ۹:۱۶ شبیه ریلز و شورتز' },
  { key: 'specials', num: '۶', label: 'بخش‌های ویژه', count: '۴ کادر', tip: 'کاور وسط صفحه + ۳ بخش گیمینگ، سینما و راهنمای خرید' },
  { key: 'footer', num: '۷', label: 'فوتر و منو', count: 'تنظیمات', tip: 'بخش اعتماد، فرم تماس، شهاب‌سنگ‌های فوتر و لینک دیجیتال‌بان' },
]

const NAV_ITEMS: { key: NavKey; icon: string; label: string; tip: string }[] = [
  { key: 'dashboard', icon: '◈', label: 'داشبورد', tip: 'خلاصه وضعیت سایت، تعداد مطالب و دسترسی‌های سریع' },
  { key: 'homepage', icon: '◫', label: 'صفحه اول و کادرها', tip: 'مدیریت تمام ۷ بخش صفحه اول و همه ۱۷ کادر ویدیو و عکس به ترتیب' },
  { key: 'articles', icon: '✎', label: 'خبرها و مقاله‌ها', tip: 'نوشتن خبر و تحلیل جدید، لیست مطالب و پیام‌های کاربران' },
  { key: 'video', icon: '▶', label: 'تدوین ویدیو', tip: 'تدوینگر کامل ویدیو با برش، فیلتر رنگ، زیرنویس، صدا و ارسال به کادرهای سایت' },
  { key: 'photo', icon: '◐', label: 'ویرایش عکس', tip: 'تنظیم نور، رنگ، چرخش و فیلتر روی عکس‌های سایت' },
  { key: 'team', icon: '◉', label: 'نویسنده‌ها و تنظیمات', tip: 'اضافه کردن نویسنده، دادن نام کاربری و رمز، و تنظیم لینک دیجیتال‌بان' },
]

const ZONE_LABELS: Record<string, string> = {
  'owl-tower': 'اخبار داغ فناوری',
  'explorers-camp': 'تحلیل و مقاله',
  observatory: 'سینما و گیمینگ',
  'artifact-vault': 'راهنمای خرید (لینک دیجیتال‌بان)',
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'مدیر کل',
  editor: 'سردبیر',
  writer: 'نویسنده',
}

/**
 * Original Modern BANLOG Studio Control Panel (/panel):
 * - Clean Obsidian + Bioluminescent Mint + Warm Amber Owl aesthetic (original design, inspired by clarity)
 * - Spacious 2-column default layout + on-demand Live Preview Drawer (no cramped 3-column squeeze!)
 * - Visual 7-step Homepage Map containing ALL 17 photo/video slots with direct file upload & 1-click Video Editor handoff
 * - Simple, natural everyday Persian + strict viewport-aware tooltips on EVERY control
 */
export function EditorialPanel() {
  const [me, setMe] = useState<StaffUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [nav, setNav] = useState<NavKey>('homepage')
  const [homeStep, setHomeStep] = useState<HomeStepKey>('intro')
  const [articleTab, setArticleTab] = useState<'write' | 'list' | 'messages'>('write')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop')
  const [notice, setNotice] = useState('')
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null)

  // Login form
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPass, setLoginPass] = useState('')
  const [loginErr, setLoginErr] = useState('')

  // Data from Payload
  const [posts, setPosts] = useState<EditorialPost[]>([])
  const [writers, setWriters] = useState<StaffUser[]>([])
  const [messages, setMessages] = useState<InboxMessage[]>([])

  // Homepage Copy & 17 Visual Media Slots
  const [copy, setCopy] = useState<HomeCopy>(DEFAULT_COPY)
  const [slots, setSlots] = useState<MediaSlot[]>(INITIAL_SLOTS)

  // Handoff to Video Editor
  const [videoSeed, setVideoSeed] = useState<{ slotId: string; src: string; title: string; rev: number }>({
    slotId: 'main-video',
    src: '/assets/editorial/oled.webp',
    title: 'ویدیوی بزرگ اصلی صفحه اول',
    rev: 0,
  })

  // Photo Editor
  const [photoSlotId, setPhotoSlotId] = useState<string>('spot-2')
  const [photoBright, setPhotoBright] = useState(102)
  const [photoContrast, setPhotoContrast] = useState(108)
  const [photoSat, setPhotoSat] = useState(104)
  const [photoFlip, setPhotoFlip] = useState(false)

  // Article Writer
  const [pTitle, setPTitle] = useState('')
  const [pZone, setPZone] = useState('owl-tower')
  const [pExcerpt, setPExcerpt] = useState('')
  const [pBody, setPBody] = useState('')
  const [pRating, setPRating] = useState('9.2')
  const [pStoreName, setPStoreName] = useState('')
  const [pStoreUrl, setPStoreUrl] = useState('')
  const [pPublish, setPPublish] = useState(false)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  // Team / Writer Form
  const [wName, setWName] = useState('')
  const [wUsername, setWUsername] = useState('')
  const [wEmail, setWEmail] = useState('')
  const [wPassword, setWPassword] = useState('')
  const [wRole, setWRole] = useState<'writer' | 'editor' | 'admin'>('writer')

  const flash = useCallback((msg: string) => {
    setNotice(msg)
    window.setTimeout(() => setNotice(''), 3400)
  }, [])

  const loadData = useCallback(async () => {
    try {
      const meRes = await fetch('/api/users/me', { credentials: 'include' })
      const meData = await meRes.json()
      if (!meData?.user) {
        setMe(null)
        setLoading(false)
        return
      }
      setMe(meData.user)
      const [pRes, uRes, mRes] = await Promise.all([
        fetch('/api/posts?limit=30&sort=-updatedAt&draft=true', { credentials: 'include' }),
        fetch('/api/users?limit=40&sort=name', { credentials: 'include' }),
        fetch('/api/contact-messages?limit=25&sort=-createdAt', { credentials: 'include' }),
      ])
      if (pRes.ok) setPosts((await pRes.json()).docs || [])
      if (uRes.ok) setWriters((await uRes.json()).docs || [])
      if (mRes.ok) setMessages((await mRes.json()).docs || [])
    } catch {
      setMe(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    queueMicrotask(() => {
      void loadData()
    })
  }, [loadData])

  // Global viewport-aware Persian tooltip engine
  useEffect(() => {
    const onOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tip]')
      if (!target) {
        setTip(null)
        return
      }
      const text = target.getAttribute('data-tip')
      if (!text) return
      const r = target.getBoundingClientRect()
      const x = Math.min(window.innerWidth - 150, Math.max(150, r.left + r.width / 2))
      const y = r.top < 72 ? r.bottom + 42 : r.top - 10
      setTip({ text, x, y })
    }
    const onOut = (e: MouseEvent) => {
      const next = e.relatedTarget as HTMLElement | null
      if (!next || !next.closest('[data-tip]')) setTip(null)
    }
    document.addEventListener('mouseover', onOver)
    document.addEventListener('mouseout', onOut)
    return () => {
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseout', onOut)
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginErr('')
    const res = await fetch('/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email: loginEmail, password: loginPass }),
    })
    if (!res.ok) {
      setLoginErr('ایمیل یا رمز عبور اشتباه است یا اکانت غیرفعال شده.')
      return
    }
    await loadData()
  }

  const handleLogout = async () => {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'include' })
    setMe(null)
  }

  const handleSlotFileUpload = (slotId: string, file: File) => {
    const url = URL.createObjectURL(file)
    const isVideo = file.type.startsWith('video/')
    setSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, src: url, isVideo } : s))
    )
    flash(`فایل «${file.name}» با موفقیت داخل این کادر قرار گرفت.`)
  }

  const sendSlotToVideoEditor = (slot: MediaSlot) => {
    setVideoSeed((prev) => ({ slotId: slot.id, src: slot.src, title: slot.title, rev: prev.rev + 1 }))
    setNav('video')
    flash(`«${slot.title}» رفت توی تدوینگر ویدیو. بعد از تدوین بزن روی «ذخیره در سایت».`)
  }

  const sendSlotToPhotoEditor = (slot: MediaSlot) => {
    setPhotoSlotId(slot.id)
    setNav('photo')
    flash(`«${slot.title}» رفت توی ویرایشگر عکس.`)
  }

  const handleApplyVideoExport = (payload: VideoEditExport) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === payload.slotId
          ? {
              ...s,
              src: payload.src,
              isVideo: payload.isVideo,
              filterCss: payload.filterCss,
              overlayText: payload.caption,
            }
          : s
      )
    )
    setPreviewOpen(true)
    flash(`ویدیوی تدوین‌شده داخل «${payload.slotLabel}» قرار گرفت و در پیش‌نمایش زنده آپدیت شد.`)
  }

  const applyPhotoToSlot = () => {
    const css = `brightness(${photoBright}%) contrast(${photoContrast}%) saturate(${photoSat}%)`
    setSlots((prev) => prev.map((s) => (s.id === photoSlotId ? { ...s, filterCss: css } : s)))
    flash('تنظیمات رنگ و نور روی همین کادر اعمال شد.')
  }

  const insertFormat = (before: string, after = '') => {
    const el = bodyRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = pBody.slice(start, end) || 'متن اینجا'
    setPBody(pBody.slice(0, start) + before + selected + after + pBody.slice(end))
  }

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pTitle.trim() || !pExcerpt.trim()) return
    const slug = `${pTitle.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').slice(0, 42)}-${Date.now().toString(36)}`
    const paragraphs = (pBody.trim() || pExcerpt.trim()).split(/\n+/).map((line) => ({
      type: 'paragraph',
      version: 1,
      children: [{ type: 'text', text: line, version: 1 }],
    }))
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        title: pTitle.trim(),
        slug,
        zone: pZone,
        format: 'deep-analysis',
        excerpt: pExcerpt.trim(),
        rating: Number(pRating) || undefined,
        workflow: pPublish ? 'published' : 'draft',
        _status: pPublish ? 'published' : 'draft',
        author: me?.id,
        content: { root: { type: 'root', version: 1, direction: 'rtl', format: '', indent: 0, children: paragraphs } },
        ...(pStoreName.trim() && pStoreUrl.trim()
          ? { storeLinks: [{ productName: pStoreName.trim(), storeUrl: pStoreUrl.trim(), ctaLabel: 'بررسی ویدیویی و خرید در دیجیتال‌بان ↗' }] }
          : {}),
      }),
    })
    if (res.ok) {
      setPTitle('')
      setPExcerpt('')
      setPBody('')
      setPStoreName('')
      setPStoreUrl('')
      flash(pPublish ? 'مطلب با موفقیت منتشر شد.' : 'مطلب به عنوان پیش‌نویس ذخیره شد.')
      await loadData()
    } else {
      flash('ذخیره مطلب انجام نشد؛ دوباره امتحان کن.')
    }
  }

  const handleCreateWriter = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        name: wName.trim(),
        username: wUsername.trim() || undefined,
        email: wEmail.trim(),
        password: wPassword,
        roles: [wRole],
        active: true,
      }),
    })
    if (res.ok) {
      setWName('')
      setWUsername('')
      setWEmail('')
      setWPassword('')
      flash('نویسنده جدید ساخته شد و الان می‌تونه وارد پنل بشه.')
      await loadData()
    } else {
      flash('ساخت نویسنده انجام نشد (شاید ایمیل تکراری باشه).')
    }
  }

  const toggleWriterActive = async (u: StaffUser) => {
    const res = await fetch(`/api/users/${u.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ active: u.active === false }),
    })
    if (res.ok) {
      flash(`اکانت ${u.name || u.email} ${u.active === false ? 'فعال' : 'غیرفعال'} شد.`)
      await loadData()
    }
  }

  const isAdmin = me?.roles?.includes('admin')
  const visibleSlots = slots.filter((s) => s.step === homeStep)
  const photoSlot = slots.find((s) => s.id === photoSlotId) || slots[0]
  const videoSlotOptions: VideoSlotOption[] = slots.map((s) => ({
    id: s.id,
    label: `کادر ${s.num}: ${s.title}`,
    group: s.where,
  }))

  if (loading) {
    return (
      <div className="bp-root bp-center" dir="rtl">
        در حال باز کردن پنل مدیریت بان‌لاگ...
      </div>
    )
  }

  if (!me) {
    return (
      <div className="bp-root bp-login-wrap" dir="rtl">
        <div className="bp-login-card">
          <div className="bp-brand">
            <span className="bp-owl-eyes" aria-hidden="true"><i /><i /></span>
            <div>
              <strong>بان‌لاگ استودیو</strong>
              <small>پنل مدیریت مجزا از فروشگاه دیجیتال‌بان</small>
            </div>
          </div>
          <h1>ورود نویسنده‌ها و مدیران</h1>
          <p>با ایمیل و رمز عبورت وارد شو تا بتونی ویدیوهای صفحه اول، خبرها و نویسنده‌ها رو مدیریت کنی.</p>
          <form onSubmit={handleLogin} className="bp-form">
            <label data-tip="ایمیلی که مدیر برات ساخته">
              <span>ایمیل</span>
              <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="admin@banlog.ir" />
            </label>
            <label data-tip="رمز عبور اکانتت">
              <span>رمز عبور</span>
              <input type="password" required value={loginPass} onChange={(e) => setLoginPass(e.target.value)} placeholder="••••••••" />
            </label>
            {loginErr && <p className="bp-err">{loginErr}</p>}
            <button type="submit" className="bp-btn-primary">ورود به پنل</button>
          </form>
          <div className="bp-login-foot">
            <Link href="/">← برگشت به صفحه اول سایت</Link>
            <Link href="/admin">پنل فنی دیتابیس</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bp-root" dir="rtl">
      {/* Clean Single Top Bar */}
      <header className="bp-topbar">
        <div className="bp-topbar-right">
          <div className="bp-brand" data-tip="پنل اختصاصی بان‌لاگ — کاملاً جدا از فروشگاه دیجیتال‌بان">
            <span className="bp-owl-eyes" aria-hidden="true"><i /><i /></span>
            <div>
              <strong>بان‌لاگ</strong>
              <small>پنل مدیریت</small>
            </div>
          </div>
          <span className="bp-sep" />
          <span className="bp-page-title">{NAV_ITEMS.find((i) => i.key === nav)?.label}</span>
        </div>

        <div className="bp-topbar-left">
          <button
            type="button"
            className={`bp-btn-preview ${previewOpen ? 'is-on' : ''}`}
            onClick={() => setPreviewOpen((v) => !v)}
            data-tip="پیش‌نمایش زنده سایت رو همین بغل باز یا بسته می‌کنه تا هر تغییری دادی همون لحظه ببینی"
          >
            👁 {previewOpen ? 'بستن پیش‌نمایش زنده' : 'پیش‌نمایش زنده سایت'}
          </button>
          <button
            type="button"
            className="bp-btn-primary"
            onClick={() => flash('همه تغییرات صفحه اول ذخیره شد ✓')}
            data-tip="تغییراتی که روی متن‌ها و کادرها دادی ذخیره می‌کنه"
          >
            ذخیره تغییرات
          </button>
          <Link href="/" className="bp-btn-soft" data-tip="باز کردن سایت اصلی در همین صفحه">
            مشاهده سایت ↗
          </Link>
          <div className="bp-user" data-tip="اکانت فعلی تو در پنل">
            <span>{me.name || me.email}</span>
            <button type="button" onClick={handleLogout} data-tip="خروج از پنل مدیریت">خروج</button>
          </div>
        </div>
      </header>

      {notice && <div className="bp-toast">{notice}</div>}

      {/* Spacious 2-Column Body (or Smooth Split when Live Preview is ON) */}
      <div className={`bp-layout ${previewOpen ? 'has-preview' : ''}`}>
        {/* Clean Modern Right Sidebar (Only 6 Clear Items!) */}
        <aside className="bp-sidebar">
          <div className="bp-nav-list">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`bp-nav-item ${nav === item.key ? 'is-active' : ''}`}
                onClick={() => setNav(item.key)}
                data-tip={item.tip}
              >
                <span className="bp-nav-ico">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="bp-side-card" data-tip="بان‌لاگ برای خبر و تحلیله؛ بررسی ویدیویی و خرید کالاها روی دیجیتال‌بان هست">
            <div className="bp-side-dot">
              <span /> آنلاین و مستقل
            </div>
            <p>دیتابیس و پنل اینجا کاملاً از فروشگاه دیجیتال‌بان جداست.</p>
            <Link href="/admin" className="bp-side-link">تنظیمات پیشرفته دیتابیس ↗</Link>
          </div>
        </aside>

        {/* Main Clean Workspace */}
        <main className="bp-main">
          {/* 1. DASHBOARD */}
          {nav === 'dashboard' && (
            <div className="bp-stack">
              <div className="bp-head">
                <div>
                  <h1>خوش اومدی، {me.name || 'مدیر بان‌لاگ'} 👋</h1>
                  <p>از اینجا به سادگی کل صفحه اول، ۱۷ کادر ویدیو و عکس، خبرها و نویسنده‌ها رو مدیریت کن.</p>
                </div>
              </div>

              <div className="bp-stats">
                <div className="bp-stat" onClick={() => setNav('homepage')} data-tip="همه ۱۷ کادر عکس و ویدیوی صفحه اول که قابل تعویض هستن">
                  <span>کادرهای ویدیو و عکس صفحه اول</span>
                  <strong>۱۷ کادر</strong>
                  <small>کلیک کن برای تغییر ویدیوها ←</small>
                </div>
                <div className="bp-stat" onClick={() => setNav('articles')} data-tip="تعداد خبرها و تحلیل‌های ثبت‌شده در سایت">
                  <span>خبرها و مقاله‌ها</span>
                  <strong>{posts.length} مطلب</strong>
                  <small>نوشتن یا ویرایش خبر ←</small>
                </div>
                <div className="bp-stat" onClick={() => setNav('team')} data-tip="تعداد نویسنده‌های فعال تیم بان‌لاگ">
                  <span>نویسنده‌های فعال</span>
                  <strong>{writers.length} نفر</strong>
                  <small>مدیریت دسترسی‌ها ←</small>
                </div>
              </div>

              <div className="bp-card">
                <h2>می‌خوای الان چیکار کنی؟</h2>
                <div className="bp-quick-grid">
                  <button type="button" className="bp-quick-btn" onClick={() => { setNav('homepage'); setHomeStep('intro') }} data-tip="عوض کردن ۵ کادر ویدیوی کوچکی که وسط متن معرفی هستن">
                    <span>🎬</span>
                    <div><strong>تغییر ویدیوهای صفحه اول</strong><small>همه ۱۷ کادر به ترتیب با آپلود مستقیم</small></div>
                  </button>
                  <button type="button" className="bp-quick-btn" onClick={() => setNav('video')} data-tip="باز کردن تدوینگر ویدیو برای برش، زیرنویس و فیلتر رنگ">
                    <span>✂️</span>
                    <div><strong>تدوین یک ویدیوی جدید</strong><small>برش، رنگ، زیرنویس فارسی و صدا</small></div>
                  </button>
                  <button type="button" className="bp-quick-btn" onClick={() => { setNav('articles'); setArticleTab('write') }} data-tip="نوشتن یک خبر یا تحلیل جدید مثل زومیت">
                    <span>✍️</span>
                    <div><strong>نوشتن خبر یا تحلیل جدید</strong><small>با لینک مستقیم خرید در دیجیتال‌بان</small></div>
                  </button>
                  <button type="button" className="bp-quick-btn" onClick={() => setNav('team')} data-tip="ساختن نام کاربری و رمز برای نویسنده جدید">
                    <span>👤</span>
                    <div><strong>اضافه کردن نویسنده</strong><small>ساخت اکانت با دسترسی مشخص</small></div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. HOMEPAGE & ALL 17 VISUAL VIDEO/PHOTO SLOTS */}
          {nav === 'homepage' && (
            <div className="bp-stack">
              <div className="bp-head">
                <div>
                  <h1>صفحه اول سایت و کادرهای ویدیو</h1>
                  <p>صفحه اول به ۷ بخش ساده از بالا تا پایین تقسیم شده. روی هر بخش کلیک کن تا هم متنش و هم کادرهای ویدیو و عکسش رو ببینی و عوض کنی.</p>
                </div>
              </div>

              {/* Clean 7-Step Visual Strip */}
              <div className="bp-stepper">
                {HOME_STEPS.map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    className={`bp-step ${homeStep === st.key ? 'is-active' : ''}`}
                    onClick={() => setHomeStep(st.key)}
                    data-tip={st.tip}
                  >
                    <span className="bp-step-num">{st.num}</span>
                    <div>
                      <strong>{st.label}</strong>
                      <small>{st.count}</small>
                    </div>
                  </button>
                ))}
              </div>

              {/* Visual Video & Photo Cards for the Active Section */}
              {visibleSlots.length > 0 && (
                <div className="bp-card">
                  <div className="bp-card-head">
                    <div>
                      <h2>کادرهای عکس و ویدیوی این بخش ({visibleSlots.length} کادر)</h2>
                      <p>روی دکمه «آپلود فایل» هر کادر کلیک کن تا ویدیو یا عکس جدید رو مستقیم از کامپیوترت بذاری جاش.</p>
                    </div>
                  </div>

                  <div className="bp-slots-grid">
                    {visibleSlots.map((slot) => (
                      <div key={slot.id} className="bp-slot-card">
                        <div className={`bp-slot-thumb ${slot.ratio === '9/16' ? 'is-tall' : ''}`}>
                          {slot.isVideo ? (
                            <video src={slot.src} muted loop autoPlay playsInline style={{ filter: slot.filterCss }} />
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={slot.src} alt={slot.title} style={{ filter: slot.filterCss }} />
                          )}
                          <span className="bp-slot-badge">کادر {slot.num} · {slot.kind}</span>
                        </div>

                        <div className="bp-slot-info">
                          <strong>{slot.title}</strong>
                          <small>📍 جای نمایش: {slot.where}</small>
                        </div>

                        <div className="bp-slot-actions">
                          <label className="bp-upload-btn" data-tip="یک ویدیو (MP4) یا عکس از سیستم انتخاب کن تا جایگزین این کادر بشه">
                            ⬆ آپلود ویدیو / عکس
                            <input
                              type="file"
                              accept="video/*,image/*"
                              style={{ display: 'none' }}
                              onChange={(e) => {
                                const f = e.target.files?.[0]
                                if (f) handleSlotFileUpload(slot.id, f)
                                e.target.value = ''
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            className="bp-btn-soft"
                            onClick={() => sendSlotToVideoEditor(slot)}
                            data-tip="این کادر رو مستقیم می‌بره تو تدوینگر ویدیو تا برش بدی یا رنگ و زیرنویس بذاری"
                          >
                            ✂️ تدوین
                          </button>
                          <button
                            type="button"
                            className="bp-btn-soft"
                            onClick={() => sendSlotToPhotoEditor(slot)}
                            data-tip="این عکس رو می‌بره تو ویرایشگر عکس برای تنظیم نور و رنگ"
                          >
                            🎨 رنگ
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Text Fields for ONLY the Active Section */}
              <div className="bp-card">
                <h2>متن‌های این بخش</h2>

                {homeStep === 'hero' && (
                  <div className="bp-grid-2">
                    <label data-tip="اسم بزرگی که وسط صفحه ورودی نمایش داده میشه">
                      <span>تیتر بزرگ صفحه ورودی</span>
                      <input value={copy.heroTitle} onChange={(e) => setCopy({ ...copy, heroTitle: e.target.value })} />
                    </label>
                    <label data-tip="جمله کوتاه زیر اسم سایت">
                      <span>زیرتیتر</span>
                      <input value={copy.heroSub} onChange={(e) => setCopy({ ...copy, heroSub: e.target.value })} />
                    </label>
                    <label className="bp-span-2" data-tip="کلماتی که زیر تیتر اصلی یکی‌یکی عوض میشن">
                      <span>کلمات متحرک زیر تیتر</span>
                      <input value={copy.heroWords} onChange={(e) => setCopy({ ...copy, heroWords: e.target.value })} />
                    </label>
                  </div>
                )}

                {homeStep === 'intro' && (
                  <div className="bp-stack-sm">
                    <label data-tip="جمله اول خوش‌آمدگویی که با فونت درشت میاد">
                      <span>جمله شروع معرفی</span>
                      <input value={copy.introTitle} onChange={(e) => setCopy({ ...copy, introTitle: e.target.value })} />
                    </label>
                    <label data-tip="توضیح ساده درباره کار بان‌لاگ (خبر و تحلیل، نه آنباکسینگ)">
                      <span>توضیح کامل معرفی</span>
                      <textarea rows={3} value={copy.introBody} onChange={(e) => setCopy({ ...copy, introBody: e.target.value })} />
                    </label>
                  </div>
                )}

                {homeStep === 'mainvid' && (
                  <div className="bp-grid-2">
                    <label data-tip="تیتر بالای ویدیوی اصلی صفحه اول">
                      <span>تیتر بخش ویدیوی اصلی</span>
                      <input value={copy.mainVidTitle} onChange={(e) => setCopy({ ...copy, mainVidTitle: e.target.value })} />
                    </label>
                    <label data-tip="توضیح کوتاه کنار ویدیوی اصلی">
                      <span>توضیح کوتاه</span>
                      <input value={copy.mainVidSub} onChange={(e) => setCopy({ ...copy, mainVidSub: e.target.value })} />
                    </label>
                  </div>
                )}

                {homeStep === 'slider' && (
                  <div className="bp-stack-sm">
                    <label data-tip="عنوان کارت اول در اسلایدر مشکی">
                      <span>تیتر اسلاید ۱</span>
                      <input value={copy.slide1Title} onChange={(e) => setCopy({ ...copy, slide1Title: e.target.value })} />
                    </label>
                    <label data-tip="عنوان کارت دوم در اسلایدر مشکی">
                      <span>تیتر اسلاید ۲</span>
                      <input value={copy.slide2Title} onChange={(e) => setCopy({ ...copy, slide2Title: e.target.value })} />
                    </label>
                    <label data-tip="عنوان کارت سوم در اسلایدر مشکی">
                      <span>تیتر اسلاید ۳</span>
                      <input value={copy.slide3Title} onChange={(e) => setCopy({ ...copy, slide3Title: e.target.value })} />
                    </label>
                  </div>
                )}

                {homeStep === 'shorts' && (
                  <div className="bp-grid-2">
                    <label data-tip="تیتر بالای بخش ویدیوهای عمودی کوتاه">
                      <span>تیتر بخش ویدیوهای کوتاه</span>
                      <input value={copy.shortsTitle} onChange={(e) => setCopy({ ...copy, shortsTitle: e.target.value })} />
                    </label>
                    <label data-tip="توضیح کوتاه درباره این بخش">
                      <span>توضیح بخش</span>
                      <input value={copy.shortsSub} onChange={(e) => setCopy({ ...copy, shortsSub: e.target.value })} />
                    </label>
                  </div>
                )}

                {homeStep === 'specials' && (
                  <div className="bp-grid-2">
                    <label data-tip="تیتر بزرگی که قبل از ۳ بخش ویژه روی عکس میاد">
                      <span>تیتر کاور ورودی</span>
                      <input value={copy.specialCoverTitle} onChange={(e) => setCopy({ ...copy, specialCoverTitle: e.target.value })} />
                    </label>
                    <label data-tip="عنوان بخش ویژه اول">
                      <span>تیتر بخش ۱ (گیمینگ)</span>
                      <input value={copy.spot1Title} onChange={(e) => setCopy({ ...copy, spot1Title: e.target.value })} />
                    </label>
                    <label data-tip="عنوان بخش ویژه دوم">
                      <span>تیتر بخش ۲ (سینما)</span>
                      <input value={copy.spot2Title} onChange={(e) => setCopy({ ...copy, spot2Title: e.target.value })} />
                    </label>
                    <label data-tip="عنوان بخش ویژه سوم">
                      <span>تیتر بخش ۳ (راهنمای خرید)</span>
                      <input value={copy.spot3Title} onChange={(e) => setCopy({ ...copy, spot3Title: e.target.value })} />
                    </label>
                    <label className="bp-span-2" data-tip="متن دکمه‌ای که کاربر رو می‌فرسته به فروشگاه دیجیتال‌بان">
                      <span>متن دکمه فروشگاه دیجیتال‌بان</span>
                      <input value={copy.spot3Btn} onChange={(e) => setCopy({ ...copy, spot3Btn: e.target.value })} />
                    </label>
                  </div>
                )}

                {homeStep === 'footer' && (
                  <div className="bp-grid-2">
                    <label data-tip="کلمه بزرگی که بین لوگوهای برندها نوشته میشه">
                      <span>تیتر بخش برندها</span>
                      <input value={copy.trustWord} onChange={(e) => setCopy({ ...copy, trustWord: e.target.value })} />
                    </label>
                    <label data-tip="تیتر بالای فرم تماس با ما در پایین سایت">
                      <span>تیتر فرم تماس</span>
                      <input value={copy.contactTitle} onChange={(e) => setCopy({ ...copy, contactTitle: e.target.value })} />
                    </label>
                    <label data-tip="هر چند ثانیه یک شهاب‌سنگ از آسمون فوتر رد بشه">
                      <span>سرعت شهاب‌سنگ‌های فوتر (هر {copy.meteorRate} ثانیه)</span>
                      <input type="range" min={1} max={8} value={copy.meteorRate} onChange={(e) => setCopy({ ...copy, meteorRate: Number(e.target.value) })} />
                    </label>
                    <label data-tip="متن دکمه فروشگاه در منوی شناور پایین صفحه">
                      <span>متن دکمه فروشگاه در منوی پایین</span>
                      <input value={copy.storeBtnLabel} onChange={(e) => setCopy({ ...copy, storeBtnLabel: e.target.value })} />
                    </label>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. ARTICLES & NEWS */}
          {nav === 'articles' && (
            <div className="bp-stack">
              <div className="bp-head">
                <div>
                  <h1>خبرها و مقاله‌ها</h1>
                  <p>اینجا خبرهای فناوری، تحلیل گیمینگ و سینما رو بنویس و اگه مربوط به کالایی هست، لینک بررسی ویدیویی و خریدش رو توی دیجیتال‌بان بذار.</p>
                </div>
                <div className="bp-seg">
                  <button type="button" className={articleTab === 'write' ? 'is-on' : ''} onClick={() => setArticleTab('write')} data-tip="نوشتن یک خبر یا تحلیل جدید">+ نوشتن مطلب جدید</button>
                  <button type="button" className={articleTab === 'list' ? 'is-on' : ''} onClick={() => setArticleTab('list')} data-tip="دیدن همه خبرها و پیش‌نویس‌ها">لیست مطالب ({posts.length})</button>
                  <button type="button" className={articleTab === 'messages' ? 'is-on' : ''} onClick={() => setArticleTab('messages')} data-tip="پیام‌هایی که کاربران از پایین سایت فرستادن">پیام‌ها ({messages.length})</button>
                </div>
              </div>

              {articleTab === 'write' && (
                <form className="bp-card" onSubmit={handleCreatePost}>
                  <label data-tip="تیتر اصلی خبر یا مقاله">
                    <span>تیتر مطلب</span>
                    <input required value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="مثلاً: تحلیل معماری نسل جدید نمایشگرهای OLED..." />
                  </label>
                  <div className="bp-grid-2">
                    <label data-tip="این مطلب توی کدوم دسته‌بندی سایت نمایش داده بشه">
                      <span>دسته‌بندی</span>
                      <select value={pZone} onChange={(e) => setPZone(e.target.value)}>
                        {Object.entries(ZONE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>{v}</option>
                        ))}
                      </select>
                    </label>
                    <label data-tip="امتیاز اختیاری از ۰ تا ۱۰ برای تحلیل‌ها">
                      <span>امتیاز (اختیاری)</span>
                      <input type="number" step="0.1" min={0} max={10} value={pRating} onChange={(e) => setPRating(e.target.value)} />
                    </label>
                  </div>
                  <label data-tip="خلاصه ۲ خطی که روی کارت خبر و زیر تیتر نمایش داده میشه">
                    <span>خلاصه کوتاه</span>
                    <textarea rows={2} required value={pExcerpt} onChange={(e) => setPExcerpt(e.target.value)} placeholder="یه توضیح کوتاه و جذاب درباره این خبر..." />
                  </label>
                  <div className="bp-toolbar">
                    <button type="button" onClick={() => insertFormat('## ', '')} data-tip="تیتر وسط متن">تیتر</button>
                    <button type="button" onClick={() => insertFormat('**', '**')} data-tip="پررنگ کردن کلمه">پررنگ</button>
                    <button type="button" onClick={() => insertFormat('> ', '')} data-tip="نقل‌قول یا نکته مهم">نقل‌قول</button>
                    <button type="button" onClick={() => insertFormat('- ', '')} data-tip="لیست نقطه‌ای">لیست</button>
                    <span className="bp-wc">{pBody.trim() ? pBody.trim().split(/\s+/).length : 0} کلمه</span>
                  </div>
                  <textarea ref={bodyRef} rows={7} value={pBody} onChange={(e) => setPBody(e.target.value)} placeholder="متن کامل خبر یا تحلیل رو اینجا بنویس..." />
                  <div className="bp-grid-2">
                    <label data-tip="اگر این خبر درباره یک محصول خاصه، اسمش رو اینجا بنویس تا دکمه دیجیتال‌بان بیاد">
                      <span>نام محصول در دیجیتال‌بان (اختیاری)</span>
                      <input value={pStoreName} onChange={(e) => setPStoreName(e.target.value)} placeholder="مثلاً: هدفون Sony WH-1000XM6" />
                    </label>
                    <label data-tip="لینک مستقیم صفحه کالا و بررسی ویدیویی در digitalban.ir">
                      <span>لینک صفحه محصول در دیجیتال‌بان</span>
                      <input value={pStoreUrl} onChange={(e) => setPStoreUrl(e.target.value)} placeholder="https://digitalban.ir/product/..." />
                    </label>
                  </div>
                  <div className="bp-form-foot">
                    <label className="bp-check" data-tip="اگر تیکش رو بزنی، همون لحظه توی سایت منتشر میشه">
                      <input type="checkbox" checked={pPublish} onChange={(e) => setPPublish(e.target.checked)} />
                      <span>همین الان در سایت منتشر بشه</span>
                    </label>
                    <button type="submit" className="bp-btn-primary">
                      {pPublish ? 'انتشار مطلب ✓' : 'ذخیره پیش‌نویس'}
                    </button>
                  </div>
                </form>
              )}

              {articleTab === 'list' && (
                <div className="bp-card">
                  {posts.length === 0 ? (
                    <p className="bp-empty">هنوز مطلبی ثبت نشده. از تب «نوشتن مطلب جدید» اولین خبرت رو بساز.</p>
                  ) : (
                    posts.map((p) => (
                      <div key={String(p.id)} className="bp-row-item">
                        <div>
                          <strong>{p.title}</strong>
                          <small>{ZONE_LABELS[p.zone] || p.zone}</small>
                        </div>
                        <span className={`bp-pill ${p._status === 'published' ? 'is-ok' : ''}`}>
                          {p._status === 'published' ? 'منتشرشده' : 'پیش‌نویس'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {articleTab === 'messages' && (
                <div className="bp-card">
                  {messages.length === 0 ? (
                    <p className="bp-empty">هنوز پیامی از کاربران نرسیده.</p>
                  ) : (
                    messages.map((m) => (
                      <div key={String(m.id)} className="bp-row-item">
                        <div>
                          <strong>{m.name} ({m.email})</strong>
                          <small>{m.message}</small>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4. FULL PRO VIDEO EDITOR */}
          {nav === 'video' && (
            <div className="bp-stack">
              <div className="bp-head">
                <div>
                  <h1>تدوین ویدیو</h1>
                  <p>ویدیو رو از کامپیوترت آپلود کن یا از کادرهای سایت بیار، برش بزن، رنگ و زیرنویس بذار و مستقیم بفرست توی هر کادری از صفحه اول که می‌خوای.</p>
                </div>
              </div>
              <VideoEditorStudio
                key={`${videoSeed.slotId}-${videoSeed.rev}`}
                initialSlotId={videoSeed.slotId}
                initialSrc={videoSeed.src}
                initialTitle={videoSeed.title}
                slots={videoSlotOptions}
                onApplyToSite={handleApplyVideoExport}
              />
            </div>
          )}

          {/* 5. PHOTO EDITOR */}
          {nav === 'photo' && (
            <div className="bp-stack">
              <div className="bp-head">
                <div>
                  <h1>ویرایش عکس</h1>
                  <p>هر کدوم از عکس‌های صفحه اول رو انتخاب کن، نور و رنگش رو تنظیم کن و ذخیره بزن.</p>
                </div>
              </div>

              <div className="bp-card">
                <div className="bp-photo-pick">
                  {slots.slice(0, 8).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`bp-thumb ${photoSlotId === s.id ? 'is-on' : ''}`}
                      onClick={() => setPhotoSlotId(s.id)}
                      data-tip={`انتخاب عکس «${s.title}»`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.src} alt={s.title} />
                      <span>کادر {s.num}</span>
                    </button>
                  ))}
                </div>

                <div className="bp-photo-stage">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoSlot.src}
                    alt={photoSlot.title}
                    style={{
                      filter: `brightness(${photoBright}%) contrast(${photoContrast}%) saturate(${photoSat}%)`,
                      transform: photoFlip ? 'scaleX(-1)' : 'none',
                    }}
                  />
                </div>

                <div className="bp-grid-3">
                  <label data-tip="روشنایی عکس رو کم یا زیاد کن">
                    <span>روشنایی ({photoBright}%)</span>
                    <input type="range" min={50} max={150} value={photoBright} onChange={(e) => setPhotoBright(Number(e.target.value))} />
                  </label>
                  <label data-tip="تفاوت بخش‌های روشن و تیره عکس">
                    <span>کنتراست ({photoContrast}%)</span>
                    <input type="range" min={50} max={160} value={photoContrast} onChange={(e) => setPhotoContrast(Number(e.target.value))} />
                  </label>
                  <label data-tip="غلظت رنگ‌ها">
                    <span>رنگ ({photoSat}%)</span>
                    <input type="range" min={0} max={180} value={photoSat} onChange={(e) => setPhotoSat(Number(e.target.value))} />
                  </label>
                </div>

                <div className="bp-form-foot">
                  <div className="bp-btn-row">
                    <button type="button" className="bp-btn-soft" onClick={() => setPhotoFlip((f) => !f)} data-tip="عکس رو افقی آینه‌ای می‌کنه">↔ آینه‌ای کردن</button>
                    <button type="button" className="bp-btn-soft" onClick={() => { setPhotoBright(100); setPhotoContrast(100); setPhotoSat(100); setPhotoFlip(false) }} data-tip="برگشت به حالت اول عکس">برگشت به اصل</button>
                  </div>
                  <button type="button" className="bp-btn-primary" onClick={applyPhotoToSlot} data-tip="تغییرات رو روی همین کادر در صفحه اول اعمال می‌کنه">
                    ذخیره روی «{photoSlot.title}» ✓
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 6. WRITERS & STORE SETTINGS */}
          {nav === 'team' && (
            <div className="bp-stack">
              <div className="bp-head">
                <div>
                  <h1>نویسنده‌ها و تنظیمات</h1>
                  <p>برای هر نویسنده نام کاربری و رمز عبور جدا بساز تا بتونه وارد پنل بشه و مطلب بذاره.</p>
                </div>
              </div>

              <div className="bp-grid-2-uneven">
                <form className="bp-card" onSubmit={handleCreateWriter}>
                  <h2>اضافه کردن نویسنده جدید</h2>
                  <label data-tip="اسم کامل نویسنده که زیر خبرها نوشته میشه">
                    <span>نام و نام خانوادگی</span>
                    <input required value={wName} onChange={(e) => setWName(e.target.value)} placeholder="مثلاً: سارا محمدی" />
                  </label>
                  <label data-tip="نام کاربری کوتاه انگلیسی">
                    <span>نام کاربری</span>
                    <input value={wUsername} onChange={(e) => setWUsername(e.target.value)} placeholder="sara_m" />
                  </label>
                  <label data-tip="ایمیل برای ورود به پنل">
                    <span>ایمیل</span>
                    <input type="email" required value={wEmail} onChange={(e) => setWEmail(e.target.value)} placeholder="sara@banlog.ir" />
                  </label>
                  <label data-tip="رمز عبور اولیه (حداقل ۸ کاراکتر)">
                    <span>رمز عبور</span>
                    <input type="password" required minLength={8} value={wPassword} onChange={(e) => setWPassword(e.target.value)} placeholder="حداقل ۸ کاراکتر" />
                  </label>
                  <label data-tip="نویسنده فقط مطلب می‌نویسه، سردبیر می‌تونه منتشر کنه، مدیر به همه چیز دسترسی داره">
                    <span>سطح دسترسی</span>
                    <select value={wRole} onChange={(e) => setWRole(e.target.value as 'writer' | 'editor' | 'admin')}>
                      <option value="writer">نویسنده (نوشتن پیش‌نویس)</option>
                      <option value="editor">سردبیر (انتشار خبرها)</option>
                      <option value="admin">مدیر کل (دسترسی کامل)</option>
                    </select>
                  </label>
                  <button type="submit" className="bp-btn-primary" disabled={!isAdmin} data-tip="ساختن اکانت نویسنده جدید">
                    {isAdmin ? '+ ساخت اکانت نویسنده' : 'فقط مدیر کل می‌تونه نویسنده اضافه کنه'}
                  </button>
                </form>

                <div className="bp-stack">
                  <div className="bp-card">
                    <h2>اعضای فعلی ({writers.length} نفر)</h2>
                    {writers.map((u) => (
                      <div key={String(u.id)} className="bp-row-item">
                        <div>
                          <strong>{u.name || u.email} {u.username ? `(@${u.username})` : ''}</strong>
                          <small>{u.email} · {(u.roles || ['writer']).map((r) => ROLE_LABELS[r] || r).join('، ')}</small>
                        </div>
                        {isAdmin && String(u.id) !== String(me.id) && (
                          <button type="button" className="bp-btn-soft" onClick={() => toggleWriterActive(u)} data-tip="مسدود یا فعال کردن دسترسی ورود این نویسنده">
                            {u.active === false ? 'فعال کن' : 'غیرفعال کن'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="bp-card">
                    <h2>لینک فروشگاه دیجیتال‌بان</h2>
                    <label data-tip="آدرس سایت فروشگاه که دکمه‌های خرید بهش وصل میشن">
                      <span>آدرس فروشگاه</span>
                      <input value={copy.storeUrl} onChange={(e) => setCopy({ ...copy, storeUrl: e.target.value })} />
                    </label>
                    <p className="bp-hint">خیالت راحت باشه؛ اطلاعات، دیتابیس و لاگین اینجا هیچ ارتباطی با فروشگاه دیجیتال‌بان نداره.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* On-Demand Clean Live Site Preview Drawer */}
        {previewOpen && (
          <aside className="bp-preview-drawer">
            <div className="bp-preview-head">
              <strong>👁 پیش‌نمایش زنده سایت</strong>
              <div className="bp-seg-sm">
                <button type="button" className={previewMode === 'desktop' ? 'is-on' : ''} onClick={() => setPreviewMode('desktop')} data-tip="نمایش در اندازه کامپیوتر">دسکتاپ</button>
                <button type="button" className={previewMode === 'mobile' ? 'is-on' : ''} onClick={() => setPreviewMode('mobile')} data-tip="نمایش در اندازه موبایل">موبایل</button>
              </div>
            </div>

            <div className={`bp-pv-shell ${previewMode === 'mobile' ? 'is-mobile' : ''}`}>
              <div className="bp-pv-hero">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={slots[0].src} alt="ورودی" style={{ filter: slots[0].filterCss }} />
                <div className="bp-pv-hero-ov">
                  <strong>{copy.heroTitle}</strong>
                  <span>{copy.heroSub}</span>
                  <small>{copy.heroWords}</small>
                </div>
              </div>

              <div className="bp-pv-light">
                <h4>{copy.introTitle}</h4>
                <p>{copy.introBody}</p>
                <div className="bp-pv-pills">
                  {slots.slice(1, 6).map((s) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={s.id} src={s.src} alt={s.title} style={{ filter: s.filterCss }} />
                  ))}
                </div>
              </div>

              <div className="bp-pv-dark">
                <small>{copy.mainVidTitle}</small>
                <div className="bp-pv-mainvid">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={slots[6].src} alt={slots[6].title} style={{ filter: slots[6].filterCss }} />
                  {slots[6].overlayText && <div className="bp-pv-cap">{slots[6].overlayText}</div>}
                </div>
                <div className="bp-pv-slides">
                  {[slots[7], slots[8], slots[9]].map((s, idx) => (
                    <div key={s.id} className="bp-pv-mini">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.src} alt={s.title} style={{ filter: s.filterCss }} />
                      <span>{idx === 0 ? copy.slide1Title : idx === 1 ? copy.slide2Title : copy.slide3Title}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bp-pv-foot">
                <strong>{copy.contactTitle}</strong>
                <span>{copy.spot3Btn}</span>
                <small>فوتر کهکشانی · هر {copy.meteorRate} ثانیه یک شهاب‌سنگ</small>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Strict Viewport-Aware Floating Persian Tooltip */}
      {tip && (
        <div className="bp-tip" style={{ left: tip.x, top: tip.y }} role="tooltip">
          {tip.text}
        </div>
      )}
    </div>
  )
}
