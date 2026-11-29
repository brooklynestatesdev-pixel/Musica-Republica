'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

export default function PromotersPage() {
  const [form, setForm] = useState({ name: '', email: '', company: '', type: 'brand', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [topArtists, setTopArtists] = useState<any[]>([])
  const [topTracks, setTopTracks] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(r => r.json())
      .then(d => { setTopArtists(d.topArtists?.slice(0, 6) || []); setTopTracks(d.topTracks?.slice(0, 6) || []) })
      .catch(() => {})
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true); setError('')
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (!res.ok) throw new Error((await res.json()).error)
      setSent(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const partnerTypes = [
    { icon: '🎯', title: 'Brands & Advertisers', desc: 'License music for campaigns, commercials, and branded content from independent artists.' },
    { icon: '🎪', title: 'Event Promoters', desc: 'Discover and book emerging talent for festivals, showcases, and live events.' },
    { icon: '📺', title: 'Media & Press', desc: 'Access exclusive tracks, artist interviews, and press materials.' },
    { icon: '🤝', title: 'Platform Partners', desc: 'Integrate our catalog into your streaming, sync, or music discovery platform.' },
    { icon: '🏷️', title: 'Record Labels', desc: 'Scout and sign independent artists who are already building their fanbase.' },
    { icon: '💼', title: 'Music Supervisors', desc: 'License tracks for film, TV, games, and video content.' },
  ]

  return (
    <div className="min-h-screen bg-mr-bg pb-24">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 md:py-28 px-4">
        {/* Concert crowd + MR branding: live music culture, fan-artist connection */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <img
            src="/cinematic/concert-crowd-heart.jpg"
            alt=""
            aria-hidden
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.11, objectPosition: 'center 35%' }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(7,9,26,0.72) 0%, rgba(7,9,26,0.28) 45%, rgba(7,9,26,0.88) 100%)' }} />
        </div>
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(26,42,108,0.4) 0%, transparent 60%)' }} />
        <div className="max-w-4xl mx-auto text-center relative">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-6" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', color: '#9d5cf7' }}>
            For Brands, Labels & Promoters
          </span>
          <h1 className="font-display font-bold text-4xl md:text-6xl mb-5" style={{ letterSpacing: '-0.03em' }}>
            Discover the next generation
            <br />
            <span style={{ background: 'linear-gradient(135deg,#9d5cf7,#60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              of independent artists
            </span>
          </h1>
          <p className="text-mr-light text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
            Musica Republica is where independent artists build their business. Connect with talented artists, license music, and discover the next wave of talent before the mainstream catches on.
          </p>
          <a href="#contact" className="btn-primary w-auto px-8 inline-flex items-center gap-2 text-base">
            Get in touch
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </a>
        </div>
      </section>

      {/* Partner types */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <h2 className="font-display font-bold text-2xl md:text-3xl text-center mb-3">Who we work with</h2>
        <p className="text-mr-muted text-center text-sm mb-10">Whether you're a brand, label, promoter, or media outlet — we have opportunities for you.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {partnerTypes.map((p) => (
            <div key={p.title} className="card p-6 hover:border-mr-purple/30 transition-all hover:-translate-y-0.5">
              <div className="text-3xl mb-3">{p.icon}</div>
              <h3 className="font-semibold text-mr-white mb-2">{p.title}</h3>
              <p className="text-sm text-mr-muted leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="py-12" style={{ background: '#0e1229', borderTop: '1px solid #1e2445', borderBottom: '1px solid #1e2445' }}>
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '100%', label: 'Royalties to artists' },
            { value: '80%', label: 'Revenue share' },
            { value: 'Direct', label: 'Artist contact' },
            { value: 'Indie', label: 'All genres' },
          ].map(s => (
            <div key={s.label}>
              <p className="font-display font-bold text-3xl md:text-4xl text-mr-white">{s.value}</p>
              <p className="text-mr-muted text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top Artists */}
      {topArtists.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-display font-bold text-2xl md:text-3xl">Featured Artists</h2>
              <p className="text-mr-muted text-sm mt-1">Top performers on the platform</p>
            </div>
            <Link href="/charts" className="text-sm text-mr-purple-lt hover:underline">View charts →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {topArtists.map((artist: any) => (
              <Link key={artist.id} href={`/artist/${artist.slug}`} className="card p-4 text-center hover:border-mr-purple/30 transition-all hover:-translate-y-0.5 group">
                <div className="w-16 h-16 rounded-full mx-auto mb-3 overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)' }}>
                  {artist.avatarUrl ? (
                    <img src={artist.avatarUrl} alt={artist.artistName} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-bold text-white text-xl">{artist.artistName[0]}</span>
                  )}
                </div>
                <p className="font-semibold text-[0.9375rem] text-mr-white truncate group-hover:text-mr-purple-lt transition-colors leading-snug">{artist.artistName}</p>
                <p className="text-sm text-mr-muted mt-0.5 leading-snug">{artist.genre || 'Independent'}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Top Tracks */}
      {topTracks.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-display font-bold text-2xl md:text-3xl">Top Tracks</h2>
              <p className="text-mr-muted text-sm mt-1">Best-performing music right now</p>
            </div>
            <Link href="/browse" className="text-sm text-mr-purple-lt hover:underline">Browse all →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {topTracks.map((track: any) => (
              <Link key={track.id} href={`/track/${track.id}`} className="card overflow-hidden hover:border-mr-purple/30 transition-all hover:-translate-y-0.5 group">
                <div className="aspect-square" style={{ background: '#1e2445' }}>
                  {track.coverUrl ? (
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-mr-purple/30">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm text-mr-white truncate leading-snug">{track.title}</p>
                  <p className="text-sm text-mr-muted truncate mt-0.5 leading-snug">{track.artist.artistName}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Contact form */}
      <section id="contact" className="max-w-2xl mx-auto px-4 sm:px-6 pb-16">
        <div className="card p-8">
          <h2 className="font-display font-bold text-2xl mb-1">Get in touch</h2>
          <p className="text-mr-muted text-sm mb-6">Tell us about your project and we'll get back to you within 2 business days.</p>

          {sent ? (
            <div className="rounded-xl p-6 text-center" style={{ background: 'rgba(22,163,74,0.1)', border: '1px solid rgba(22,163,74,0.2)' }}>
              <div className="text-4xl mb-3">✓</div>
              <p className="font-semibold text-mr-green-lt mb-1">Message received!</p>
              <p className="text-sm text-mr-muted">We'll be in touch within 2 business days.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="pm-label">Your name</label>
                  <input className="pm-input" type="text" required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Jane Smith" />
                </div>
                <div>
                  <label className="pm-label">Email</label>
                  <input className="pm-input" type="email" required value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="jane@brand.com" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="pm-label">Company / Brand</label>
                  <input className="pm-input" type="text" value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} placeholder="Acme Records" />
                </div>
                <div>
                  <label className="pm-label">I am a</label>
                  <select className="pm-input" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                    <option value="brand">Brand / Advertiser</option>
                    <option value="promoter">Event Promoter</option>
                    <option value="media">Media / Press</option>
                    <option value="label">Record Label</option>
                    <option value="supervisor">Music Supervisor</option>
                    <option value="partner">Platform Partner</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="pm-label">How can we help?</label>
                <textarea className="pm-input resize-none" rows={4} required value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder="Tell us about your project, what kind of artists you're looking for, or how you'd like to partner…" />
              </div>
              {error && <p className="text-sm" style={{ color: '#fb7185' }}>{error}</p>}
              <button type="submit" disabled={submitting} className="btn-primary flex items-center justify-center gap-2">
                {submitting ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </section>
      <Footer />
    </div>
  )
}
