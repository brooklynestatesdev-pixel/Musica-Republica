import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  const disallow = [
    '/artist/dashboard',
    '/fan/library',
    '/admin',
    '/api/',
    '/auth/',
    '/order/',
    '/login',
    '/forgot-password',
    '/reset-password',
    '/payments',
    '/artist/payment',
    '/founding-artists/success',
    '/unsubscribe/',
    '/verify-email',
  ]

  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Applebot'],
        allow: '/',
        disallow,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
