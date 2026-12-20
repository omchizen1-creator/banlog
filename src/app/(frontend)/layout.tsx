import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Vazirmatn } from 'next/font/google'
import './globals.css'

const vazir = Vazirmatn({ subsets: ['arabic', 'latin'], variable: '--font-vazir', display: 'swap' })

export const metadata: Metadata = {
  title: 'بان‌لاگ — مرکز خبر و تحلیل فناوری، گیمینگ و سینما',
  description: 'مرکز خبر و تحلیل دنیای دیجیتال، گیمینگ و سینما — از خانوادهٔ فروشگاه دیجیتال‌بان.',
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={vazir.variable}>
      <body>{children}</body>
    </html>
  )
}
