'use client'

import { useParams } from 'next/navigation'
import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'
import Footer from '@/components/Footer'
import { useState } from 'react'
import { getComingSoonFeature } from '@/lib/coming-soon'

export default function ComingSoonPage() {
  const { feature } = useParams() as { feature: string }
  const info = getComingSoonFeature(feature)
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
