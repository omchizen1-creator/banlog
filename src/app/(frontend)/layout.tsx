import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Vazirmatn } from 'next/font/google'
import './globals.css'

const vazir = Vazirmatn({ subsets: ['arabic', 'latin'], variable: '--font-vazir', display: 'swap' })

export const metadata: Metadata = {
  title: 'بان‌لاگ — تکنولوژی، سینما و گیم',
  description: 'مجلهٔ سه‌بعدی بان‌لاگ: خبر داغ، تحلیل عمیق، سینما و گیم، و بررسی گجت‌ها — در دل یک قلعهٔ زنده.',
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={vazir.variable}>
      <body>{children}</body>
    </html>
  )
}
