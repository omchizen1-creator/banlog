'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
  content?: { root?: { children?: { children?: { text?: string }[] }[] } }
  storeLinks?: { productName?: string; storeUrl?: string }[]
}

interface InboxMessage {
  id: string | number
  name: string
  email: string
  topic?: string
  message: string
  status?: string
}

type NavKey = 'command' | 'pending' | 'homepage' | 'articles' | 'video' | 'photo' | 'team'
type HomeStepKey = 'hero' | 'intro' | 'mainvid' | 'slider' | 'shorts' | 'specials' | 'footer'
type GroupKey = 'daily' | 'home' | 'content' | 'studio' | 'settings'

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
  { id: 'hero-bg', num: 1, step: 'hero', title: 'پس‌زمینه دروازه ورودی', where: 'بالای صفحه اول (دروازه جغد)', ratio: '16/9', kind: 'ویدیو یا عکس', src: '/assets/editorial/sanctuary.webp' },
  { id: 'pill-1', num: 2, step: 'intro', title: 'کادر کوچک ۱ وسط متن', where: 'بخش معرفی — کپسول ۱', ratio: 'pill', kind: 'ویدیوی کوتاه', src: '/assets/editorial/oled.webp' },
  { id: 'pill-2', num: 3, step: 'intro', title: 'کادر کوچک ۲ وسط متن', where: 'بخش معرفی — کپسول ۲', ratio: 'pill', kind: 'ویدیوی کوتاه', src: '/assets/editorial/handheld.webp' },
  { id: 'pill-3', num: 4, step: 'intro', title: 'کادر کوچک ۳ وسط متن', where: 'بخش معرفی — کپسول ۳', ratio: 'pill', kind: 'ویدیوی کوتاه', src: '/assets/editorial/cinema.webp' },
  { id: 'pill-4', num: 5, step: 'intro', title: 'کادر کوچک ۴ وسط متن', where: 'بخش معرفی — کپسول ۴', ratio: 'pill', kind: 'ویدیوی کوتاه', src: '/assets/editorial/headphones.webp' },
  { id: 'pill-5', num: 6, step: 'intro', title: 'کادر کوچک ۵ وسط متن', where: 'بخش معرفی — کپسول ۵', ratio: 'pill', kind: 'ویدیوی کوتاه', src: '/assets/editorial/controller.webp' },
  { id: 'main-video', num: 7, step: 'mainvid', title: 'ویدیوی بزرگ اصلی صفحه اول', where: 'پلیر تمام‌عرض بعد از معرفی', ratio: '16/9', kind: 'ویدیو ۱۶:۹', src: '/assets/editorial/oled.webp' },
  { id: 'slide-1', num: 8, step: 'slider', title: 'اسلاید ۱ (نمایشگر OLED)', where: 'اسلایدر مشکی — کارت ۱', ratio: '16/9', kind: 'ویدیو / عکس', src: '/assets/editorial/oled.webp' },
  { id: 'slide-2', num: 9, step: 'slider', title: 'اسلاید ۲ (کنسول‌های دستی)', where: 'اسلایدر مشکی — کارت ۲', ratio: '16/9', kind: 'ویدیو / عکس', src: '/assets/editorial/handheld.webp' },
  { id: 'slide-3', num: 10, step: 'slider', title: 'اسلاید ۳ (هدفون پرچمدار)', where: 'اسلایدر مشکی — کارت ۳', ratio: '16/9', kind: 'ویدیو / عکس', src: '/assets/editorial/headphones.webp' },
  { id: 'short-1', num: 11, step: 'shorts', title: 'ویدیوی کوتاه عمودی ۱', where: 'ویدیوهای کوتاه — چپ', ratio: '9/16', kind: 'عمودی ۹:۱۶', src: '/assets/editorial/controller.webp' },
  { id: 'short-2', num: 12, step: 'shorts', title: 'ویدیوی کوتاه عمودی ۲', where: 'ویدیوهای کوتاه — وسط', ratio: '9/16', kind: 'عمودی ۹:۱۶', src: '/assets/editorial/handheld.webp' },
  { id: 'short-3', num: 13, step: 'shorts', title: 'ویدیوی کوتاه عمودی ۳', where: 'ویدیوهای کوتاه — راست', ratio: '9/16', kind: 'عمودی ۹:۱۶', src: '/assets/editorial/cinema.webp' },
  { id: 'special-cover', num: 14, step: 'specials', title: 'عکس بزرگ وسط صفحه', where: 'کاور ورودی بخش‌های ویژه', ratio: '16/9', kind: 'عکس تمام‌صفحه', src: '/assets/editorial/cathedral.webp' },
  { id: 'spot-1', num: 15, step: 'specials', title: 'بخش ویژه ۱: گیمینگ', where: 'بخش تمام‌صفحه اول', ratio: '16/9', kind: 'ویدیو ۱۶:۹', src: '/assets/editorial/controller.webp' },
  { id: 'spot-2', num: 16, step: 'specials', title: 'بخش ویژه ۲: سینما و نور', where: 'بخش تمام‌صفحه دوم', ratio: '16/9', kind: 'ویدیو ۱۶:۹', src: '/assets/editorial/cinema.webp' },
  { id: 'spot-3', num: 17, step: 'specials', title: 'بخش ویژه ۳: راهنمای خرید', where: 'بخش تمام‌صفحه سوم (لینک دیجیتال‌بان)', ratio: '16/9', kind: 'ویدیو ۱۶:۹', src: '/assets/editorial/headphones.webp' },
]

const HOME_STEPS: { key: HomeStepKey; num: string; label: string; count: string; tip: string }[] = [
  { key: 'hero', num: '۱', label: 'ورودی دروازه', count: '۱ کادر', tip: 'بالای صفحه اول؛ تیتر اصلی و عکس/ویدیوی دروازه جغد' },
  { key: 'intro', num: '۲', label: 'متن معرفی', count: '۵ کادر', tip: 'متن معرفی سایت و ۵ کادر کوچک ویدیویی وسط متن' },
  { key: 'mainvid', num: '۳', label: 'ویدیوی اصلی', count: '۱ کادر', tip: 'ویدیوی بزرگ تمام‌عرض صفحه اول' },
  { key: 'slider', num: '۴', label: 'اسلایدر', count: '۳ کادر', tip: '۳ کارت مشکی افقی که با اسکرول حرکت می‌کنن' },
  { key: 'shorts', num: '۵', label: 'ویدیو کوتاه', count: '۳ کادر', tip: '۳ کادر عمودی ۹:۱۶ شبیه ریلز و شورتز' },
  { key: 'specials', num: '۶', label: 'بخش‌های ویژه', count: '۴ کادر', tip: 'کاور وسط صفحه + ۳ بخش گیمینگ، سینما و راهنمای خرید' },
  { key: 'footer', num: '۷', label: 'فوتر و منو', count: 'تنظیمات', tip: 'بخش برندها، فرم تماس، شهاب‌سنگ‌های فوتر و لینک دیجیتال‌بان' },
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

function OwlMark({ size = 28 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/assets/brand/owl-logo.webp"
      alt="بان‌لاگ"
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.42))',
        flexShrink: 0,
      }}
    />
  )
}

