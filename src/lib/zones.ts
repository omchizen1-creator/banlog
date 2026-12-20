export type ZoneId = 'owl-tower' | 'explorers-camp' | 'observatory' | 'artifact-vault'

export type ContentFormat = 'article' | 'video-feature' | 'short-reel' | 'deep-analysis' | 'gadget-review'

export interface StoreProductLink {
  enabled?: boolean | null
  productName?: string | null
  productPrice?: string | null
  productUrl?: string | null
}

export interface EditorialPost {
  id: string | number
  title: string
  slug: string
  zone: ZoneId
  format: ContentFormat
  featured?: boolean
  excerpt?: string | null
  heroImageUrl?: string | null
  heroImageAlt?: string | null
  videoUrl?: string | null
  videoDuration?: string | null
  readingTime?: number | null
  rating?: number | null
  accentColor?: string | null
  tags: string[]
  publishedAt?: string | null
  authorName?: string | null
  storeProduct?: StoreProductLink | null
}

export interface SiteConfig {
  siteName: string
  tagline: string
  brandEmerald: string
  brandAmber: string
  storeName: string
  storeUrl: string
  storeCtaLabel: string
  instagram: string
  youtube: string
  aparat: string
  telegram: string
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  siteName: 'بان‌لاگ',
  tagline: 'مجلهٔ ویدیومحور تکنولوژی، گیمینگ و سینما — از خانوادهٔ دیجیتال‌بان',
  brandEmerald: '#2dffb0',
  brandAmber: '#ffb35c',
  storeName: 'فروشگاه دیجیتال‌بان',
  storeUrl: 'https://digitalban.ir',
  storeCtaLabel: 'ورود به فروشگاه دیجیتال‌بان',
  instagram: 'https://instagram.com/digitalban.ir',
  youtube: 'https://youtube.com',
  aparat: 'https://aparat.com',
  telegram: 'https://t.me/digitalban',
}

export const ZONE_META: Record<
  ZoneId,
  {
    id: ZoneId
    faTitle: string
    faShort: string
    faCategory: string
    faDesc: string
    accent: string
    accentBg: string
  }
> = {
  'owl-tower': {
    id: 'owl-tower',
    faTitle: 'برج جغدها',
    faShort: 'خبر داغ',
    faCategory: 'اخبار تکنولوژی و دیجیتال',
    faDesc: 'داغ‌ترین خبرهای دنیای تکنولوژی، هوش مصنوعی و سخت‌افزار که با بال جغدها می‌رسند.',
    accent: '#2dffb0',
    accentBg: 'rgba(45, 255, 176, 0.14)',
  },
  'explorers-camp': {
    id: 'explorers-camp',
    faTitle: 'کمپ کاوشگران',
    faShort: 'تحلیل عمیق',
    faCategory: 'ویدیو و تحلیل‌های عمیق',
    faDesc: 'مستندهای ویدیویی، کالبدشکافی بازار دیجیتال و گزارش‌های عمیق تیم تحریریه بان‌لاگ.',
    accent: '#ffb35c',
    accentBg: 'rgba(255, 179, 92, 0.16)',
  },
  observatory: {
    id: 'observatory',
    faTitle: 'رصدخانهٔ متحرک',
    faShort: 'سینما و گیم',
    faCategory: 'گیمینگ، سینما و فرهنگ پاپ',
    faDesc: 'نقد بازی‌های نسل جدید، بررسی فیلم و سریال‌های روز و ریلزهای کوتاه هیجان‌انگیز.',
    accent: '#a78bfa',
    accentBg: 'rgba(167, 139, 250, 0.16)',
  },
  'artifact-vault': {
    id: 'artifact-vault',
    faTitle: 'خزانهٔ آرتیفکت‌ها',
    faShort: 'بررسی گجت',
    faCategory: 'بررسی تخصصی و راهنمای خرید',
    faDesc: 'تست واقعی گوشی، لپ‌تاپ، هدفون و گجت‌های دیجیتال؛ با لینک مستقیم به فروشگاه دیجیتال‌بان.',
    accent: '#38bdf8',
    accentBg: 'rgba(56, 189, 248, 0.16)',
  },
}

