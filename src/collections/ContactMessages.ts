import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor } from '../access/roles'

export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  labels: {
    singular: { fa: 'پیام مخاطب', en: 'Contact Message' },
    plural: { fa: 'پیام‌های مخاطبان', en: 'Contact Messages' },
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'topic', 'status', 'createdAt'],
  },
  access: {
    // Public visitors can submit messages; only admins/editors can view or manage them.
    create: anyone,
    read: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: { fa: 'نام', en: 'Name' } },
    { name: 'email', type: 'email', required: true, label: { fa: 'ایمیل', en: 'Email' } },
    {
      name: 'topic',
      type: 'select',
      defaultValue: 'editorial',
      label: { fa: 'موضوع', en: 'Topic' },
      options: [
        { value: 'editorial', label: { fa: 'پیشنهاد خبر یا همکاری تحریریه', en: 'Editorial Pitch' } },
        { value: 'review', label: { fa: 'درخواست بررسی گجت', en: 'Gadget Review Request' } },
        { value: 'store', label: { fa: 'سوال دربارهٔ دیجیتال‌بان', en: 'Digitalban Store Inquiry' } },
        { value: 'other', label: { fa: 'سایر', en: 'Other' } },
      ],
    },
    { name: 'message', type: 'textarea', required: true, maxLength: 2000, label: { fa: 'پیام', en: 'Message' } },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      label: { fa: 'وضعیت', en: 'Status' },
      admin: { position: 'sidebar' },
      options: [
        { value: 'new', label: { fa: 'جدید', en: 'New' } },
        { value: 'read', label: { fa: 'خوانده‌شده', en: 'Read' } },
        { value: 'replied', label: { fa: 'پاسخ‌داده‌شده', en: 'Replied' } },
      ],
    },
  ],
}
