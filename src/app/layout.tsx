import type { Metadata } from 'next'
import './globals.css'
import Providers from '@/components/Providers'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Musica Republica — Sell Your Music',
  description: 'The independent artist platform. Upload, sell, and share your music directly with fans.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-mr-bg text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
