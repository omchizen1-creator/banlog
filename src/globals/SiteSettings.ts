import type { GlobalConfig } from 'payload'
import { anyone, isAdmin } from '../access/roles'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: { fa: 'تنظیمات بان‌لاگ و اتصال فروشگاه', en: 'Site Settings & Store Link' },
  access: {
    read: anyone,
    update: isAdmin,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { fa: 'هویت برند', en: 'Brand Identity' },
          fields: [
            { name: 'siteName', type: 'text', defaultValue: 'بان‌لاگ', label: { fa: 'نام مجله', en: 'Magazine Name' } },
            {
              name: 'tagline',
              type: 'text',
              defaultValue: 'مجلهٔ ویدیومحور تکنولوژی، گیمینگ و سینما — از خانوادهٔ دیجیتال‌بان',
              label: { fa: 'شعار', en: 'Tagline' },
            },
            { name: 'brandEmerald', type: 'text', defaultValue: '#2dffb0', label: { fa: 'رنگ اصلی (زمردی)', en: 'Primary Accent' } },
            { name: 'brandAmber', type: 'text', defaultValue: '#ffb35c', label: { fa: 'رنگ مکمل (کهربایی)', en: 'Secondary Accent' } },
          ],
        },
        {
          label: { fa: 'اتصال به فروشگاه دیجیتال‌بان', en: 'Digitalban Store Link' },
          fields: [
            { name: 'storeName', type: 'text', defaultValue: 'فروشگاه دیجیتال‌بان', label: { fa: 'نام فروشگاه', en: 'Store Name' } },
            { name: 'storeUrl', type: 'text', defaultValue: 'https://digitalban.ir', label: { fa: 'آدرس فروشگاه', en: 'Store URL' } },
            {
              name: 'storeCtaLabel',
              type: 'text',
              defaultValue: 'ورود به فروشگاه دیجیتال‌بان',
              label: { fa: 'متن دکمهٔ فروشگاه', en: 'Store CTA Label' },
            },
          ],
        },
        {
          label: { fa: 'شبکه‌های اجتماعی', en: 'Social Links' },
          fields: [
            { name: 'instagram', type: 'text', defaultValue: 'https://instagram.com/digitalban.ir', label: { fa: 'اینستاگرام', en: 'Instagram' } },
            { name: 'youtube', type: 'text', defaultValue: 'https://youtube.com', label: { fa: 'یوتیوب', en: 'YouTube' } },
            { name: 'aparat', type: 'text', defaultValue: 'https://aparat.com', label: { fa: 'آپارات', en: 'Aparat' } },
            { name: 'telegram', type: 'text', defaultValue: 'https://t.me/digitalban', label: { fa: 'تلگرام', en: 'Telegram' } },
          ],
        },
      ],
    },
  ],
}