/** Rich fallback editorial items used only when the CMS database has not been seeded yet. */
export const FALLBACK_POSTS: EditorialPost[] = [
  {
    id: 'demo-1',
    title: 'نسل جدید تراشه‌های هوش مصنوعی؛ آیا لپ‌تاپ‌های ۲۰۲۶ واقعاً بی‌نیاز از شارژر می‌شوند؟',
    slug: 'ai-chips-2026-laptop-battery',
    zone: 'owl-tower',
    format: 'article',
    featured: true,
    excerpt: 'بررسی معماری ۳ نانومتری جدید و جهش ۴۰ درصدی بهره‌وری انرژی در لپ‌تاپ‌های فوق‌سبک امسال.',
    readingTime: 5,
    tags: ['تراشه', 'هوش مصنوعی', 'لپ‌تاپ'],
    publishedAt: '2026-12-18T10:00:00.000Z',
    authorName: 'تحریریه بان‌لاگ',
    storeProduct: {
      enabled: true,
      productName: 'لپ‌تاپ‌های نسل جدید در دیجیتال‌بان',
      productUrl: 'https://digitalban.ir',
    },
  },
  {
    id: 'demo-2',
    title: 'پلی‌استیشن و آیندهٔ ری‌تریسینگ؛ نگاهی به جهش گرافیکی بازی‌های ۲۰۲۷',
    slug: 'playstation-raytracing-2027-future',
    zone: 'owl-tower',
    format: 'article',
    excerpt: 'موتورهای بازی‌سازی چطور نورپردازی سینمایی را با نرخ ۶۰ فریم واقعی به کنسول‌ها می‌آورند؟',
    readingTime: 4,
    tags: ['گیمینگ', 'پلی‌استیشن', 'گرافیک'],
    publishedAt: '2026-12-17T14:30:00.000Z',
    authorName: 'تحریریه بان‌لاگ',
  },
  {
    id: 'demo-3',
    title: 'جنگ دوربین‌های موبایل در شب؛ سنسور ۱ اینچی یا پردازش عصبی؟',
    slug: 'night-camera-war-1inch-vs-ai',
    zone: 'owl-tower',
    format: 'article',
    excerpt: 'مقایسهٔ میدانی پرچمداران عکاسی موبایل در نور کم و نقش هوش مصنوعی در ثبت جزئیات واقعی.',
    readingTime: 6,
    tags: ['موبایل', 'دوربین', 'عکاسی'],
    publishedAt: '2026-12-16T09:00:00.000Z',
    authorName: 'تحریریه بان‌لاگ',
  },
  {
    id: 'demo-4',
    title: 'کالبدشکافی نمایشگرهای Tandem OLED: چرا آیندهٔ تبلت و مانیتور گیمینگ تغییر کرد؟',
    slug: 'tandem-oled-deep-dive',
    zone: 'explorers-camp',
    format: 'video-feature',
    featured: true,
    excerpt: 'در این ویدیوی تحلیلی، لایه‌به‌لایه به سراغ فناوری دوگانهٔ OLED می‌رویم و روشنایی، عمر پنل و دقت رنگ آن را زیر ذره‌بین می‌بریم.',
    videoDuration: '08:42',
    readingTime: 9,
    accentColor: '#2dffb0',
    tags: ['نمایشگر', 'OLED', 'تحلیل عمیق'],
    publishedAt: '2026-12-15T16:00:00.000Z',
    authorName: 'استودیو ویدیو بان‌لاگ',
    storeProduct: {
      enabled: true,
      productName: 'مانیتورها و تبلت‌های OLED در دیجیتال‌بان',
      productUrl: 'https://digitalban.ir',
    },
  },
  {
    id: 'demo-5',
    title: 'چرا گیمرها دوباره عاشق هندهلدها شدند؟ از استیم دک تا نسل جدید کنسول‌های دستی',
    slug: 'handheld-gaming-renaissance',
    zone: 'explorers-camp',
    format: 'video-feature',
    featured: true,
    excerpt: 'گزارش ویدیویی کامل دربارهٔ بازگشت کنسول‌های دستی و اینکه کدام مدل برای بازار ایران ارزش خرید بالاتری دارد.',
    videoDuration: '11:15',
    readingTime: 11,
    accentColor: '#ffb35c',
    tags: ['گیمینگ', 'کنسول دستی', 'مستند'],
    publishedAt: '2026-12-14T18:00:00.000Z',
    authorName: 'استودیو ویدیو بان‌لاگ',
    storeProduct: {
      enabled: true,
      productName: 'کنسول‌های دستی در دیجیتال‌بان',
      productUrl: 'https://digitalban.ir',
    },
  },
  {
    id: 'demo-6',
    title: 'انقلاب صدای فضایی در هدفون‌های بی‌سیم؛ تبلیغ یا واقعیت شنیداری؟',
    slug: 'spatial-audio-wireless-analysis',
    zone: 'explorers-camp',
    format: 'video-feature',
    featured: true,
    excerpt: 'آزمایش آکوستیک و بررسی کدک‌های جدید بلوتوث برای علاقه‌مندان به موسیقی، سینما و گیم.',
    videoDuration: '06:54',
    readingTime: 7,
    accentColor: '#38bdf8',
    tags: ['صدا', 'هدفون', 'تحلیل'],
    publishedAt: '2026-12-13T12:00:00.000Z',
    authorName: 'استودیو ویدیو بان‌لاگ',
  },
  {
    id: 'demo-7',
    title: 'آنباکس سریع: کیبورد مکانیکال سایلنتی که صدای کلیکش اعتیادآور است',
    slug: 'reel-silent-mechanical-keyboard',
    zone: 'observatory',
    format: 'short-reel',
    excerpt: 'تست صدای ۶۰ ثانیه‌ای سوییچ‌های خطی جدید در نورپردازی استودیویی بان‌لاگ.',
    videoDuration: '00:58',
    readingTime: 1,
    accentColor: '#2dffb0',
    tags: ['ریلز', 'کیبورد', 'گیمینگ'],
    publishedAt: '2026-12-18T19:00:00.000Z',
    authorName: 'تیم ویدیو دیجیتال‌بان',
    storeProduct: {
      enabled: true,
      productName: 'کیبوردهای مکانیکال در دیجیتال‌بان',
      productUrl: 'https://digitalban.ir',
    },
  },
  {
    id: 'demo-8',
    title: '۳ ترفند سینمایی برای تنظیم رنگ مانیتور قبل از تماشای فیلم‌های ۴K HDR',
    slug: 'reel-4k-hdr-monitor-calibration',
    zone: 'observatory',
    format: 'short-reel',
    excerpt: 'در کمتر از یک دقیقه تصویر مانیتورتان را از حالت کارخانه‌ای به کیفیت سینمایی برسانید.',
    videoDuration: '00:49',
    readingTime: 1,
    accentColor: '#a78bfa',
    tags: ['ریلز', 'سینما', 'مانیتور'],
    publishedAt: '2026-12-17T20:00:00.000Z',
    authorName: 'تیم ویدیو دیجیتال‌بان',
  },
  {
    id: 'demo-9',
    title: 'این ماوس ۴۵ گرمی چرا بین پلیرهای حرفه‌ای ترند شده؟',
    slug: 'reel-ultralight-45g-gaming-mouse',
    zone: 'observatory',
    format: 'short-reel',
    excerpt: 'نگاه نزدیک به سنسور ۸۰۰۰ هرتز و اسکیت‌های PTFE روی پد کنترلی.',
    videoDuration: '00:54',
    readingTime: 1,
    accentColor: '#ffb35c',
    tags: ['ریلز', 'ماوس گیمینگ', 'ای‌اسپورت'],
    publishedAt: '2026-12-16T21:00:00.000Z',
    authorName: 'تیم ویدیو دیجیتال‌بان',
    storeProduct: {
      enabled: true,
      productName: 'ماوس‌های گیمینگ در دیجیتال‌بان',
      productUrl: 'https://digitalban.ir',
    },
  },
  {
    id: 'demo-10',
    title: 'نقد و بررسی سینمای علمی‌تخیلی ۲۰۲۶: بازگشت جلوه‌های عملی در کنار Unreal Engine 5',
    slug: 'scifi-cinema-2026-practical-vs-ue5',
    zone: 'observatory',
    format: 'deep-analysis',
    featured: true,
    excerpt: 'چطور کارگردانان نسل جدید با ترکیب دکور واقعی و دیوارهای LED، حس ملموس سینمای کلاسیک را احیا کرده‌اند.',
    rating: 9.2,
    readingTime: 8,
    accentColor: '#a78bfa',
    tags: ['سینما', 'جلوه‌های ویژه', 'نقد'],
    publishedAt: '2026-12-12T15:00:00.000Z',
    authorName: 'بخش سینما بان‌لاگ',
  },
  {
    id: 'demo-11',
    title: 'بررسی تخصصی هدفون پرچمدار حذف نویز: ۳۰ روز زندگی واقعی در مترو، کافه و استودیو',
    slug: 'flagship-anc-headphone-30-days-review',
    zone: 'artifact-vault',
    format: 'gadget-review',
    featured: true,
    excerpt: 'تست کامل ANC، کیفیت مکالمه در باد، راحتی استفاده طولانی‌مدت و مقایسهٔ ارزش خرید در بازار ایران.',
    rating: 9.1,
    readingTime: 10,
    accentColor: '#38bdf8',
    tags: ['بررسی گجت', 'هدفون', 'ANC'],
    publishedAt: '2026-12-11T11:00:00.000Z',
    authorName: 'تحریریهٔ تحلیل فناوری بان‌لاگ',
    storeProduct: {
      enabled: true,
      productName: 'مشاهده و خرید هدفون‌های پرچمدار در دیجیتال‌بان',
      productPrice: 'موجود با گارانتی اصلی',
      productUrl: 'https://digitalban.ir',
    },
  },
  {
    id: 'demo-12',
    title: 'بررسی ساعت هوشمند اولترا در سفر کوهستان: GPS دوفرکانسه و باتری واقعی چقدر دوام می‌آورد؟',
    slug: 'ultra-smartwatch-mountain-review',
    zone: 'artifact-vault',
    format: 'gadget-review',
    featured: true,
    excerpt: 'آزمون عملی سنسورهای سلامت، مقاومت بدنهٔ تیتانیومی و دقت ردیابی مسیر در شرایط سخت.',
    rating: 8.8,
    readingTime: 7,
    accentColor: '#2dffb0',
    tags: ['ساعت هوشمند', 'بررسی گجت', 'پوشیدنی'],
    publishedAt: '2026-12-10T10:00:00.000Z',
    authorName: 'تحریریهٔ تحلیل فناوری بان‌لاگ',
    storeProduct: {
      enabled: true,
      productName: 'ساعت‌های هوشمند در فروشگاه دیجیتال‌بان',
      productPrice: 'ارسال سریع + ویدیو بررسی',
      productUrl: 'https://digitalban.ir',
    },
  },
]
