import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'

export const SITE_NAME = 'Musica Republica'
export const HOME_TITLE = 'Musica Republica — Sell Your Music'
export const HOME_DESCRIPTION = 'The independent artist platform. Upload, sell, and share your music directly with fans.'
export const DEFAULT_SOCIAL_IMAGE = '/og/default'

export function metadataDescription(text: string | null | undefined, fallback: string): string {
  return (text?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() || fallback).slice(0, 155)
}

// Only public HTTP(S) images can be used by link-preview crawlers.
export function socialImageUrl(value?: string | null): string {
  if (!value?.trim()) return DEFAULT_SOCIAL_IMAGE
  try {
    const url = new URL(value.trim(), SITE_URL)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return DEFAULT_SOCIAL_IMAGE
    return url.href
  } catch {
    return DEFAULT_SOCIAL_IMAGE
  }
}

export function pageMetadata({
  title, description, path, image, imageAlt,
}: {
  title: string
  description: string
  path: string
  image?: string | null
  imageAlt?: string
}): Metadata {
  const socialTitle = title === HOME_TITLE ? title : `${title} | ${SITE_NAME}`
  const imageUrl = socialImageUrl(image)
  const alt = imageAlt || SITE_NAME
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      url: path,
      images: [{
        url: imageUrl, alt,
        ...(imageUrl === DEFAULT_SOCIAL_IMAGE ? { width: 1200, height: 630 } : {}),
      }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [{ url: imageUrl, alt }],
    },
  }
}
