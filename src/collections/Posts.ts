import type { CollectionConfig, Where } from 'payload'
import { editorFieldOnly, hasRole, isStaff } from '../access/roles'

/** Persian-safe slug: keeps letters/digits of any script. */
export const slugify = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]+/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

export const ZONES = [
  { value: 'owl-tower', label: { fa: 'برج جغدها — خبر داغ', en: 'Owl Tower — Hot News' } },
  { value: 'explorers-camp', label: { fa: 'کمپ کاوشگران — تحلیل عمیق', en: "Explorer's Camp — Deep Analysis" } },
  { value: 'observatory', label: { fa: 'رصدخانهٔ متحرک — سینما و گیم', en: 'Observatory — Cinema & Games' } },
  { value: 'artifact-vault', label: { fa: 'خزانهٔ آرتیفکت‌ها — بررسی گجت', en: 'Artifact Vault — Gadget Reviews' } },
] as const

export type ZoneSlug = (typeof ZONES)[number]['value']

export const FORMATS = [
  { value: 'article', label: { fa: 'خبر / مقاله', en: 'News / Article' } },
  { value: 'video-feature', label: { fa: 'ویدیوی ویژه (شوریل / کاروسل)', en: 'Video Feature' } },
  { value: 'short-reel', label: { fa: 'ریلز عمودی کوتاه (۹:۱۶)', en: 'Short Vertical Reel' } },
  { value: 'deep-analysis', label: { fa: 'تحلیل عمیق', en: 'Deep Analysis' } },
  { value: 'gadget-review', label: { fa: 'بررسی تخصصی گجت', en: 'Gadget Review' } },
] as const

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: { fa: 'نوشته', en: 'Post' }, plural: { fa: 'نوشته‌ها', en: 'Posts' } },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'zone', 'format', 'workflow', 'author', '_status', 'updatedAt'],
    description: {
      fa: 'مرکز تولید و انتشار خبر، نقد، تحلیل عمیق، ویدیوی ویژه و ریلزهای کوتاه بان‌لاگ. نویسندگان پیش‌نویس ثبت می‌کنند و سردبیر منتشر می‌کند.',
      en: 'Editorial publishing desk for BANLOG articles, videos, reels, and gadget reviews.',
    },
  },
  versions: { drafts: true, maxPerDoc: 30 },
  access: {
    read: ({ req: { user } }) => {
      if (hasRole(user as never, 'admin', 'editor')) return true
      if (hasRole(user as never, 'writer')) {
        const query: Where = { or: [{ _status: { equals: 'published' } }, { author: { equals: user!.id } }] }
        return query
      }
      const pub: Where = { _status: { equals: 'published' } }
      return pub
    },
    create: isStaff,
    update: ({ req: { user } }) => {
      if (hasRole(user as never, 'admin', 'editor')) return true
      if (hasRole(user as never, 'writer')) return { author: { equals: user!.id } }
      return false
    },
    delete: ({ req: { user } }) => {
      if (hasRole(user as never, 'admin', 'editor')) return true
      if (hasRole(user as never, 'writer')) {
        const query: Where = { and: [{ author: { equals: user!.id } }, { _status: { equals: 'draft' } }] }
        return query
      }
      return false
    },
  },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        const user = req.user
        if (operation === 'create' && user && !data.author) data.author = user.id
        // Writers can never publish — they hand off to an editor via the workflow field.
        if (hasRole(user as never, 'writer') && !hasRole(user as never, 'admin', 'editor')) {
          data._status = 'draft'
        }
        if (data._status === 'published' && !data.publishedAt) data.publishedAt = new Date().toISOString()
        if (data.title && !data.slug) data.slug = slugify(data.title)
        return data
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: { fa: 'عنوان مطلب', en: 'Title' },
      admin: {
        description: {
          fa: 'تیتر اصلی خبر یا ویدیو — کوتاه، دقیق و جذاب بنویسید (بهترین طول: بین ۶ تا ۱۲ کلمه).',
          en: 'Primary editorial headline.',
        },
      },
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      label: { fa: 'نامک (آدرس URL)', en: 'Slug' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'اگر خالی بگذارید به‌طور خودکار از روی عنوان ساخته می‌شود. در آدرس /news/... استفاده می‌شود.',
          en: 'Leave empty to derive from title.',
        },
      },
      hooks: { beforeValidate: [({ value }) => (typeof value === 'string' && value ? slugify(value) : value)] },
    },
    {
      name: 'zone',
      type: 'select',
      required: true,
      defaultValue: 'owl-tower',
      label: { fa: 'دسته‌بندی (بخش سایت)', en: 'Editorial Zone' },
      options: [...ZONES],
      admin: {
        position: 'sidebar',
        description: {
          fa: 'مشخص می‌کند این مطلب در کدام بخش صفحهٔ اصلی (اخبار داغ، تحلیل عمیق، گیم و سینما یا بررسی گجت) نمایش داده شود.',
          en: 'Determines which editorial zone features this post.',
        },
      },
    },
    {
      name: 'format',
      type: 'select',
      required: true,
      defaultValue: 'article',
      label: { fa: 'قالب نمایش محتوا', en: 'Content format' },
      options: [...FORMATS],
      admin: {
        position: 'sidebar',
        description: {
          fa: 'ویدیوی ویژه → کاروسل افقی مشکی | ریلز کوتاه → جدول عمودی ۹:۱۶ | تحلیل/بررسی → اسپات‌لایت تمام‌صفحه.',
          en: 'Video Feature -> horizontal reel | Short Reel -> 9:16 table | Analysis/Review -> spotlight.',
        },
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: { fa: 'نمایش در بخش ویژهٔ صفحهٔ اصلی', en: 'Featured spotlight' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'با فعال کردن این گزینه، این مطلب در کادرهای اصلی و برگزیدهٔ صفحهٔ اول بان‌لاگ پین می‌شود.',
          en: 'Pins this post into the homepage primary showcase.',
        },
      },
    },
    {
      name: 'workflow',
      type: 'select',
      defaultValue: 'writing',
      label: { fa: 'مرحلهٔ تحریریه', en: 'Workflow' },
      options: [
        { value: 'writing', label: { fa: 'در حال نوشتن', en: 'Writing' } },
        { value: 'review', label: { fa: 'آمادهٔ بازبینی سردبیر', en: 'Ready for review' } },
        { value: 'approved', label: { fa: 'تأییدشده برای انتشار', en: 'Approved' } },
      ],
      admin: {
        position: 'sidebar',
        description: {
          fa: 'پس از تکمیل متن توسط نویسنده، وضعیت را روی «آمادهٔ بازبینی» بگذارید تا سردبیر بررسی و منتشر کند.',
          en: 'Writers move drafts to Review; editors approve and publish.',
        },
      },
      access: {
        update: ({ req: { user } }) => !!user,
      },
      hooks: {
        beforeChange: [
          ({ value, req }) =>
            value === 'approved' && !hasRole(req.user as never, 'admin', 'editor') ? 'review' : value,
        ],
      },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      label: { fa: 'خلاصهٔ کوتاه (لید)', en: 'Excerpt' },
      maxLength: 320,
      admin: {
        description: {
          fa: 'پاراگراف کوتاه ۱ تا ۲ خطی که زیر تیتر در کارت‌های صفحهٔ اصلی و نتایج گوگل دیده می‌شود.',
          en: 'Short 1-2 sentence summary shown on cards and search results.',
        },
      },
    },
    {
      name: 'heroImage',
      type: 'upload',
      relationTo: 'media',
      label: { fa: 'تصویر یا کاور اصلی', en: 'Hero image' },
      admin: {
        description: {
          fa: 'تصویر باکیفیت کاور مطلب یا ویدیو را آپلود کنید تا کادرهای صفحهٔ اصلی هرگز خالی نمانند (نسبت ۱۶:۹ برای مقاله و ۹:۱۶ برای ریلز).',
          en: 'Upload high-res cover image (16:9 for features, 9:16 for reels).',
        },
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'videoUrl',
          type: 'text',
          label: { fa: 'لینک ویدیو (MP4 / WebM / آپارات / یوتیوب)', en: 'Video URL' },
          admin: {
            description: {
              fa: 'اگر این مطلب ویدیو دارد، لینک مستقیم پخش یا فایل ویدیو را اینجا بگذارید تا در پلیر تمام‌صفحه باز شود.',
              en: 'Direct video URL opened inside the fullscreen cinema player.',
            },
          },
        },
        {
          name: 'videoDuration',
          type: 'text',
          label: { fa: 'مدت ویدیو (مثلاً 03:20)', en: 'Video duration' },
          admin: {
            description: {
              fa: 'زمان دقیق ویدیو برای نمایش روی نوار خط‌زمان پلیر و کاروسل.',
              en: 'Formatted duration shown on the timeline scrubber.',
            },
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'readingTime',
          type: 'number',
          defaultValue: 4,
          min: 1,
          max: 60,
          label: { fa: 'زمان مطالعه (دقیقه)', en: 'Reading time (min)' },
          admin: {
            description: { fa: 'تخمین زمان مطالعهٔ متن به دقیقه برای نمایش بالای مقاله.', en: 'Estimated read time in minutes.' },
          },
        },
        {
          name: 'rating',
          type: 'number',
          min: 0,
          max: 10,
          label: { fa: 'امتیاز بان‌لاگ (از ۱۰)', en: 'BANLOG Score (0-10)' },
          admin: {
            description: { fa: 'فقط برای بررسی گجت، نقد بازی یا نقد فیلم؛ عدد بین ۰ تا ۱۰ وارد کنید.', en: 'Editorial review score out of 10.' },
          },
        },
        {
          name: 'accentColor',
          type: 'text',
          label: { fa: 'رنگ نورپردازی اسپات‌لایت (مثلاً #2dffb0)', en: 'Ambient Accent Hex' },
          admin: {
            description: { fa: 'کد رنگ هگز اختیاری برای هالهٔ پس‌زمینه و رنگ داک در بخش اسپات‌لایت.', en: 'Optional ambient glow hex code.' },
          },
        },
      ],
    },
    {
      name: 'tags',
      type: 'array',
      label: { fa: 'برچسب‌ها (تگ‌ها)', en: 'Tags' },
      admin: {
        description: { fa: 'کلیدواژه‌های مرتبط برای جست‌وجوی سریع‌تر و سئوی بهتر (مثلاً OLED، پلی‌استیشن، اپل).', en: 'Topic keywords for search & SEO.' },
      },
      fields: [{ name: 'tag', type: 'text', required: true, label: { fa: 'برچسب', en: 'Tag' } }],
    },
    {
      name: 'content',
      type: 'richText',
      label: { fa: 'متن کامل مقاله', en: 'Content' },
      admin: {
        description: {
          fa: 'ویرایشگر حرفه‌ای متن؛ می‌توانید تیتر، نقل‌قول، لیست، جدول و تصویر داخل متن اضافه کنید.',
          en: 'Full rich-text article body.',
        },
      },
    },
    {
      name: 'storeProduct',
      type: 'group',
      label: { fa: 'اتصال به محصول در فروشگاه دیجیتال‌بان', en: 'Related Digitalban Product' },
      admin: {
        description: {
          fa: 'با فعال کردن این بخش، کارت خرید مستقیم محصول در فروشگاه digitalban.ir زیر بررسی نمایش داده می‌شود بدون اینکه دیتابیس دو سایت قاطی شود.',
          en: 'Optionally link a Digitalban store product card beneath this review.',
        },
      },
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: false,
          label: { fa: 'نمایش کارت خرید از دیجیتال‌بان', en: 'Show Store Card' },
          admin: { description: { fa: 'اگر این مطلب بررسی یا خبر یک محصول موجود در دیجیتال‌بان است، فعال کنید.', en: 'Toggle store purchase card.' } },
        },
        {
          name: 'productName',
          type: 'text',
          label: { fa: 'نام محصول در دیجیتال‌بان', en: 'Product Name' },
          admin: { description: { fa: 'نام دقیق کالا که روی دکمهٔ خرید نمایش داده می‌شود.', en: 'Exact product name displayed on CTA.' } },
        },
        {
          name: 'productPrice',
          type: 'text',
          label: { fa: 'بازهٔ قیمتی (اختیاری)', en: 'Price Hint' },
          admin: { description: { fa: 'مثلاً: حدود ۴۵ میلیون تومان (اختیاری).', en: 'Optional price hint.' } },
        },
        {
          name: 'productUrl',
          type: 'text',
          label: { fa: 'لینک مستقیم در digitalban.ir', en: 'digitalban.ir Product URL' },
          admin: { description: { fa: 'آدرس کامل صفحهٔ محصول در فروشگاه دیجیتال‌بان (با https:// شروع شود).', en: 'Full digitalban.ir product URL.' } },
        },
      ],
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      label: { fa: 'نویسنده', en: 'Author' },
      admin: {
        position: 'sidebar',
        description: { fa: 'به‌صورت خودکار روی حساب فعلی ثبت می‌شود؛ فقط سردبیر و مدیر می‌توانند نویسنده را تغییر دهند.', en: 'Automatically set to creator.' },
      },
      access: { update: editorFieldOnly },
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: { fa: 'تاریخ انتشار', en: 'Published at' },
      admin: {
        position: 'sidebar',
        description: { fa: 'زمان رسمی انتشار مطلب در صفحهٔ اصلی و فید خبری.', en: 'Official publication timestamp.' },
      },
    },
  ],
}