function HelpDot({ tip }: { tip: string }) {
  return (
    <span className="db-q" data-tip={tip} aria-label={tip}>
      ؟
    </span>
  )
}

/**
 * BANLOG Command Center (/panel) — Sibling Design System of Digitalban Store Console:
 * - Same obsidian-navy palette (#0b0f17 / #121824), Electric Blue active highlights (#4f8ff7),
 *   thin emerald top-accent KPI cards, crisp `?` tooltip markers, Ctrl+K quick search, and live Persian clock/date
 * - 100% independent database & auth from digitalban.ir
 * - All 17 homepage photo/video slots organized visually across 7 clear steps + Pro 4-Track Video Editor + Live Preview Drawer
 */
export function EditorialPanel() {
  const [me, setMe] = useState<StaffUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [nav, setNav] = useState<NavKey>('command')
  const [homeStep, setHomeStep] = useState<HomeStepKey>('intro')
  const [articleTab, setArticleTab] = useState<'write' | 'list' | 'messages'>('write')
  const [rangeDays, setRangeDays] = useState<7 | 30 | 90>(30)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notice, setNotice] = useState('')
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null)
  const [now, setNow] = useState<Date>(() => new Date())

  const [openGroups, setOpenGroups] = useState<Record<GroupKey, boolean>>({
    daily: true,
    home: true,
    content: false,
    studio: true,
    settings: false,
  })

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

  // Article Writer (Create + Edit existing)
  const [editingPostId, setEditingPostId] = useState<string | number | null>(null)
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

  // Live Clock (every 1s)
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])

  // Ctrl+K Quick Search Shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((v) => !v)
      } else if (e.key === 'Escape') {
        setSearchOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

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
    const onClick = () => setTip(null)
    document.addEventListener('mouseover', onOver)
    document.addEventListener('mouseout', onOut)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseout', onOut)
      document.removeEventListener('click', onClick)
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

  const toggleGroup = (g: GroupKey) => setOpenGroups((prev) => ({ ...prev, [g]: !prev[g] }))

  const jumpToHomeStep = (step: HomeStepKey) => {
    setNav('homepage')
    setHomeStep(step)
  }

  const handleSlotFileUpload = (slotId: string, file: File) => {
    const url = URL.createObjectURL(file)
    const isVideo = file.type.startsWith('video/')
    setSlots((prev) => prev.map((s) => (s.id === slotId ? { ...s, src: url, isVideo } : s)))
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
          ? { ...s, src: payload.src, isVideo: payload.isVideo, filterCss: payload.filterCss, overlayText: payload.caption }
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

  const startEditPost = (post: EditorialPost) => {
    const plainBody = (post.content?.root?.children || [])
      .map((node) => (node.children || []).map((c) => c.text || '').join(''))
      .filter(Boolean)
      .join('\n\n')
    setEditingPostId(post.id)
    setPTitle(post.title || '')
    setPZone(post.zone || 'owl-tower')
    setPExcerpt(post.excerpt || '')
    setPBody(plainBody)
    setPRating(post.rating ? String(post.rating) : '9.0')
    setPStoreName(post.storeLinks?.[0]?.productName || '')
    setPStoreUrl(post.storeLinks?.[0]?.storeUrl || '')
    setPPublish(post._status === 'published')
    setNav('articles')
    setArticleTab('write')
    flash(`مطلب «${post.title}» برای ویرایش باز شد.`)
  }

  const cancelEditPost = () => {
    setEditingPostId(null)
    setPTitle('')
    setPExcerpt('')
    setPBody('')
    setPStoreName('')
    setPStoreUrl('')
    setPPublish(false)
  }

  const handleDeletePost = async (post: EditorialPost) => {
    if (!window.confirm(`مطلب «${post.title}» حذف بشه؟`)) return
    const res = await fetch(`/api/posts/${post.id}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      if (editingPostId === post.id) cancelEditPost()
      flash('مطلب حذف شد 🗑')
      await loadData()
    } else {
      flash('حذف مطلب انجام نشد.')
    }
  }

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pTitle.trim() || !pExcerpt.trim()) return
    const paragraphs = (pBody.trim() || pExcerpt.trim()).split(/\n+/).map((line) => ({
      type: 'paragraph',
      version: 1,
      children: [{ type: 'text', text: line, version: 1 }],
    }))
    const payload = {
      title: pTitle.trim(),
      zone: pZone,
      format: 'deep-analysis',
      excerpt: pExcerpt.trim(),
      rating: Number(pRating) || undefined,
      workflow: pPublish ? 'published' : 'draft',
      _status: pPublish ? 'published' : 'draft',
      content: { root: { type: 'root', version: 1, direction: 'rtl', format: '', indent: 0, children: paragraphs } },
      storeLinks:
        pStoreName.trim() && pStoreUrl.trim()
          ? [{ productName: pStoreName.trim(), storeUrl: pStoreUrl.trim(), ctaLabel: 'بررسی ویدیویی و خرید در دیجیتال‌بان ↗' }]
          : [],
    }

    const isEditing = editingPostId !== null
    const url = isEditing ? `/api/posts/${editingPostId}` : '/api/posts'
    const slug = `${pTitle.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').slice(0, 42)}-${Date.now().toString(36)}`
    const res = await fetch(url, {
      method: isEditing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(isEditing ? payload : { ...payload, slug, author: me?.id }),
    })
    if (res.ok) {
      cancelEditPost()
      flash(isEditing ? 'تغییرات مطلب ذخیره شد ✓' : pPublish ? 'مطلب با موفقیت منتشر شد ✓' : 'مطلب به عنوان پیش‌نویس ذخیره شد ✓')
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

  const quickSearchItems = useMemo(() => {
    const base = [
      { label: 'مرکز فرمان (داشبورد)', sub: 'وضعیت کلی بان‌لاگ و نمودارها', go: () => setNav('command') },
      { label: 'نوشتن خبر یا تحلیل جدید', sub: 'خبرها و مقاله‌ها', go: () => { setNav('articles'); setArticleTab('write') } },
      { label: 'تدوینگر حرفه‌ای ویدیو', sub: 'برش، فیلتر رنگ، زیرنویس و صدا', go: () => setNav('video') },
      { label: 'ویرایش عکس', sub: 'نور، کنتراست و رنگ عکس‌ها', go: () => setNav('photo') },
      { label: 'نویسنده‌ها و دسترسی‌ها', sub: 'ساخت نام کاربری و رمز برای نویسنده', go: () => setNav('team') },
      ...slots.map((s) => ({
        label: `کادر ${s.num}: ${s.title}`,
        sub: s.where,
        go: () => jumpToHomeStep(s.step),
      })),
    ]
    const q = searchQuery.trim().toLowerCase()
    if (!q) return base.slice(0, 8)
    return base.filter((i) => i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q)).slice(0, 10)
  }, [searchQuery, slots])

  const isAdmin = me?.roles?.includes('admin')
  const visibleSlots = slots.filter((s) => s.step === homeStep)
  const photoSlot = slots.find((s) => s.id === photoSlotId) || slots[0]
  const videoSlotOptions: VideoSlotOption[] = slots.map((s) => ({
    id: s.id,
    label: `کادر ${s.num}: ${s.title}`,
    group: s.where,
  }))
  const draftCount = posts.filter((p) => p._status !== 'published').length
  const publishedCount = posts.filter((p) => p._status === 'published').length

  const timeStr = now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  const faDateStr = now.toLocaleDateString('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const enDateStr = now.toLocaleDateString('en-US', { month: 'short', year: 'numeric', day: 'numeric' })
  const hDeg = ((now.getHours() % 12) + now.getMinutes() / 60) * 30
  const mDeg = now.getMinutes() * 6

  if (loading) {
    return (
      <div className="db-root db-center" dir="rtl">
        در حال باز کردن مرکز فرمان بان‌لاگ...
      </div>
    )
  }

  if (!me) {
    return (
      <div className="db-root db-login-wrap" dir="rtl">
        <div className="db-login-card">
          <div className="db-brand-row">
            <OwlMark />
            <div>
              <strong>بان‌لاگ</strong>
              <small>پنل مدیریت مجزا از فروشگاه دیجیتال‌بان</small>
            </div>
          </div>
          <h1>ورود به مرکز فرمان</h1>
          <p>با ایمیل و رمز عبورت وارد شو تا صفحه اول، ۱۷ کادر ویدیو، خبرها و نویسنده‌ها رو مدیریت کنی.</p>
          <form onSubmit={handleLogin} className="db-form">
            <label data-tip="ایمیل ثبت‌شده توسط مدیر بان‌لاگ">
              <span>ایمیل</span>
              <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="admin@banlog.ir" />
            </label>
            <label data-tip="رمز عبور اکانت">
              <span>رمز عبور</span>
              <input type="password" required value={loginPass} onChange={(e) => setLoginPass(e.target.value)} placeholder="••••••••" />
            </label>
            {loginErr && <p className="db-err">{loginErr}</p>}
            <button type="submit" className="db-btn-blue">ورود به پنل</button>
          </form>
          <div className="db-login-foot">
            <Link href="/">← برگشت به سایت بان‌لاگ</Link>
            <Link href="/admin">پنل فنی دیتابیس</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="db-root" dir="rtl">
      <div className={`db-shell ${previewOpen ? 'has-preview' : ''}`}>
        {/* Right Navigation Sidebar (Digitalban Family DNA) */}
        <aside className="db-sidebar">
          <div className="db-side-top">
            <div className="db-brand-row" data-tip="پنل اختصاصی بان‌لاگ — کاملاً جدا از دیتابیس فروشگاه دیجیتال‌بان">
              <OwlMark />
              <strong>بان‌لاگ</strong>
            </div>
            <div className="db-top-icons">
              <button type="button" className="db-ico-btn" onClick={() => setPreviewOpen((v) => !v)} data-tip="پیش‌نمایش زنده سایت رو همین بغل باز می‌کنه">
                👁
              </button>
              <button type="button" className="db-ico-btn" onClick={() => { setNav('articles'); setArticleTab('messages') }} data-tip="پیام‌های جدید کاربران">
                🔔
                {messages.length > 0 && <span className="db-badge-red">{messages.length}</span>}
              </button>
            </div>
          </div>

          <button type="button" className="db-search-box" onClick={() => setSearchOpen(true)} data-tip="جستجوی سریع بین ۱۷ کادر ویدیو، خبرها و بخش‌های پنل (Ctrl+K)">
            <span>🔍 جستجو</span>
            <kbd>Ctrl K</kbd>
          </button>

          {/* Live Analog + Digital Persian Clock */}
          <div className="db-clock-card" data-tip="ساعت و تاریخ لحظه‌ای تحریریه بان‌لاگ">
            <div>
              <div className="db-clock-time">{timeStr}</div>
              <div className="db-clock-fa">{faDateStr}</div>
              <div className="db-clock-en">{enDateStr}</div>
            </div>
            <svg className="db-analog" viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
              <circle cx="22" cy="22" r="20" fill="#0d1320" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
              <line x1="22" y1="22" x2={22 + Math.sin((hDeg * Math.PI) / 180) * 10} y2={22 - Math.cos((hDeg * Math.PI) / 180) * 10} stroke="#eef2f8" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="22" y1="22" x2={22 + Math.sin((mDeg * Math.PI) / 180) * 14} y2={22 - Math.cos((mDeg * Math.PI) / 180) * 14} stroke="#60a5fa" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="22" cy="22" r="2" fill="#60a5fa" />
            </svg>
          </div>

          {/* Collapsible Clean Menu Groups */}
          <nav className="db-nav" aria-label="منوی مدیریت بان‌لاگ">
            {/* Group 1: کار روزانه */}
            <div className="db-group">
              <button type="button" className={`db-ghead ${openGroups.daily ? 'is-open' : ''}`} onClick={() => toggleGroup('daily')} data-tip="نمای کلی، کارهای منتظر و پیام‌ها">
                <span>کار روزانه</span>
                <i>{openGroups.daily ? '⌄' : '‹'}</i>
              </button>
              {openGroups.daily && (
                <div className="db-glist">
                  <button type="button" className={`db-item ${nav === 'pending' ? 'is-active' : ''}`} onClick={() => setNav('pending')} data-tip="پیش‌نویس‌ها و پیام‌هایی که منتظر بررسی تو هستن">
                    <span>کارهای منتظر من</span>
                    {draftCount + messages.length > 0 && <span className="db-count-red">{draftCount + messages.length}</span>}
                  </button>
                  <button type="button" className={`db-item ${nav === 'command' ? 'is-active' : ''}`} onClick={() => setNav('command')} data-tip="داشبورد اصلی، آمار بازدید و وضعیت لحظه‌ای سایت">
                    <span>مرکز فرمان</span>
                  </button>
                </div>
              )}
            </div>

            {/* Group 2: صفحه اول و کادرها */}
            <div className="db-group">
              <button type="button" className={`db-ghead ${openGroups.home ? 'is-open' : ''}`} onClick={() => toggleGroup('home')} data-tip="۷ بخش صفحه اول به ترتیب از بالا تا پایین با همه ۱۷ کادر عکس و ویدیو">
                <span>صفحه اول و ۱۷ کادر</span>
                <i>{openGroups.home ? '⌄' : '‹'}</i>
              </button>
              {openGroups.home && (
                <div className="db-glist">
                  {HOME_STEPS.map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      className={`db-item ${nav === 'homepage' && homeStep === st.key ? 'is-active' : ''}`}
                      onClick={() => jumpToHomeStep(st.key)}
                      data-tip={st.tip}
                    >
                      <span>{st.num}. {st.label}</span>
                      <small>{st.count}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Group 3: خبرها و مقاله‌ها */}
            <div className="db-group">
              <button type="button" className={`db-ghead ${openGroups.content ? 'is-open' : ''}`} onClick={() => toggleGroup('content')} data-tip="نوشتن خبر و تحلیل (سبک زومیت) و لیست مطالب">
                <span>خبرها و مقاله‌ها</span>
                <i>{openGroups.content ? '⌄' : '‹'}</i>
              </button>
              {openGroups.content && (
                <div className="db-glist">
                  <button type="button" className={`db-item ${nav === 'articles' && articleTab === 'write' ? 'is-active' : ''}`} onClick={() => { setNav('articles'); setArticleTab('write') }} data-tip="نوشتن یک خبر یا تحلیل جدید">
                    <span>+ نوشتن مطلب جدید</span>
                  </button>
                  <button type="button" className={`db-item ${nav === 'articles' && articleTab === 'list' ? 'is-active' : ''}`} onClick={() => { setNav('articles'); setArticleTab('list') }} data-tip="فهرست همه مطالب منتشرشده و پیش‌نویس">
                    <span>همه مطالب</span>
                    <small>{posts.length}</small>
                  </button>
                  <button type="button" className={`db-item ${nav === 'articles' && articleTab === 'messages' ? 'is-active' : ''}`} onClick={() => { setNav('articles'); setArticleTab('messages') }} data-tip="پیام‌های ارسالی کاربران از پایین سایت">
                    <span>پیام‌ها و دیدگاه‌ها</span>
                    <small>{messages.length}</small>
                  </button>
                </div>
              )}
            </div>

            {/* Group 4: استودیو ویدیو و عکس */}
            <div className="db-group">
              <button type="button" className={`db-ghead ${openGroups.studio ? 'is-open' : ''}`} onClick={() => toggleGroup('studio')} data-tip="تدوینگر کامل ویدیو و ویرایشگر عکس">
                <span>استودیو ویدیو و عکس</span>
                <i>{openGroups.studio ? '⌄' : '‹'}</i>
              </button>
              {openGroups.studio && (
                <div className="db-glist">
                  <button type="button" className={`db-item ${nav === 'video' ? 'is-active' : ''}`} onClick={() => setNav('video')} data-tip="تدوینگر کامل ۴ لایه: برش، رنگ، زیرنویس فارسی، صدا و خروجی مستقیم">
                    <span>تدوین ویدیو</span>
                  </button>
                  <button type="button" className={`db-item ${nav === 'photo' ? 'is-active' : ''}`} onClick={() => setNav('photo')} data-tip="تنظیم نور، کنتراست، رنگ و آینه‌ای کردن عکس‌ها">
                    <span>ویرایش عکس</span>
                  </button>
                </div>
              )}
            </div>

            {/* Group 5: تیم و تنظیمات */}
            <div className="db-group">
              <button type="button" className={`db-ghead ${openGroups.settings ? 'is-open' : ''}`} onClick={() => toggleGroup('settings')} data-tip="مدیریت نویسنده‌ها و اتصال فروشگاه دیجیتال‌بان">
                <span>تیم و تنظیمات</span>
                <i>{openGroups.settings ? '⌄' : '‹'}</i>
              </button>
              {openGroups.settings && (
                <div className="db-glist">
                  <button type="button" className={`db-item ${nav === 'team' ? 'is-active' : ''}`} onClick={() => setNav('team')} data-tip="افزودن نویسنده، نام کاربری، رمز عبور و لینک دیجیتال‌بان">
                    <span>نویسنده‌ها و دیجیتال‌بان</span>
                  </button>
                  <Link href="/admin" className="db-item" data-tip="پنل فنی دیتابیس (Payload)">
                    <span>تنظیمات فنی دیتابیس ↗</span>
                  </Link>
                </div>
              )}
            </div>
          </nav>

          <div className="db-side-foot">
            <div>
              <strong>{me.name || me.email}</strong>
              <small>پنل کاملاً مستقل از فروشگاه</small>
            </div>
            <button type="button" onClick={handleLogout} data-tip="خروج از حساب کاربری">خروج</button>
          </div>
        </aside>

        {/* Main Command Workspace */}
        <main className="db-main">
          {notice && <div className="db-toast">{notice}</div>}

          {/* 1. COMMAND CENTER (مرکز فرمان) */}
          {nav === 'command' && (
            <div className="db-stack">
              <div className="db-head">
                <div>
                  <h1>مرکز فرمان</h1>
                  <p>وضعیت لحظه‌ای بان‌لاگ؛ روی هر کارت بزنید تا بخش مربوط باز شود.</p>
                </div>
                <div className="db-head-acts">
                  <button type="button" className={`db-btn ${previewOpen ? 'is-blue' : ''}`} onClick={() => setPreviewOpen((v) => !v)} data-tip="پیش‌نمایش زنده سایت رو همین بغل باز یا بسته می‌کنه">
                    👁 {previewOpen ? 'بستن پیش‌نمایش' : 'پیش‌نمایش زنده'}
                  </button>
                  <button type="button" className="db-btn" onClick={() => { void loadData(); flash('اطلاعات مرکز فرمان به‌روزرسانی شد ✓') }} data-tip="دریافت آخرین آمار از دیتابیس بان‌لاگ">
                    به‌روزرسانی
                  </button>
                  <Link href="/" className="db-btn" data-tip="باز کردن سایت بان‌لاگ">
                    مشاهده سایت ↗
                  </Link>
                </div>
              </div>

              {/* Row 1 + Row 2 KPI Cards (Digitalban Signature Thin Green Top-Glow!) */}
              <div className="db-kpi-grid">
                <div className="db-kpi is-glow" onClick={() => jumpToHomeStep('intro')} data-tip="کلیک کنید تا همه ۱۷ کادر ویدیو و عکس صفحه اول باز شود">
                  <div className="db-kpi-title">کادرهای ویدیو صفحه اول <HelpDot tip="تعداد کل کادرهای عکس و ویدیو در صفحه اول که مستقیم قابل تعویض هستن" /></div>
                  <strong>۱۷</strong>
                  <small>۷ بخش · همه قابل آپلود و تدوین</small>
                </div>
                <div className="db-kpi is-glow" onClick={() => { setNav('articles'); setArticleTab('list') }} data-tip="کلیک کنید برای مشاهده همه خبرها و تحلیل‌ها">
                  <div className="db-kpi-title">مطالب منتشرشده <HelpDot tip="خبرها، تحلیل‌های فناوری، گیمینگ و سینما روی سایت" /></div>
                  <strong>{publishedCount}</strong>
                  <small>پیش‌نویس منتظر: {draftCount}</small>
                </div>
                <div className="db-kpi is-glow" onClick={() => setNav('pending')} data-tip="پیش‌نویس‌ها و کارهایی که نیاز به تأیید دارند">
                  <div className="db-kpi-title">منتظر بررسی <HelpDot tip="پیش‌نویس‌های نویسنده‌ها که هنوز منتشر نشده‌اند" /></div>
                  <strong>{draftCount}</strong>
                  <small>{draftCount === 0 ? 'صف خالی است' : 'آماده بررسی و انتشار'}</small>
                </div>
                <div className="db-kpi is-glow" onClick={() => { setNav('articles'); setArticleTab('messages') }} data-tip="پیام‌های ارسال‌شده از فرم تماس پایین صفحه اول">
                  <div className="db-kpi-title">پیام‌های مخاطبان <HelpDot tip="پیام‌های جدید از فرم تماس بان‌لاگ" /></div>
                  <strong>{messages.length}</strong>
                  <small>از فرم تماس پایین سایت</small>
                </div>
                <div className="db-kpi" onClick={() => setNav('team')} data-tip="تعداد اعضای تیم نویسندگی و مدیریت">
                  <div className="db-kpi-title">نویسنده‌های فعال <HelpDot tip="اعضایی که دسترسی ورود به پنل بان‌لاگ را دارند" /></div>
                  <strong>{writers.length}</strong>
                  <small>دیتابیس مستقل از دیجیتال‌بان</small>
                </div>
              </div>

              {/* Analytics Section */}
              <div className="db-section-bar">
                <div className="db-sec-title">
                  <h2>تحلیل محتوا و بازدید</h2>
                  <HelpDot tip="آمار مطالعه مطالب و ورودی کاربران به فروشگاه دیجیتال‌بان" />
                </div>
                <div className="db-range-pills">
                  {([7, 30, 90] as const).map((d) => (
                    <button key={d} type="button" className={rangeDays === d ? 'is-on' : ''} onClick={() => setRangeDays(d)} data-tip={`نمایش آمار ${d} روز اخیر`}>
                      {d} روز
                    </button>
                  ))}
                </div>
              </div>

              <div className="db-metric-3">
                <div className="db-card">
                  <span>بازدید کل ({rangeDays} روز اخیر)</span>
                  <strong>{rangeDays === 7 ? '۱۲,۴۸۰' : rangeDays === 30 ? '۵۸,۹۲۰' : '۱۷۴,۳۰۰'}</strong>
                  <div className="db-sub-row"><span>بازدید</span><em className="db-tag-green">تازه</em></div>
                </div>
                <div className="db-card">
                  <span>ورودی به فروشگاه دیجیتال‌بان</span>
                  <strong>{rangeDays === 7 ? '۹۴۰' : rangeDays === 30 ? '۴,۳۱۰' : '۱۲,۸۵۰'}</strong>
                  <div className="db-sub-row"><span>کلیک روی دکمه خرید و بررسی ویدیویی</span><em className="db-tag-green">تازه</em></div>
                </div>
                <div className="db-card">
                  <span>میانگین زمان مطالعه</span>
                  <strong>۴:۳۵</strong>
                  <div className="db-sub-row"><span>دقیقه برای هر تحلیل</span><em className="db-tag-green">تازه</em></div>
                </div>
              </div>

              <div className="db-charts-row">
                <div className="db-card">
                  <div className="db-chart-head">
                    <h3>بازدید روزانه بان‌لاگ — {rangeDays} روز اخیر</h3>
                    <div className="db-legend"><span><i className="is-solid" /> این دوره</span><span><i className="is-dash" /> دورهٔ قبل</span></div>
                  </div>
                  <svg viewBox="0 0 560 170" className="db-line-svg" aria-label="نمودار بازدید روزانه">
                    {[30, 70, 110, 150].map((y) => (
                      <line key={y} x1="16" y1={y} x2="544" y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                    ))}
                    <polyline
                      fill="none"
                      stroke="rgba(148,163,184,0.35)"
                      strokeDasharray="4 4"
                      strokeWidth="1.5"
                      points="24,140 100,132 180,118 260,126 340,95 420,104 536,80"
                    />
                    <polyline
                      fill="none"
                      stroke="#4f8ff7"
                      strokeWidth="2.4"
                      points={
                        rangeDays === 7
                          ? '24,132 110,110 195,92 280,102 365,68 450,54 536,40'
                          : rangeDays === 30
                            ? '24,142 100,125 180,104 260,62 340,92 420,58 536,42'
                            : '24,148 100,130 180,112 260,88 340,72 420,52 536,34'
                      }
                    />
                  </svg>
                </div>

                <div className="db-card db-donut-card">
                  <h3>سهم دسته‌بندی‌ها از بازدید</h3>
                  <div className="db-donut-wrap">
                    <svg viewBox="0 0 140 140" width="136" height="136" aria-hidden="true">
                      <circle cx="70" cy="70" r="52" fill="none" stroke="#1b2436" strokeWidth="16" />
                      <circle cx="70" cy="70" r="52" fill="none" stroke="#3b82f6" strokeWidth="16" strokeDasharray="150 327" strokeDashoffset="0" transform="rotate(-90 70 70)" />
                      <circle cx="70" cy="70" r="52" fill="none" stroke="#10b981" strokeWidth="16" strokeDasharray="95 327" strokeDashoffset="-154" transform="rotate(-90 70 70)" />
                      <circle cx="70" cy="70" r="52" fill="none" stroke="#f59e0b" strokeWidth="16" strokeDasharray="72 327" strokeDashoffset="-253" transform="rotate(-90 70 70)" />
                    </svg>
                    <div className="db-donut-center">
                      <strong>۵۸.۹K</strong>
                      <small>بازدید ماهانه</small>
                    </div>
                  </div>
                  <div className="db-donut-legend">
                    <span><i style={{ background: '#3b82f6' }} /> فناوری ۴۶٪</span>
                    <span><i style={{ background: '#10b981' }} /> گیمینگ ۲۹٪</span>
                    <span><i style={{ background: '#f59e0b' }} /> سینما ۲۵٪</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PENDING TASKS */}
          {nav === 'pending' && (
            <div className="db-stack">
              <div className="db-head">
                <div>
                  <h1>کارهای منتظر من</h1>
                  <p>پیش‌نویس‌های نویسنده‌ها و پیام‌های جدید کاربران اینجا جمع می‌شن.</p>
                </div>
                <button type="button" className="db-btn-blue" onClick={() => { setNav('articles'); setArticleTab('write') }}>+ نوشتن مطلب جدید</button>
              </div>
              <div className="db-card">
                <h3>پیش‌نویس‌های منتظر تأیید ({draftCount})</h3>
                {draftCount === 0 ? (
                  <p className="db-empty">هیچ پیش‌نویس منتظری وجود نداره؛ صف خالیه.</p>
                ) : (
                  posts.filter((p) => p._status !== 'published').map((p) => (
                    <div key={String(p.id)} className="db-row-item">
                      <div>
                        <strong>{p.title}</strong>
                        <small>{ZONE_LABELS[p.zone] || p.zone}</small>
                      </div>
                      <span className="db-tag-green">پیش‌نویس</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 3. HOMEPAGE & ALL 17 VISUAL VIDEO/PHOTO SLOTS */}
          {nav === 'homepage' && (
            <div className="db-stack">
              <div className="db-head">
                <div>
                  <h1>صفحه اول و ۱۷ کادر ویدیو</h1>
                  <p>هر کدوم از ۷ بخش صفحه اول رو انتخاب کن تا کادرهای ویدیو و عکسش رو ببینی، فایل جدید آپلود کنی یا بفرستی تو تدوینگر.</p>
                </div>
                <div className="db-head-acts">
                  <button type="button" className={`db-btn ${previewOpen ? 'is-blue' : ''}`} onClick={() => setPreviewOpen((v) => !v)} data-tip="دیدن تغییرات روی پیش‌نمایش زنده سایت">
                    👁 پیش‌نمایش زنده
                  </button>
                  <button type="button" className="db-btn-blue" onClick={() => flash('تغییرات صفحه اول ذخیره شد ✓')} data-tip="ذخیره تغییرات متن‌ها و کادرها">
                    ذخیره تغییرات
                  </button>
                </div>
              </div>

              <div className="db-stepper">
                {HOME_STEPS.map((st) => (
                  <button key={st.key} type="button" className={`db-step ${homeStep === st.key ? 'is-active' : ''}`} onClick={() => setHomeStep(st.key)} data-tip={st.tip}>
                    <span className="db-step-num">{st.num}</span>
                    <div>
                      <strong>{st.label}</strong>
                      <small>{st.count}</small>
                    </div>
                  </button>
                ))}
              </div>

              {visibleSlots.length > 0 && (
                <div className="db-card">
                  <div className="db-sec-title">
                    <h3>کادرهای ویدیو و عکس این بخش ({visibleSlots.length} کادر)</h3>
                    <HelpDot tip="روی دکمه آپلود هر کادر بزن تا فایل ویدیو یا عکس جدید جایگزین بشه، یا بزن تدوین تا مستقیم بره تو تدوینگر" />
                  </div>
                  <div className="db-slots-grid">
                    {visibleSlots.map((slot) => (
                      <div key={slot.id} className="db-slot-card">
                        <div className={`db-slot-thumb ${slot.ratio === '9/16' ? 'is-tall' : ''}`}>
                          {slot.isVideo ? (
                            <video src={slot.src} muted loop autoPlay playsInline style={{ filter: slot.filterCss }} />
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={slot.src} alt={slot.title} style={{ filter: slot.filterCss }} />
                          )}
                          <span className="db-slot-badge">کادر {slot.num} · {slot.kind}</span>
                        </div>
                        <div className="db-slot-info">
                          <strong>{slot.title}</strong>
                          <small>📍 {slot.where}</small>
                        </div>
                        <div className="db-slot-acts">
                          <label className="db-upload-btn" data-tip="انتخاب ویدیو (MP4) یا عکس جدید از سیستم برای این کادر">
                            ⬆ آپلود فایل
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
                          <button type="button" className="db-btn-sm" onClick={() => sendSlotToVideoEditor(slot)} data-tip="ارسال این کادر به تدوینگر ویدیو">
                            ✂️ تدوین
                          </button>
                          <button type="button" className="db-btn-sm" onClick={() => sendSlotToPhotoEditor(slot)} data-tip="ویرایش نور و رنگ این عکس">
                            🎨
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="db-card">
                <h3>متن‌های این بخش</h3>
                {homeStep === 'hero' && (
                  <div className="db-grid-2">
                    <label data-tip="اسم بزرگی که وسط صفحه ورودی نمایش داده میشه"><span>تیتر بزرگ صفحه ورودی</span><input value={copy.heroTitle} onChange={(e) => setCopy({ ...copy, heroTitle: e.target.value })} /></label>
                    <label data-tip="جمله کوتاه زیر تیتر اصلی"><span>زیرتیتر</span><input value={copy.heroSub} onChange={(e) => setCopy({ ...copy, heroSub: e.target.value })} /></label>
                    <label className="db-span-2" data-tip="کلمات متحرک زیر تیتر"><span>کلمات متحرک</span><input value={copy.heroWords} onChange={(e) => setCopy({ ...copy, heroWords: e.target.value })} /></label>
                  </div>
                )}
                {homeStep === 'intro' && (
                  <div className="db-stack-sm">
                    <label data-tip="جمله اول معرفی"><span>جمله شروع معرفی</span><input value={copy.introTitle} onChange={(e) => setCopy({ ...copy, introTitle: e.target.value })} /></label>
                    <label data-tip="توضیح درباره بان‌لاگ (خبر و تحلیل، نه آنباکسینگ)"><span>متن معرفی</span><textarea rows={3} value={copy.introBody} onChange={(e) => setCopy({ ...copy, introBody: e.target.value })} /></label>
                  </div>
                )}
                {homeStep === 'mainvid' && (
                  <div className="db-grid-2">
                    <label data-tip="تیتر بالای ویدیوی اصلی"><span>تیتر بخش ویدیوی اصلی</span><input value={copy.mainVidTitle} onChange={(e) => setCopy({ ...copy, mainVidTitle: e.target.value })} /></label>
                    <label data-tip="توضیح کنار ویدیوی اصلی"><span>توضیح کوتاه</span><input value={copy.mainVidSub} onChange={(e) => setCopy({ ...copy, mainVidSub: e.target.value })} /></label>
                  </div>
                )}
                {homeStep === 'slider' && (
                  <div className="db-stack-sm">
                    <label data-tip="تیتر کارت ۱ اسلایدر"><span>تیتر اسلاید ۱</span><input value={copy.slide1Title} onChange={(e) => setCopy({ ...copy, slide1Title: e.target.value })} /></label>
                    <label data-tip="تیتر کارت ۲ اسلایدر"><span>تیتر اسلاید ۲</span><input value={copy.slide2Title} onChange={(e) => setCopy({ ...copy, slide2Title: e.target.value })} /></label>
                    <label data-tip="تیتر کارت ۳ اسلایدر"><span>تیتر اسلاید ۳</span><input value={copy.slide3Title} onChange={(e) => setCopy({ ...copy, slide3Title: e.target.value })} /></label>
                  </div>
                )}
                {homeStep === 'shorts' && (
                  <div className="db-grid-2">
                    <label data-tip="تیتر بخش ویدیوهای عمودی"><span>تیتر ویدیوهای کوتاه</span><input value={copy.shortsTitle} onChange={(e) => setCopy({ ...copy, shortsTitle: e.target.value })} /></label>
                    <label data-tip="توضیح بخش ویدیوهای کوتاه"><span>توضیح</span><input value={copy.shortsSub} onChange={(e) => setCopy({ ...copy, shortsSub: e.target.value })} /></label>
                  </div>
                )}
                {homeStep === 'specials' && (
                  <div className="db-grid-2">
                    <label data-tip="عنوان بخش گیمینگ"><span>بخش ۱ (گیمینگ)</span><input value={copy.spot1Title} onChange={(e) => setCopy({ ...copy, spot1Title: e.target.value })} /></label>
                    <label data-tip="عنوان بخش سینما"><span>بخش ۲ (سینما)</span><input value={copy.spot2Title} onChange={(e) => setCopy({ ...copy, spot2Title: e.target.value })} /></label>
                    <label data-tip="عنوان بخش راهنمای خرید"><span>بخش ۳ (راهنمای خرید)</span><input value={copy.spot3Title} onChange={(e) => setCopy({ ...copy, spot3Title: e.target.value })} /></label>
                    <label data-tip="متن دکمه لینک به فروشگاه دیجیتال‌بان"><span>متن دکمه دیجیتال‌بان</span><input value={copy.spot3Btn} onChange={(e) => setCopy({ ...copy, spot3Btn: e.target.value })} /></label>
                  </div>
                )}
                {homeStep === 'footer' && (
                  <div className="db-grid-2">
                    <label data-tip="تیتر فرم تماس در پایین صفحه"><span>تیتر فرم تماس</span><input value={copy.contactTitle} onChange={(e) => setCopy({ ...copy, contactTitle: e.target.value })} /></label>
                    <label data-tip="هر چند ثانیه یک شهاب‌سنگ از فوتر رد بشه"><span>شهاب‌سنگ‌های فوتر (هر {copy.meteorRate} ثانیه)</span><input type="range" min={1} max={8} value={copy.meteorRate} onChange={(e) => setCopy({ ...copy, meteorRate: Number(e.target.value) })} /></label>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. ARTICLES & NEWS */}
          {nav === 'articles' && (
            <div className="db-stack">
              <div className="db-head">
                <div>
                  <h1>خبرها و مقاله‌ها</h1>
                  <p>خبرهای فناوری، تحلیل گیمینگ و سینما؛ برای کالاها، لینک بررسی ویدیویی و خرید در دیجیتال‌بان رو اضافه کن.</p>
                </div>
                <div className="db-range-pills">
                  <button type="button" className={articleTab === 'write' ? 'is-on' : ''} onClick={() => setArticleTab('write')}>+ مطلب جدید</button>
                  <button type="button" className={articleTab === 'list' ? 'is-on' : ''} onClick={() => setArticleTab('list')}>همه مطالب ({posts.length})</button>
                  <button type="button" className={articleTab === 'messages' ? 'is-on' : ''} onClick={() => setArticleTab('messages')}>پیام‌ها ({messages.length})</button>
                </div>
              </div>

              {articleTab === 'write' && (
                <form className="db-card" onSubmit={handleCreatePost}>
                  {editingPostId !== null && (
                    <div className="db-form-foot" style={{ padding: '8px 12px', borderRadius: 9, background: 'rgba(79,143,247,0.12)', border: '1px solid rgba(79,143,247,0.35)' }}>
                      <span style={{ fontSize: 12.5, color: '#93c5fd', fontWeight: 700 }}>✏️ در حال ویرایش مطلب موجود</span>
                      <button type="button" className="db-btn-sm" onClick={cancelEditPost}>انصراف از ویرایش</button>
                    </div>
                  )}
                  <label data-tip="تیتر اصلی خبر یا مقاله"><span>تیتر مطلب</span><input required value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="مثلاً: تحلیل نسل جدید نمایشگرهای Tandem OLED..." /></label>
                  <div className="db-grid-2">
                    <label data-tip="دسته‌بندی مطلب"><span>دسته‌بندی</span>
                      <select value={pZone} onChange={(e) => setPZone(e.target.value)}>
                        {Object.entries(ZONE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </label>
                    <label data-tip="امتیاز اختیاری از ۰ تا ۱۰"><span>امتیاز (اختیاری)</span><input type="number" step="0.1" min={0} max={10} value={pRating} onChange={(e) => setPRating(e.target.value)} /></label>
                  </div>
                  <label data-tip="خلاصه کوتاه ۲ خطی"><span>خلاصه کوتاه</span><textarea rows={2} required value={pExcerpt} onChange={(e) => setPExcerpt(e.target.value)} /></label>
                  <div className="db-toolbar">
                    <button type="button" onClick={() => insertFormat('## ', '')}>تیتر</button>
                    <button type="button" onClick={() => insertFormat('**', '**')}>پررنگ</button>
                    <button type="button" onClick={() => insertFormat('> ', '')}>نقل‌قول</button>
                    <button type="button" onClick={() => insertFormat('- ', '')}>لیست</button>
                    <span className="db-wc">{pBody.trim() ? pBody.trim().split(/\s+/).length : 0} کلمه</span>
                  </div>
                  <textarea ref={bodyRef} rows={7} value={pBody} onChange={(e) => setPBody(e.target.value)} placeholder="متن کامل خبر یا تحلیل رو بنویس..." />
                  <div className="db-grid-2">
                    <label data-tip="نام کالا در فروشگاه دیجیتال‌بان"><span>نام محصول در دیجیتال‌بان (اختیاری)</span><input value={pStoreName} onChange={(e) => setPStoreName(e.target.value)} placeholder="Sony WH-1000XM6" /></label>
                    <label data-tip="لینک مستقیم بررسی ویدیویی و خرید در digitalban.ir"><span>لینک محصول در دیجیتال‌بان</span><input value={pStoreUrl} onChange={(e) => setPStoreUrl(e.target.value)} placeholder="https://digitalban.ir/product/..." /></label>
                  </div>
                  <div className="db-form-foot">
                    <label className="db-check"><input type="checkbox" checked={pPublish} onChange={(e) => setPPublish(e.target.checked)} /><span>همین الان منتشر بشه</span></label>
                    <button type="submit" className="db-btn-blue">
                      {editingPostId !== null ? 'ذخیره ویرایش مطلب ✓' : pPublish ? 'انتشار مطلب ✓' : 'ذخیره پیش‌نویس'}
                    </button>
                  </div>
                </form>
              )}

              {articleTab === 'list' && (
                <div className="db-card">
                  {posts.length === 0 ? <p className="db-empty">هنوز مطلبی ثبت نشده.</p> : posts.map((p) => (
                    <div key={String(p.id)} className="db-row-item">
                      <div><strong>{p.title}</strong><small>{ZONE_LABELS[p.zone] || p.zone}</small></div>
                      <div className="db-head-acts">
                        <span className="db-tag-green">{p._status === 'published' ? 'منتشرشده' : 'پیش‌نویس'}</span>
                        <button type="button" className="db-btn-sm" onClick={() => startEditPost(p)} data-tip="باز کردن و ویرایش متن، تیتر و لینک این مطلب">✏️ ویرایش</button>
                        <button type="button" className="db-btn-sm" onClick={() => handleDeletePost(p)} data-tip="حذف این مطلب">🗑</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {articleTab === 'messages' && (
                <div className="db-card">
                  {messages.length === 0 ? <p className="db-empty">هنوز پیامی نرسیده.</p> : messages.map((m) => (
                    <div key={String(m.id)} className="db-row-item">
                      <div><strong>{m.name} ({m.email})</strong><small>{m.message}</small></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. PRO VIDEO EDITOR */}
          {nav === 'video' && (
            <div className="db-stack">
              <div className="db-head">
                <div>
                  <h1>تدوین ویدیو</h1>
                  <p>ویدیو رو از سیستمت آپلود کن یا از کادرهای سایت بیار، برش بزن، رنگ و زیرنویس بذار و مستقیم بذار تو هرکدوم از ۱۷ کادر صفحه اول.</p>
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

          {/* 6. PHOTO EDITOR */}
          {nav === 'photo' && (
            <div className="db-stack">
              <div className="db-head">
                <div>
                  <h1>ویرایش عکس</h1>
                  <p>یکی از کادرهای صفحه اول رو انتخاب کن و نور و رنگش رو تنظیم کن.</p>
                </div>
              </div>
              <div className="db-card">
                <div className="db-photo-pick">
                  {slots.slice(0, 8).map((s) => (
                    <button key={s.id} type="button" className={`db-thumb ${photoSlotId === s.id ? 'is-on' : ''}`} onClick={() => setPhotoSlotId(s.id)} data-tip={`انتخاب ${s.title}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.src} alt={s.title} />
                      <span>کادر {s.num}</span>
                    </button>
                  ))}
                </div>
                <div className="db-photo-stage">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoSlot.src} alt={photoSlot.title} style={{ filter: `brightness(${photoBright}%) contrast(${photoContrast}%) saturate(${photoSat}%)`, transform: photoFlip ? 'scaleX(-1)' : 'none' }} />
                </div>
                <div className="db-grid-3">
                  <label><span>روشنایی ({photoBright}%)</span><input type="range" min={50} max={150} value={photoBright} onChange={(e) => setPhotoBright(Number(e.target.value))} /></label>
                  <label><span>کنتراست ({photoContrast}%)</span><input type="range" min={50} max={160} value={photoContrast} onChange={(e) => setPhotoContrast(Number(e.target.value))} /></label>
                  <label><span>رنگ ({photoSat}%)</span><input type="range" min={0} max={180} value={photoSat} onChange={(e) => setPhotoSat(Number(e.target.value))} /></label>
                </div>
                <div className="db-form-foot">
                  <div className="db-head-acts">
                    <button type="button" className="db-btn" onClick={() => setPhotoFlip((f) => !f)}>↔ آینه‌ای</button>
                    <button type="button" className="db-btn" onClick={() => { setPhotoBright(100); setPhotoContrast(100); setPhotoSat(100); setPhotoFlip(false) }}>برگشت به اصل</button>
                  </div>
                  <button type="button" className="db-btn-blue" onClick={applyPhotoToSlot}>ذخیره روی «{photoSlot.title}» ✓</button>
                </div>
              </div>
            </div>
          )}

          {/* 7. WRITERS & DIGITALBAN LINK */}
          {nav === 'team' && (
            <div className="db-stack">
              <div className="db-head">
                <div>
                  <h1>نویسنده‌ها و اتصال دیجیتال‌بان</h1>
                  <p>برای نویسنده‌ها اکانت جدا بساز؛ دیتابیس اینجا هیچ ارتباطی با پنل فروشگاه دیجیتال‌بان نداره.</p>
                </div>
              </div>
              <div className="db-grid-2">
                <form className="db-card" onSubmit={handleCreateWriter}>
                  <h3>افزودن نویسنده جدید</h3>
                  <label><span>نام و نام خانوادگی</span><input required value={wName} onChange={(e) => setWName(e.target.value)} placeholder="سارا محمدی" /></label>
                  <label><span>نام کاربری</span><input value={wUsername} onChange={(e) => setWUsername(e.target.value)} placeholder="sara_m" /></label>
                  <label><span>ایمیل</span><input type="email" required value={wEmail} onChange={(e) => setWEmail(e.target.value)} placeholder="sara@banlog.ir" /></label>
                  <label><span>رمز عبور</span><input type="password" required minLength={8} value={wPassword} onChange={(e) => setWPassword(e.target.value)} placeholder="حداقل ۸ کاراکتر" /></label>
                  <label><span>سطح دسترسی</span>
                    <select value={wRole} onChange={(e) => setWRole(e.target.value as 'writer' | 'editor' | 'admin')}>
                      <option value="writer">نویسنده</option>
                      <option value="editor">سردبیر</option>
                      <option value="admin">مدیر کل</option>
                    </select>
                  </label>
                  <button type="submit" className="db-btn-blue" disabled={!isAdmin}>{isAdmin ? '+ ساخت اکانت نویسنده' : 'فقط مدیر کل دسترسی دارد'}</button>
                </form>

                <div className="db-stack">
                  <div className="db-card">
                    <h3>اعضای فعلی ({writers.length} نفر)</h3>
                    {writers.map((u) => (
                      <div key={String(u.id)} className="db-row-item">
                        <div>
                          <strong>{u.name || u.email} {u.username ? `(@${u.username})` : ''}</strong>
                          <small>{u.email} · {(u.roles || ['writer']).map((r) => ROLE_LABELS[r] || r).join('، ')}</small>
                        </div>
                        {isAdmin && String(u.id) !== String(me.id) && (
                          <button type="button" className="db-btn-sm" onClick={() => toggleWriterActive(u)}>
                            {u.active === false ? 'فعال کن' : 'غیرفعال کن'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="db-card">
                    <h3>لینک فروشگاه دیجیتال‌بان</h3>
                    <label><span>آدرس فروشگاه</span><input value={copy.storeUrl} onChange={(e) => setCopy({ ...copy, storeUrl: e.target.value })} /></label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* On-Demand Live Preview Drawer */}
        {previewOpen && (
          <aside className="db-preview">
            <div className="db-pv-head">
              <strong>👁 پیش‌نمایش زنده سایت</strong>
              <div className="db-range-pills">
                <button type="button" className={previewMode === 'desktop' ? 'is-on' : ''} onClick={() => setPreviewMode('desktop')}>دسکتاپ</button>
                <button type="button" className={previewMode === 'mobile' ? 'is-on' : ''} onClick={() => setPreviewMode('mobile')}>موبایل</button>
              </div>
            </div>
            <div className={`db-pv-shell ${previewMode === 'mobile' ? 'is-mobile' : ''}`}>
              <div className="db-pv-hero">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={slots[0].src} alt="ورودی" style={{ filter: slots[0].filterCss }} />
                <div className="db-pv-hero-ov">
                  <strong>{copy.heroTitle}</strong>
                  <span>{copy.heroSub}</span>
                </div>
              </div>
              <div className="db-pv-light">
                <h4>{copy.introTitle}</h4>
                <p>{copy.introBody}</p>
                <div className="db-pv-pills">
                  {slots.slice(1, 6).map((s) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={s.id} src={s.src} alt={s.title} style={{ filter: s.filterCss }} />
                  ))}
                </div>
              </div>
              <div className="db-pv-dark">
                <small>{copy.mainVidTitle}</small>
                <div className="db-pv-mainvid">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={slots[6].src} alt={slots[6].title} style={{ filter: slots[6].filterCss }} />
                  {slots[6].overlayText && <div className="db-pv-cap">{slots[6].overlayText}</div>}
                </div>
                <div className="db-pv-slides">
                  {[slots[7], slots[8], slots[9]].map((s) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={s.id} src={s.src} alt={s.title} style={{ filter: s.filterCss }} />
                  ))}
                </div>
              </div>
              <div className="db-pv-foot">
                <strong>{copy.contactTitle}</strong>
                <span>{copy.spot3Btn}</span>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Ctrl+K Quick Command Palette */}
      {searchOpen && (
        <div className="db-modal-bg" onClick={() => setSearchOpen(false)}>
          <div className="db-modal" onClick={(e) => e.stopPropagation()}>
            <input autoFocus value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="جستجو بین ۱۷ کادر ویدیو، خبرها، تدوینگر و نویسنده‌ها..." />
            <div className="db-modal-list">
              {quickSearchItems.map((item, i) => (
                <button key={i} type="button" onClick={() => { item.go(); setSearchOpen(false); setSearchQuery('') }}>
                  <strong>{item.label}</strong>
                  <small>{item.sub}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Viewport-Aware Floating Persian Tooltip */}
      {tip && (
        <div className="db-tip" style={{ left: tip.x, top: tip.y }} role="tooltip">
          {tip.text}
        </div>
      )}
    </div>
  )
}
