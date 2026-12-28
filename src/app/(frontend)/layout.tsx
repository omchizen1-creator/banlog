import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import localFont from 'next/font/local'
import './globals.css'

const vazir = localFont({
  src: [
    { path: './fonts/vazirmatn-arabic.woff2', weight: '100 900', style: 'normal' },
    { path: './fonts/vazirmatn-latin.woff2', weight: '100 900', style: 'normal' },
  ],
  variable: '--font-vazir',
  display: 'swap',
})

const allowPublicIndexing = process.env.BANLOG_ALLOW_PUBLIC_INDEXING === 'true'

export const metadata: Metadata = {
  title: 'بان‌لاگ — جهان سینمایی خبر، تحلیل، گیمینگ و سینما',
  description: 'مجلهٔ مستقل و سینمایی فناوری، فرهنگ دیجیتال، گیمینگ و سینما — از خانوادهٔ دیجیتال‌بان.',
  robots: allowPublicIndexing
    ? { index: true, follow: true }
    : { index: false, follow: false, googleBot: { index: false, follow: false } },
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={vazir.variable}>
      <body>{children}</body>
    </html>
  )
}
