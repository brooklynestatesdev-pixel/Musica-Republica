'use client'

import { useParams } from 'next/navigation'
import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'
import Footer from '@/components/Footer'
import { useState } from 'react'

const FEATURES: Record<string, {
  title: string
  description: string
  status: string
  statusColor: string
  icon: string
  detail: string
}> = {
  'live-events': {
    title: 'Live Events',
    description: 'Discover and promote live shows, tours, and performances from independent artists worldwide.',
    status: 'Launching Shortly',
    statusColor: '#f59e0b',
    icon: '🎤',
    detail: 'Artists will be able to list upcoming gigs, sell tickets directly to fans, and manage their tour schedule — all from one place. Fans get notified when artists they follow announce new dates.',
  },
  'ticketing': {
    title: 'Ticketing',
    description: 'Buy and sell tickets directly through Musica Republica — no intermediaries, lower fees.',
    status: 'Launching Shortly',
    statusColor: '#f59e0b',
    icon: '🎟️',
    detail: 'Integrated ticketing with QR codes, capacity management, and direct artist payouts. Artists keep more of every ticket sold.',
  },
  'merchandise': {
    title: 'Merchandise',
    description: 'Sell branded merchandise directly to your fans — print-on-demand or your own inventory.',
    status: 'In Development',
    statusColor: '#60a5fa',
    icon: '👕',
    detail: 'From t-shirts to vinyl, manage your merch store alongside your music. Integrated with your artist profile for seamless fan shopping.',
  },
  'artist-marketplace': {
    title: 'Artist Marketplace',
    description: 'A creative marketplace for collaborations, commissions, beats, stems, and session work.',
    status: 'In Development',
    statusColor: '#60a5fa',
    icon: '🛍️',
    detail: 'Artists can offer beats, stems, session vocals, mixing services, and custom commissions. Connect with other creators and build your income streams.',
  },
  'promoter-dashboard': {
    title: 'Promoter Dashboard',
    description: 'Powerful tools for music promoters to discover, book, and promote independent artists.',
    status: 'In Development',
    statusColor: '#60a5fa',
    icon: '📊',
    detail: 'Promoters get dedicated discovery tools, artist analytics, booking request systems, and campaign management — all connected to the artist network.',
  },
  'distribution': {
    title: 'Distribution Network',
    description: 'Distribute your music to Spotify, Apple Music, Amazon, TikTok, and 40+ platforms.',
    status: 'In Development',
    statusColor: '#60a5fa',
    icon: '🌍',
    detail: 'One-click distribution to all major platforms, keeping 100% of your royalties. Track streams and earnings across every platform in your Musica Republica dashboard.',
  },
  'ai-tools': {
    title: 'AI Collaboration Tools',
    description: 'Next-generation AI tools built for independent artists — from mastering to mixing to co-creation.',
    status: 'Coming Soon',
    statusColor: '#9d5cf7',
    icon: '🤖',
    detail: 'AI-assisted mastering, stem separation, chord detection, lyric generation, and human+AI co-creation tools. Purpose-built for independent artists who want to make more with less.',
  },
  'analytics': {
    title: 'Advanced Analytics',
    description: 'Deep insights into your audience, plays, revenue, and growth across all platforms.',
    status: 'Coming Soon',
    statusColor: '#9d5cf7',
    icon: '📈',
    detail: 'Unified analytics pulling data from every platform you\'re on. Understand who your fans are, where they come from, and what\'s resonating — so you can make smarter decisions.',
  },
}

export default function ComingSoonPage() {
  const { feature } = useParams() as { feature: string }
  const info = FEATURES[feature]
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleNotify(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setSubmitting(true)
    try {
      const response = await fetch('/api/mailing-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: `coming_soon_${feature}` }),
      })
      if (response.ok) {
        trackEvent('mailing_list_signup', {
          source: 'coming_soon',
          feature,
        })
        setSubmitted(true)
      }
    } catch {
      // Keep the form available so the user can retry.
    }
    setSubmitting(false)
  }

  if (!info) return (
    <div className="min-h-screen bg-mr-bg flex items-center justify-center">
      <div className="text-center">
        <p className="text-mr-muted mb-4">Feature not found.</p>
        <Link href="/" className="text-mr-purple-lt hover:underline">← Back to home</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-mr-bg flex flex-col">
      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } }`}</style>

      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-xl w-full text-center" style={{ animation: 'fadeUp 0.5s ease both' }}>
          {/* Icon */}
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-4xl"
            style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', fontSize: 40 }}>
            {info.icon}
          </div>

          {/* Status badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-5"
            style={{ background: `${info.statusColor}18`, border: `1px solid ${info.statusColor}40` }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: info.statusColor }} />
            <span className="text-sm font-semibold" style={{ color: info.statusColor }}>{info.status}</span>
          </div>

          <h1 className="font-display font-bold text-4xl md:text-5xl text-mr-white mb-4" style={{ letterSpacing: '-0.02em' }}>
            {info.title}
          </h1>
          <p className="text-[1.0625rem] text-mr-muted leading-relaxed mb-4">{info.description}</p>
          <p className="text-sm text-mr-muted leading-relaxed mb-8 px-4" style={{ color: 'rgba(255,255,255,0.4)' }}>{info.detail}</p>

          {/* Notify form */}
          {submitted ? (
            <div className="rounded-2xl p-5 mb-6" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
              <p className="text-sm font-semibold" style={{ color: '#4ade80' }}>✓ You're on the list! We'll notify you when {info.title} launches.</p>
            </div>
          ) : (
            <form onSubmit={handleNotify} className="flex gap-2 max-w-sm mx-auto mb-6">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 rounded-xl px-4 py-3 text-sm text-mr-white outline-none"
                style={{ background: '#0e1229', border: '1px solid #1e2445' }} />
              <button type="submit" disabled={submitting}
                className="btn-primary py-3 px-5 text-sm font-semibold whitespace-nowrap">
                {submitting ? '…' : 'Notify Me'}
              </button>
            </form>
          )}

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/" className="text-sm text-mr-muted hover:text-mr-white transition-colors">← Home</Link>
            <span className="text-mr-muted">·</span>
            <Link href="/roadmap" className="text-sm text-mr-muted hover:text-mr-white transition-colors">View Roadmap</Link>
            <span className="text-mr-muted">·</span>
            <Link href="/founding-artists" className="text-sm text-mr-purple-lt hover:underline">Become a Founding Artist</Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
