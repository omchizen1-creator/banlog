import type { CollectionConfig } from 'payload'
import { anyone, isAdminOrEditor, isStaff } from '../access/roles'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: { fa: 'رسانه', en: 'Media' }, plural: { fa: 'رسانه‌ها', en: 'Media' } },
  access: { read: anyone, create: isStaff, update: isAdminOrEditor, delete: isAdminOrEditor },
  upload: {
    mimeTypes: ['image/*', 'video/mp4', 'video/webm'],
    imageSizes: [
      { name: 'card', width: 640, height: 400, position: 'centre' },
      { name: 'hero', width: 1920, height: undefined },
    ],
  },
  fields: [{ name: 'alt', type: 'text', required: true, label: { fa: 'متن جایگزین', en: 'Alt text' } }],
}
