import type { Metadata } from 'next'
import './globals.css'
import Providers from '@/components/Providers'
import Navbar from '@/components/Navbar'
import GoogleAnalytics from '@/components/GoogleAnalytics'
import InstallExperience from '@/components/InstallExperience'
import AssistantWidget from '@/components/AssistantWidget'
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata } from '@/lib/metadata'
import { SITE_URL } from '@/lib/site'
import JsonLd from '@/components/JsonLd'
import { siteSchema } from '@/lib/structured-data'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  ...pageMetadata({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: '/' }),
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: '%s | Musica Republica' },
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/logo.png',
    apple: '/icons/mr-icon-192.png',
  },
  appleWebApp: {
    capable: true,
    title: 'Musica Republica',
    statusBarStyle: 'black-translucent',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-mr-bg text-white">
        <JsonLd data={siteSchema()} />
        <GoogleAnalytics />
        <Providers>
          <Navbar />
          {children}
          <InstallExperience />
          <AssistantWidget />
        </Providers>
      </body>
    </html>
  )
}
