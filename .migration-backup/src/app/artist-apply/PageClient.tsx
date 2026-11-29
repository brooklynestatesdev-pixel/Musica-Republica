'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import Footer from '@/components/Footer'

export default function ArtistApplyPage() {
  const [form, setForm] = useState({ name: '', email: '', bio: '' })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: form.bio,
          type: 'artist-application',
          company: 'Artist Application — Musica Republica',
        }),
      })
      if (!res.ok) throw new Error('Submission failed')
      setStatus('success')
    } catch {
      setError('Something went wrong. Please try again or email us at build@musicarepublica.com')
      setStatus('error')
    }
  }

  return (
    <div className="min-h-screen" style={{ background: '#07091a', color: '#fff' }}>

      {/* ── Background glow ── */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)', width: 800, height: 600, background: 'radial-gradient(ellipse, rgba(124,58,237,0.08) 0%, transparent 70%)' }} />
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 680, margin: '0 auto', padding: '80px 24px 60px' }}>

        {/* Status badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: 100, padding: '6px 18px', marginBottom: 32 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#f59e0b', animation: 'pulse 2s infinite' }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Now Accepting Applications</span>
        </div>

        <h1 style={{ fontSize: 'clamp(32px, 4.5vw, 54px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 16 }}>
          Artist Application
        </h1>
        <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, marginBottom: 48, maxWidth: 520 }}>
          Artist submissions are now open during our beta phase. Apply now to secure your place as a Founding Artist and get priority access to everything we&apos;re building.
        </p>

        {status === 'success' ? (
          <div style={{
            background: 'rgba(34,197,94,0.10)',
            border: '1px solid rgba(34,197,94,0.35)',
            borderRadius: 20,
            padding: '48px 40px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 48, marginBottom: 20 }}>🎵</div>
            <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 12, color: '#4ade80' }}>Application Received!</h2>
            <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.68)', lineHeight: 1.65, marginBottom: 32 }}>
              Thank you for applying, <strong style={{ color: '#fff' }}>{form.name}</strong>. We&apos;ll be in touch at <strong style={{ color: '#fff' }}>{form.email}</strong> as we onboard Founding Artists.
            </p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/founding-artists" style={{
                display: 'inline-flex', alignItems: 'center', height: 48,
                padding: '0 28px', borderRadius: 12,
                background: '#7c3aed', color: '#fff',
                fontSize: 15, fontWeight: 700, textDecoration: 'none',
              }}>
                Learn More About Founding Artists
              </Link>
              <Link href="/" style={{
                display: 'inline-flex', alignItems: 'center', height: 48,
                padding: '0 28px', borderRadius: 12,
                background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.75)',
                border: '1.5px solid rgba(255,255,255,0.15)',
                fontSize: 15, fontWeight: 600, textDecoration: 'none',
              }}>
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(124,58,237,0.25)',
            borderRadius: 24,
            padding: '48px 40px',
          }}>
            {error && (
              <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '14px 18px', marginBottom: 24, color: '#fca5a5', fontSize: 14 }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div>
                <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>
                  Your Name <span style={{ color: '#e91e8c' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="Your artist or real name"
                  style={{
                    width: '100%', height: 48, borderRadius: 12, padding: '0 16px',
                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff', fontSize: 16, outline: 'none', boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>
                  Email Address <span style={{ color: '#e91e8c' }}>*</span>
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  style={{
                    width: '100%', height: 48, borderRadius: 12, padding: '0 16px',
                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff', fontSize: 16, outline: 'none', boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.8)', marginBottom: 8 }}>
                  Tell Us About Your Music <span style={{ color: '#e91e8c' }}>*</span>
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.bio}
                  onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                  placeholder="Tell us about your genre, style, where you perform, links to your music, and why you want to join Musica Republica…"
                  style={{
                    width: '100%', borderRadius: 12, padding: '14px 16px',
                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff', fontSize: 15, outline: 'none', resize: 'vertical', boxSizing: 'border-box',
                    lineHeight: 1.6,
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                style={{
                  height: 56, borderRadius: 14,
                  background: status === 'loading' ? 'rgba(233,30,140,0.5)' : '#e91e8c',
                  color: '#fff', fontSize: 17, fontWeight: 700,
                  border: 'none', cursor: status === 'loading' ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 24px rgba(233,30,140,0.4)',
                  transition: 'opacity 0.2s',
                }}
              >
                {status === 'loading' ? 'Submitting…' : 'Apply Now →'}
              </button>
            </form>

            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', marginTop: 20, textAlign: 'center', lineHeight: 1.6 }}>
              Or email us directly at{' '}
              <a href="mailto:build@musicarepublica.com" style={{ color: 'rgba(255,255,255,0.55)', textDecoration: 'underline' }}>
                build@musicarepublica.com
              </a>
            </p>
          </div>
        )}

        {/* Benefits reminder */}
        <div style={{ marginTop: 48, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { icon: '🎯', text: 'Featured placement on launch' },
            { icon: '💰', text: 'Keep 80% of every sale' },
            { icon: '⚡', text: 'Priority access to new features' },
            { icon: '🌍', text: 'Global independent community' },
          ].map((b, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: 12, padding: '14px 16px',
            }}>
              <span style={{ fontSize: 20 }}>{b.icon}</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', fontWeight: 500 }}>{b.text}</span>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  )
}
