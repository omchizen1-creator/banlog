import type { EditorialPost } from './zones'

/**
 * Isolated development seed fixtures used strictly by `src/scripts/seed.ts`.
 * Never imported by runtime public queries (`src/lib/cms.ts`) so database errors
 * never silently render invented or demonstration content.
 */
export const SEED_EDITORIAL_FIXTURES: EditorialPost[] = [
  {
    id: 'seed-1',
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
  },
  {
    id: 'seed-2',
    title: 'پلی‌استیشن و آیندهٔ ری‌تریسینگ؛ نگاهی به جهش گرافیکی بازی‌های ۲۰۲۷',
    slug: 'playstation-raytracing-2027-future',
    zone: 'owl-tower',
    format: 'article',
    featured: true,
    excerpt: 'موتورهای بازی‌سازی چطور نورپردازی سینمایی را با نرخ ۶۰ فریم واقعی به کنسول‌ها می‌آورند؟',
    readingTime: 4,
    tags: ['گیمینگ', 'پلی‌استیشن', 'گرافیک'],
    publishedAt: '2026-12-17T14:30:00.000Z',
    authorName: 'تحریریه بان‌لاگ',
  },
  {
    id: 'seed-3',
    title: 'نقد و بررسی سینمای علمی‌تخیلی ۲۰۲۶: بازگشت جلوه‌های عملی در کنار Unreal Engine 5',
    slug: 'scifi-cinema-2026-practical-vs-ue5',
    zone: 'observatory',
    format: 'deep-analysis',
    featured: true,
    excerpt: 'چطور کارگردانان نسل جدید با ترکیب دکور واقعی و دیوارهای LED، حس ملموس سینمای کلاسیک را احیا کرده‌اند.',
    readingTime: 8,
    accentColor: '#3b82f6',
    tags: ['سینما', 'جلوه‌های ویژه', 'نقد'],
    publishedAt: '2026-12-12T15:00:00.000Z',
    authorName: 'بخش سینما بان‌لاگ',
  },
]
