import type { CollectionConfig } from 'payload'
import { ROLES, hasRole, isAdmin } from '../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: { fa: 'کاربر', en: 'User' }, plural: { fa: 'کاربران', en: 'Users' } },
  auth: true,
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'username', 'email', 'roles', 'specialty', 'active'],
    description: {
      fa: 'مدیریت کامل نویسندگان، ویراستاران و مدیران بان‌لاگ (کاملاً جدا از حساب‌های فروشگاه دیجیتال‌بان). فقط مدیر کل می‌تواند نویسندهٔ جدید بسازد یا نقش‌ها را تغییر دهد.',
      en: 'Manage BANLOG writers, editors, and admins completely separate from Digitalban store accounts.',
    },
  },
  access: {
    // Only active staff can enter /admin at all
    admin: ({ req: { user } }) =>
      Boolean(user && (user as { active?: boolean }).active !== false && hasRole(user as never, 'admin', 'editor', 'writer')),
    // Only admins create accounts (the very first account is created via Payload's first-register flow)
    create: isAdmin,
    read: ({ req: { user } }) => {
      if (hasRole(user as never, 'admin', 'editor')) return true
      return user ? { id: { equals: user.id } } : false
    },
    update: ({ req: { user } }) => {
      if (hasRole(user as never, 'admin')) return true
      return user ? { id: { equals: user.id } } : false
    },
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      // Bootstrap: the first user ever created becomes admin.
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (totalDocs === 0) data.roles = ['admin']
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: { fa: 'نام و نام خانوادگی', en: 'Full Name' },
      admin: {
        description: {
          fa: 'نامی که در بالای مقالات و نقدهای منتشرشده به‌عنوان نویسنده نمایش داده می‌شود.',
          en: 'Displayed as the public author byline on published posts.',
        },
      },
    },
    {
      name: 'username',
      type: 'text',
      unique: true,
      index: true,
      label: { fa: 'نام کاربری نویسنده', en: 'Writer Username' },
      admin: {
        description: {
          fa: 'شناسهٔ یکتای نویسنده (مثلاً ali-tech) برای تشخیص سریع در تحریریه و صفحهٔ نویسنده.',
          en: 'Unique editorial handle (e.g. ali-tech).',
        },
      },
    },
    {
      name: 'roles',
      type: 'select',
      label: { fa: 'سطح دسترسی (نقش)', en: 'Roles' },
      hasMany: true,
      required: true,
      defaultValue: ['writer'],
      saveToJWT: true,
      admin: {
        description: {
          fa: 'مدیر کل: کنترل کامل و ساخت نویسنده | ویراستار: بازبینی و انتشار مطالب | نویسنده: نگارش و ارسال پیش‌نویس برای بازبینی.',
          en: 'Admin: full access & user creation | Editor: review & publish | Writer: draft & submit for review.',
        },
      },
      options: [
        { value: ROLES[0], label: { fa: 'مدیر کل', en: 'Admin' } },
        { value: ROLES[1], label: { fa: 'سردبیر / ویراستار', en: 'Editor' } },
        { value: ROLES[2], label: { fa: 'نویسنده', en: 'Writer' } },
      ],
      access: {
        // Unauthenticated create only reaches here through first-register (collection create is admin-only)
        create: ({ req: { user } }) => !user || hasRole(user as never, 'admin'),
        update: ({ req: { user } }) => hasRole(user as never, 'admin'),
      },
    },
    {
      name: 'specialty',
      type: 'select',
      label: { fa: 'حوزهٔ تخصصی تحریریه', en: 'Editorial Specialty' },
      defaultValue: 'tech',
      admin: {
        description: {
          fa: 'مشخص می‌کند این نویسنده بیشتر در کدام بخش بان‌لاگ (تکنولوژی، گیمینگ، سینما یا بررسی گجت) قلم می‌زند.',
          en: 'Primary editorial desk assigned to this writer.',
        },
      },
      options: [
        { value: 'tech', label: { fa: 'تکنولوژی و اخبار دیجیتال', en: 'Tech & Digital News' } },
        { value: 'gaming', label: { fa: 'گیمینگ و کنسول', en: 'Gaming & Consoles' } },
        { value: 'cinema', label: { fa: 'سینما و سریال', en: 'Cinema & Series' } },
        { value: 'gadgets', label: { fa: 'بررسی تخصصی گجت', en: 'Gadget Reviews' } },
      ],
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      label: { fa: 'حساب کاربری فعال باشد', en: 'Account Active' },
      admin: {
        position: 'sidebar',
        description: {
          fa: 'با برداشتن این تیک، دسترسی ورود این نویسنده به پنل بلافاصله مسدود می‌شود بدون اینکه مطالب قبلی او پاک شود.',
          en: 'Uncheck to revoke panel login without deleting authored posts.',
        },
      },
      access: {
        update: ({ req: { user } }) => hasRole(user as never, 'admin'),
      },
    },
    {
      name: 'bio',
      type: 'textarea',
      maxLength: 280,
      label: { fa: 'معرفی کوتاه نویسنده', en: 'Short Bio' },
      admin: {
        description: {
          fa: 'توضیح کوتاه ۱ تا ۲ خطی دربارهٔ سوابق نویسنده (اختیاری).',
          en: 'Optional 1-2 line author biography.',
        },
      },
    },
  ],
}
