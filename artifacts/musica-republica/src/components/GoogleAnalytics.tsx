'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const GA_ID = 'G-5RGXJNB1V8'

export function GAPageTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (typeof window === 'undefined' || !(window as any).gtag) return
    ;(window as any).gtag('config', GA_ID, { page_path: pathname })
  }, [pathname])

  return null
}

export default function GoogleAnalytics() {
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
      <GAPageTracker />
    </>
  )
}
