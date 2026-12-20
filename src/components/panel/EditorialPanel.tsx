'use client'

import { useCallback, useEffect, useState } from 'react'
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

const ZONE_LABELS: Record<string, string> = {
  'owl-tower': 'تکنولوژی و خبر داغ',
  'explorers-camp': 'تحلیل عمیق',
  observatory: 'سینما و گیمینگ',
  'artifact-vault': 'بررسی تخصصی گجت',
}

const FORMAT_LABELS: Record<string, string> = {
  article: 'خبر / مقاله',
  'video-feature': 'ویدیوی ویژه (کاروسل)',
  'short-reel': 'ریلز عمودی ۹:۱۶',
  'deep-analysis': 'تحلیل عمیق',
  'gadget-review': 'بررسی گجت',
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'مدیر کل',
  editor: 'سردبیر / ویراستار',
  writer: 'نویسنده',
}

const SPECIALTY_LABELS: Record<string, string> = {
  tech: 'تکنولوژی و اخبار دیجیتال',
  gaming: 'گیمینگ و کنسول',
  cinema: 'سینما و سریال',
  gadgets: 'بررسی تخصصی گجت',
}

/**
 * Independent Persian RTL Editorial Control Panel (/panel) for BANLOG.
 * 100% isolated from digitalban.ir, wired directly to Payload CMS 3 REST APIs,
 * with interactive Persian tooltips on every single tool, field, and button.
 */
