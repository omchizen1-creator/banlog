import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { fa } from '@payloadcms/translations/languages/fa'
import { en } from '@payloadcms/translations/languages/en'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Posts } from './collections/Posts'
import { Media } from './collections/Media'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' — BANLOG' },
  },
  collections: [Users, Posts, Media],
  editor: lexicalEditor(),
  i18n: { supportedLanguages: { fa, en }, fallbackLanguage: 'fa' },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // SQLite for Codespaces/dev. Switch to @payloadcms/db-postgres for production.
  db: sqliteAdapter({ client: { url: process.env.DATABASE_URI || 'file:./banlog.db' } }),
  sharp,
})
