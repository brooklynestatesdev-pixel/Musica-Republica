import type { Metadata } from 'next'
import './globals.css'
import Providers from '@/components/Providers'
import Navbar from '@/components/Navbar'
import GoogleAnalytics from '@/components/GoogleAnalytics'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Musica Republica — Sell Your Music',
  description: 'The independent artist platform. Upload, sell, and share your music directly with fans.',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-mr-bg text-white">
        <GoogleAnalytics />
        <Providers>
          <Navbar />
          {children}
        </Providers>
      </body>
    </html>
  )
}