export function EditorialPanel() {
  const [me, setMe] = useState<StaffUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'posts' | 'writers' | 'media' | 'messages'>('posts')
  const [notice, setNotice] = useState<string>('')

  // Login form state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPass, setLoginPass] = useState('')
  const [loginErr, setLoginErr] = useState('')

  // Live CMS lists
  const [posts, setPosts] = useState<EditorialPost[]>([])
  const [writers, setWriters] = useState<StaffUser[]>([])
  const [messages, setMessages] = useState<InboxMessage[]>([])

  // New Post Composer state
  const [pTitle, setPTitle] = useState('')
  const [pZone, setPZone] = useState('owl-tower')
  const [pFormat, setPFormat] = useState('article')
  const [pExcerpt, setPExcerpt] = useState('')
  const [pVideoUrl, setPVideoUrl] = useState('')
  const [pDuration, setPDuration] = useState('03:20')
  const [pRating, setPRating] = useState('9.0')
  const [pStoreName, setPStoreName] = useState('')
  const [pStoreUrl, setPStoreUrl] = useState('')
  const [pPublish, setPPublish] = useState(false)

  // New Writer state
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
    const isAdminOrEditor = me?.roles?.includes('admin') || me?.roles?.includes('editor')
    const res = await fetch('/api/posts', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: pTitle,
        zone: pZone,
        format: pFormat,
        excerpt: pExcerpt,
        videoUrl: pVideoUrl || undefined,
        videoDuration: pDuration || undefined,
        rating: pRating ? Number(pRating) : undefined,
        workflow: pPublish && isAdminOrEditor ? 'approved' : 'review',
        _status: pPublish && isAdminOrEditor ? 'published' : 'draft',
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
    setPVideoUrl('')
    setPStoreName('')
    setPStoreUrl('')
    flash(pPublish && isAdminOrEditor ? '✓ مطلب با موفقیت منتشر شد.' : '✓ پیش‌نویس برای بازبینی سردبیر ثبت شد.')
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
      flash('ساخت نویسندهٔ جدید فقط برای مدیر کل مجاز است یا ایمیل/نام کاربری تکراری است.')
      return
    }
    setWName('')
    setWUsername('')
    setWEmail('')
    setWPassword('')
    flash('✓ حساب نویسندهٔ جدید با موفقیت ساخته شد.')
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
      flash(u.active === false ? '✓ حساب نویسنده فعال شد.' : '✓ دسترسی نویسنده موقتاً مسدود شد.')
      await refreshData()
    }
  }

  if (loading) {
    return (
      <div className="bp-shell">
        <div className="bp-center">در حال اتصال به کنترل‌پنل مستقل بان‌لاگ…</div>
      </div>
    )
  }

  if (!me) {
    return (
      <div className="bp-shell">
        <div className="bp-login">
          <div className="bp-kicker">کنترل‌پنل اختصاصی تحریریه · کاملاً جدا از فروشگاه دیجیتال‌بان</div>
          <h1>ورود به میز کار بان‌لاگ</h1>
          <p>نویسندگان، ویراستاران و مدیر کل با نام کاربری و رمز اختصاصی وارد می‌شوند.</p>
          <form onSubmit={handleLogin} className="bp-form">
            <label data-tip="ایمیل سازمانی ثبت‌شده توسط مدیر کل بان‌لاگ">
              <span>ایمیل</span>
              <input type="email" dir="ltr" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="editor@banlog.ir" />
            </label>
            <label data-tip="رمز عبور اختصاصی پنل تحریریه">
              <span>رمز عبور</span>
              <input type="password" dir="ltr" required value={loginPass} onChange={(e) => setLoginPass(e.target.value)} placeholder="••••••••" />
            </label>
            {loginErr && <div className="bp-err">{loginErr}</div>}
            <button type="submit" className="bp-btn bp-btn--primary" data-tip="ورود امن به میز کار تحریریه بان‌لاگ">
              ورود به پنل تحریریه
            </button>
          </form>
          <div className="bp-foot-links">
            <Link href="/admin" data-tip="باز کردن پنل فنی کامل Payload CMS برای تنظیمات عمیق و ساخت اولین مدیر">
              پنل پیشرفتهٔ Payload (/admin) ↗
            </Link>
            <Link href="/" data-tip="بازگشت به صفحهٔ اصلی مجلهٔ بان‌لاگ">
              ← بازگشت به سایت
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const isAdmin = Boolean(me.roles?.includes('admin'))
  const canPublish = Boolean(isAdmin || me.roles?.includes('editor'))

  return (
    <div className="bp-shell" dir="rtl">
      <header className="bp-top">
        <div className="bp-brand">
          <span className="bp-dot" />
          <strong>کنترل‌پنل تحریریهٔ بان‌لاگ</strong>
          <small>{me.name || me.email} · {me.roles?.map((r) => ROLE_LABELS[r] || r).join(' / ')}</small>
        </div>
        <div className="bp-actions">
          <Link href="/" className="bp-btn" data-tip="مشاهدهٔ زندهٔ صفحهٔ اصلی بان‌لاگ">نمایش سایت ↗</Link>
          <Link href="/admin" className="bp-btn" data-tip="ورود به پنل فنی کامل Payload CMS برای ویرایشگر پیشرفته و فایل‌ها">پنل کامل /admin</Link>
          <button onClick={handleLogout} className="bp-btn" data-tip="خروج امن از حساب کاربری فعلی">خروج</button>
        </div>
      </header>

      {notice && <div className="bp-toast">{notice}</div>}

      <div className="bp-layout">
        <aside className="bp-nav">
          <button className={tab === 'posts' ? 'curr' : ''} onClick={() => setTab('posts')} data-tip="ثبت خبر جدید، نقد گیم و سینما، ویدیوی ویژه، ریلز ۹:۱۶ و اتصال کالا به دیجیتال‌بان">
            انتشار و مدیریت مطالب ({posts.length})
          </button>
          <button className={tab === 'writers' ? 'curr' : ''} onClick={() => setTab('writers')} data-tip="افزودن نویسندهٔ جدید، تعیین نام کاربری و نقش (مدیر / سردبیر / نویسنده) و مسدودسازی دسترسی">
            نویسندگان و دسترسی‌ها ({writers.length})
          </button>
          <button className={tab === 'media' ? 'curr' : ''} onClick={() => setTab('media')} data-tip="مدیریت کادرهای تصویری و ویدیویی صفحهٔ اصلی تا هیچ کادری خالی نماند">
            کادرهای رسانه و ویدیو
          </button>
          <button className={tab === 'messages' ? 'curr' : ''} onClick={() => setTab('messages')} data-tip="پیام‌های ارسال‌شده از فرم تماس پایین صفحهٔ اصلی بان‌لاگ">
            پیام‌های مخاطبان ({messages.length})
          </button>
        </aside>

        <main className="bp-main">
          {tab === 'posts' && (
            <div className="bp-grid-2">
              <form onSubmit={handleCreatePost} className="bp-card">
                <h2>ثبت مطلب یا ویدیوی جدید</h2>
                <label data-tip="تیتر کوتاه و دقیق خبر، نقد یا ویدیو (بین ۶ تا ۱۲ کلمه)">
                  <span>عنوان مطلب</span>
                  <input required value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="مثلاً: کالبدشکافی نمایشگرهای Tandem OLED" />
                </label>
                <div className="bp-row">
                  <label data-tip="بخش نمایش در سایت: تکنولوژی، تحلیل عمیق، سینما/گیم یا بررسی گجت">
                    <span>دسته‌بندی</span>
                    <select value={pZone} onChange={(e) => setPZone(e.target.value)}>
                      {Object.entries(ZONE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </label>
                  <label data-tip="قالب نمایش: ویدیوی ویژه در کاروسل افقی، ریلز در جدول ۹:۱۶ و بررسی در اسپات‌لایت">
                    <span>قالب نمایش</span>
                    <select value={pFormat} onChange={(e) => setPFormat(e.target.value)}>
                      {Object.entries(FORMAT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </label>
                </div>
                <label data-tip="لید ۱ تا ۲ خطی که زیر تیتر کارت و در نتایج جست‌وجو نمایش داده می‌شود">
                  <span>خلاصهٔ کوتاه</span>
                  <textarea rows={3} value={pExcerpt} onChange={(e) => setPExcerpt(e.target.value)} placeholder="توضیح کوتاه و جذاب دربارهٔ این مطلب…" />
                </label>
                <div className="bp-row">
                  <label data-tip="لینک مستقیم فایل MP4/WebM یا ویدیوی آپارات/یوتیوب برای پخش تمام‌صفحه">
                    <span>لینک ویدیو (اختیاری)</span>
                    <input dir="ltr" value={pVideoUrl} onChange={(e) => setPVideoUrl(e.target.value)} placeholder="https://..." />
                  </label>
                  <label data-tip="مدت‌زمان ویدیو روی خط‌زمان کاروسل (مثلاً 03:20)">
                    <span>مدت ویدیو</span>
                    <input dir="ltr" value={pDuration} onChange={(e) => setPDuration(e.target.value)} placeholder="03:20" />
                  </label>
                  <label data-tip="امتیاز تخصصی تحریریهٔ بان‌لاگ از ۰ تا ۱۰">
                    <span>امتیاز از ۱۰</span>
                    <input dir="ltr" type="number" step="0.1" min="0" max="10" value={pRating} onChange={(e) => setPRating(e.target.value)} />
                  </label>
                </div>
                <div className="bp-row">
                  <label data-tip="نام کالای مرتبط در فروشگاه دیجیتال‌بان جهت نمایش کارت خرید زیر بررسی">
                    <span>نام محصول در دیجیتال‌بان</span>
                    <input value={pStoreName} onChange={(e) => setPStoreName(e.target.value)} placeholder="مثلاً: هدفون پرچمدار سونی" />
                  </label>
                  <label data-tip="لینک مستقیم صفحهٔ خرید این محصول در digitalban.ir">
                    <span>لینک خرید digitalban.ir</span>
                    <input dir="ltr" value={pStoreUrl} onChange={(e) => setPStoreUrl(e.target.value)} placeholder="https://digitalban.ir/..." />
                  </label>
                </div>
                {canPublish && (
                  <label className="bp-check" data-tip="با فعال کردن این تیک مطلب فوراً روی سایت منتشر می‌شود؛ در غیر این صورت به‌عنوان پیش‌نویس ذخیره می‌شود">
                    <input type="checkbox" checked={pPublish} onChange={(e) => setPPublish(e.target.checked)} />
                    <span>انتشار فوری روی صفحهٔ اصلی (ویژهٔ سردبیر و مدیر کل)</span>
                  </label>
                )}
                <button type="submit" className="bp-btn bp-btn--primary" data-tip="ذخیرهٔ این مطلب در دیتابیس مستقل بان‌لاگ">
                  {pPublish && canPublish ? 'انتشار فوری مطلب' : 'ثبت پیش‌نویس برای بازبینی'}
                </button>
              </form>

              <div className="bp-card">
                <h2>آخرین مطالب تحریریه</h2>
                <div className="bp-list">
                  {posts.map((p) => (
                    <div key={String(p.id)} className="bp-item">
                      <div>
                        <strong>{p.title}</strong>
                        <small>{ZONE_LABELS[p.zone] || p.zone} · {FORMAT_LABELS[p.format] || p.format}</small>
                      </div>
                      <span className={`bp-badge ${p._status === 'published' ? 'is-pub' : ''}`} data-tip={p._status === 'published' ? 'منتشرشده و قابل مشاهده برای عموم' : 'پیش‌نویس داخلی؛ فقط تحریریه می‌بیند'}>
                        {p._status === 'published' ? 'منتشرشده' : 'پیش‌نویس'}
                      </span>
                    </div>
                  ))}
                  {posts.length === 0 && <div className="bp-empty">هنوز مطلبی ثبت نشده است.</div>}
                </div>
              </div>
            </div>
          )}

          {tab === 'writers' && (
            <div className="bp-grid-2">
              <form onSubmit={handleCreateWriter} className="bp-card">
                <h2>افزودن نویسنده و اعطای دسترسی</h2>
                <label data-tip="نام کامل نویسنده برای نمایش بالای مقالات منتشرشده">
                  <span>نام و نام خانوادگی</span>
                  <input required value={wName} onChange={(e) => setWName(e.target.value)} placeholder="مثلاً: آرش کاظمی" />
                </label>
                <div className="bp-row">
                  <label data-tip="شناسهٔ یکتای انگلیسی نویسنده برای مدیریت سریع‌تر در تیم">
                    <span>نام کاربری (اختیاری)</span>
                    <input dir="ltr" value={wUsername} onChange={(e) => setWUsername(e.target.value)} placeholder="arash-gaming" />
                  </label>
                  <label data-tip="ایمیل ورود نویسنده به کنترل‌پنل مستقل بان‌لاگ">
                    <span>ایمیل ورود</span>
                    <input type="email" dir="ltr" required value={wEmail} onChange={(e) => setWEmail(e.target.value)} placeholder="arash@banlog.ir" />
                  </label>
                </div>
                <label data-tip="رمز عبور اولیه که در اختیار نویسنده قرار می‌دهید (حداقل ۸ کاراکتر)">
                  <span>رمز عبور اولیه</span>
                  <input type="password" dir="ltr" required minLength={8} value={wPassword} onChange={(e) => setWPassword(e.target.value)} placeholder="حداقل ۸ کاراکتر" />
                </label>
                <div className="bp-row">
                  <label data-tip="نویسنده: فقط ثبت پیش‌نویس | سردبیر: بازبینی و انتشار | مدیر کل: دسترسی کامل و ساخت نویسنده">
                    <span>سطح دسترسی (نقش)</span>
                    <select value={wRole} onChange={(e) => setWRole(e.target.value as 'writer' | 'editor' | 'admin')}>
                      <option value="writer">نویسنده (ثبت پیش‌نویس)</option>
                      <option value="editor">سردبیر / ویراستار (انتشار)</option>
                      <option value="admin">مدیر کل (دسترسی کامل)</option>
                    </select>
                  </label>
                  <label data-tip="میز تخصصی فعالیت این نویسنده در تحریریهٔ بان‌لاگ">
                    <span>حوزهٔ تخصصی</span>
                    <select value={wSpec} onChange={(e) => setWSpec(e.target.value)}>
                      {Object.entries(SPECIALTY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </label>
                </div>
                <button type="submit" className="bp-btn bp-btn--primary" disabled={!isAdmin} data-tip={isAdmin ? 'ساخت فوری حساب کاربری برای این نویسنده' : 'فقط مدیر کل می‌تواند نویسندهٔ جدید اضافه کند'}>
                  ساخت حساب نویسنده
                </button>
              </form>

              <div className="bp-card">
                <h2>اعضای تحریریه ({writers.length})</h2>
                <div className="bp-list">
                  {writers.map((u) => (
                    <div key={String(u.id)} className="bp-item">
                      <div>
                        <strong>{u.name || u.email} {u.username ? `(@${u.username})` : ''}</strong>
                        <small>{u.email} · {u.roles?.map((r) => ROLE_LABELS[r] || r).join('، ')}</small>
                      </div>
                      {isAdmin && u.id !== me.id && (
                        <button
                          type="button"
                          onClick={() => toggleWriterActive(u)}
                          className="bp-btn"
                          data-tip={u.active === false ? 'فعال‌سازی مجدد ورود این نویسنده به پنل' : 'مسدودسازی فوری ورود بدون حذف مقالات قبلی'}
                        >
                          {u.active === false ? 'فعال کن' : 'مسدود کن'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'media' && (
            <div className="bp-card">
              <h2>وضعیت کادرهای تصویری و ویدیویی صفحهٔ اصلی</h2>
              <p className="bp-muted">تمامی کادرهای صفحهٔ اصلی با تصاویر اختصاصی باکیفیت پر شده‌اند و از طریق بخش «رسانه‌ها» در <Link href="/admin/collections/media">/admin/collections/media</Link> می‌توانید فایل ویدیو (MP4/WebM) یا عکس جدید جایگزین کنید.</p>
              <div className="bp-media-grid">
                {[
                  { title: 'کاور نمایشگر OLED', src: '/assets/editorial/oled.webp', slot: 'اسلاید ۱ آثار برگزیده + کپسول ۲' },
                  { title: 'گزارش کنسول‌های دستی', src: '/assets/editorial/handheld.webp', slot: 'اسلاید ۲ آثار برگزیده + ریلز ۲' },
                  { title: 'اسپات‌لایت سینما (لنز آنامورفیک)', src: '/assets/editorial/cinema.webp', slot: 'اسپات‌لایت ۲ (سینما) + کپسول ۵' },
                  { title: 'خزانهٔ گجت (هدفون پرچمدار)', src: '/assets/editorial/headphones.webp', slot: 'اسپات‌لایت ۳ (گجت) + اسلاید ۳' },
                  { title: 'رصدخانه گیمینگ (کنترلر)', src: '/assets/editorial/controller.webp', slot: 'اسپات‌لایت ۱ (گیمینگ) + ریلز ۱' },
                  { title: 'دروازه و تالار جغد', src: '/assets/editorial/cathedral.webp', slot: 'کپسول ۱ + ریلز ۳ + پشت‌پرده' },
                ].map((m) => (
                  <div key={m.title} className="bp-media-card" data-tip={`جایگاه نمایش: ${m.slot}`}>
                    <img src={m.src} alt={m.title} />
                    <strong>{m.title}</strong>
                    <small>{m.slot}</small>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'messages' && (
            <div className="bp-card">
              <h2>پیام‌های دریافتی از فرم تماس صفحهٔ اصلی</h2>
              <div className="bp-list">
                {messages.map((m) => (
                  <div key={String(m.id)} className="bp-item bp-item--col">
                    <div className="bp-item-head">
                      <strong>{m.name}</strong>
                      <small dir="ltr">{m.email}</small>
                    </div>
                    <p>{m.message}</p>
                  </div>
                ))}
                {messages.length === 0 && <div className="bp-empty">هنوز پیامی ثبت نشده است.</div>}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
