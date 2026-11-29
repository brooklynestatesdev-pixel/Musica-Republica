import { COMING_SOON_FEATURES } from '@/lib/site'

type Feature = {
  title: string; description: string; status: string
  statusColor: string; icon: string; detail: string
}

const FEATURES: Record<(typeof COMING_SOON_FEATURES)[number], Feature> = {
  'live-events': {
    title: 'Live Events',
    description: 'Discover and promote live shows, tours, and performances from independent artists worldwide.',
    status: 'Launching Shortly', statusColor: '#f59e0b', icon: '🎤',
    detail: 'Artists will be able to list upcoming gigs, sell tickets directly to fans, and manage their tour schedule — all from one place. Fans get notified when artists they follow announce new dates.',
  },
  ticketing: {
    title: 'Ticketing',
    description: 'Buy and sell tickets directly through Musica Republica — no intermediaries, lower fees.',
    status: 'Launching Shortly', statusColor: '#f59e0b', icon: '🎟️',
    detail: 'Integrated ticketing with QR codes, capacity management, and direct artist payouts. Artists keep more of every ticket sold.',
  },
  merchandise: {
    title: 'Merchandise',
    description: 'Sell branded merchandise directly to your fans — print-on-demand or your own inventory.',
    status: 'In Development', statusColor: '#60a5fa', icon: '👕',
    detail: 'From t-shirts to vinyl, manage your merch store alongside your music. Integrated with your artist profile for seamless fan shopping.',
  },
  'artist-marketplace': {
    title: 'Artist Marketplace',
    description: 'A creative marketplace for collaborations, commissions, beats, stems, and session work.',
    status: 'In Development', statusColor: '#60a5fa', icon: '🛍️',
    detail: 'Artists can offer beats, stems, session vocals, mixing services, and custom commissions. Connect with other creators and build your income streams.',
  },
  'promoter-dashboard': {
    title: 'Promoter Dashboard',
    description: 'Powerful tools for music promoters to discover, book, and promote independent artists.',
    status: 'In Development', statusColor: '#60a5fa', icon: '📊',
    detail: 'Promoters get dedicated discovery tools, artist analytics, booking request systems, and campaign management — all connected to the artist network.',
  },
  distribution: {
    title: 'Distribution Network',
    description: 'Distribute your music to Spotify, Apple Music, Amazon, TikTok, and 40+ platforms.',
    status: 'In Development', statusColor: '#60a5fa', icon: '🌍',
    detail: 'One-click distribution to all major platforms, keeping 100% of your royalties. Track streams and earnings across every platform in your Musica Republica dashboard.',
  },
  'ai-tools': {
    title: 'AI Collaboration Tools',
    description: 'Next-generation AI tools built for independent artists — from mastering to mixing to co-creation.',
    status: 'Coming Soon', statusColor: '#9d5cf7', icon: '🤖',
    detail: 'AI-assisted mastering, stem separation, chord detection, lyric generation, and human+AI co-creation tools. Purpose-built for independent artists who want to make more with less.',
  },
  analytics: {
    title: 'Advanced Analytics',
    description: 'Deep insights into your audience, plays, revenue, and growth across all platforms.',
    status: 'Coming Soon', statusColor: '#9d5cf7', icon: '📈',
    detail: 'Unified analytics pulling data from every platform you\'re on. Understand who your fans are, where they come from, and what\'s resonating — so you can make smarter decisions.',
  },
}

export function getComingSoonFeature(key: string): Feature | null {
  return Object.hasOwn(FEATURES, key) ? FEATURES[key as keyof typeof FEATURES] : null
}
