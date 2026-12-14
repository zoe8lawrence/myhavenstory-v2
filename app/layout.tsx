import './globals.css'
import type { Metadata } from 'next'
import { Nunito } from 'next/font/google'

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })

export const metadata: Metadata = {
  title: 'HaVen Library',
  description: 'A private reading room for books, notes, and quiet progress.',
  manifest: '/manifest.json',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={nunito.variable}>{children}</body></html>
}
