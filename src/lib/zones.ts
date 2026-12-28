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
    faCategory: 'بررسی تخصصی و تحلیل محصول',
    faDesc: 'بررسی تحریریه‌ای گوشی، لپ‌تاپ، هدفون و گجت‌های دیجیتال؛ با لینک اختیاری به فروشگاه دیجیتال‌بان.',
    accent: '#38bdf8',
    accentBg: 'rgba(56, 189, 248, 0.16)',
  },
}

