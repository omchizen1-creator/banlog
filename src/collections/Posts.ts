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
    { name: 'title', type: 'text', required: true, label: { fa: 'عنوان', en: 'Title' } },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      label: { fa: 'نامک (URL)', en: 'Slug' },
      admin: {
        position: 'sidebar',
        description: { fa: 'خالی بگذارید تا از عنوان ساخته شود', en: 'Leave empty to derive from title' },
      },
      hooks: { beforeValidate: [({ value }) => (typeof value === 'string' && value ? slugify(value) : value)] },
    },
    {
      name: 'zone',
      type: 'select',
      required: true,
      defaultValue: 'owl-tower',
      label: { fa: 'منطقهٔ قلعه', en: 'Castle zone' },
      options: [...ZONES],
      admin: { position: 'sidebar' },
    },
    {
      name: 'format',
      type: 'select',
      required: true,
      defaultValue: 'article',
      label: { fa: 'قالب محتوا', en: 'Content format' },
      options: [...FORMATS],
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: { fa: 'ویژه (نمایش در بخش برگزیده)', en: 'Featured spotlight' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'workflow',
      type: 'select',
      defaultValue: 'writing',
      label: { fa: 'وضعیت کار', en: 'Workflow' },
      options: [
        { value: 'writing', label: { fa: 'در حال نوشتن', en: 'Writing' } },
        { value: 'review', label: { fa: 'آمادهٔ بازبینی', en: 'Ready for review' } },
        { value: 'approved', label: { fa: 'تأییدشده', en: 'Approved' } },
      ],
      admin: { position: 'sidebar' },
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
    { name: 'excerpt', type: 'textarea', label: { fa: 'خلاصه', en: 'Excerpt' }, maxLength: 320 },
    { name: 'heroImage', type: 'upload', relationTo: 'media', label: { fa: 'تصویر اصلی', en: 'Hero image' } },
    {
      type: 'row',
      fields: [
        {
          name: 'videoUrl',
          type: 'text',
          label: { fa: 'لینک ویدیو (MP4 / WebM / آپارات / یوتیوب)', en: 'Video URL' },
        },
        {
          name: 'videoDuration',
          type: 'text',
          label: { fa: 'مدت ویدیو (مثلاً 03:20)', en: 'Video duration' },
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
        },
        {
          name: 'rating',
          type: 'number',
          min: 0,
          max: 10,
          label: { fa: 'امتیاز بان‌لاگ (از ۱۰)', en: 'BANLOG Score (0-10)' },
        },
        {
          name: 'accentColor',
          type: 'text',
          label: { fa: 'رنگ نورپردازی کارت (اختیاری، مثلاً #2dffb0)', en: 'Ambient Accent Hex' },
        },
      ],
    },
    {
      name: 'tags',
      type: 'array',
      label: { fa: 'برچسب‌ها', en: 'Tags' },
      fields: [{ name: 'tag', type: 'text', required: true, label: { fa: 'برچسب', en: 'Tag' } }],
    },
    { name: 'content', type: 'richText', label: { fa: 'متن کامل', en: 'Content' } },
    {
      name: 'storeProduct',
      type: 'group',
      label: { fa: 'محصول مرتبط در فروشگاه دیجیتال‌بان', en: 'Related Digitalban Product' },
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: false, label: { fa: 'نمایش کارت خرید از دیجیتال‌بان', en: 'Show Store Card' } },
        { name: 'productName', type: 'text', label: { fa: 'نام محصول در دیجیتال‌بان', en: 'Product Name' } },
        { name: 'productPrice', type: 'text', label: { fa: 'بازه قیمتی (اختیاری)', en: 'Price Hint' } },
        { name: 'productUrl', type: 'text', label: { fa: 'لینک مستقیم در digitalban.ir', en: 'digitalban.ir Product URL' } },
      ],
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      label: { fa: 'نویسنده', en: 'Author' },
      admin: { position: 'sidebar' },
      access: { update: editorFieldOnly },
    },
    { name: 'publishedAt', type: 'date', label: { fa: 'تاریخ انتشار', en: 'Published at' }, admin: { position: 'sidebar' } },
  ],
}
