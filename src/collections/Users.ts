import type { CollectionConfig } from 'payload'
import { ROLES, hasRole, isAdmin } from '../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: { fa: 'کاربر', en: 'User' }, plural: { fa: 'کاربران', en: 'Users' } },
  auth: true,
  admin: { useAsTitle: 'email', defaultColumns: ['name', 'email', 'roles'] },
  access: {
    // Only staff can enter /admin at all
    admin: ({ req: { user } }) => hasRole(user as never, 'admin', 'editor', 'writer'),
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
    { name: 'name', type: 'text', label: { fa: 'نام', en: 'Name' } },
    {
      name: 'roles',
      type: 'select',
      label: { fa: 'نقش', en: 'Roles' },
      hasMany: true,
      required: true,
      defaultValue: ['writer'],
      saveToJWT: true,
      options: [
        { value: ROLES[0], label: { fa: 'مدیر کل', en: 'Admin' } },
        { value: ROLES[1], label: { fa: 'ویراستار', en: 'Editor' } },
        { value: ROLES[2], label: { fa: 'نویسنده', en: 'Writer' } },
      ],
      access: {
        // Unauthenticated create only reaches here through first-register (collection create is admin-only)
        create: ({ req: { user } }) => !user || hasRole(user as never, 'admin'),
        update: ({ req: { user } }) => hasRole(user as never, 'admin'),
      },
    },
  ],
}
