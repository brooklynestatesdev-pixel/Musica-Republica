'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import Footer from '@/components/Footer'
import { Suspense } from 'react'

const SLOTS_TOTAL = 1000
const SLOTS_REMAINING = 847

const BENEFITS = [
  { icon: '🏅', title: 'Lifetime Founder Badge', desc: 'A permanent mark of your founding status — displayed on your profile for as long as the platform exists.' },
  { icon: '📣', title: 'Enhanced Visibility', desc: 'Your profile and tracks placed prominently across the platform, seen by every visitor during launch.' },
  { icon: '⭐', title: 'Priority Placement', desc: 'Founding Artists appear first in discovery, search results, and curated features — permanently.' },
  { icon: '💰', title: 'Reduced Future Fees', desc: 'Founding status locks in the most favourable platform terms. Future artists may not get the same deal.' },
  { icon: '⚡', title: 'Early Access Tools', desc: 'Every new feature we ship reaches Founding Artists first — before anyone else gets access.' },
  { icon: '🏛️', title: 'Recognition As Platform Pioneers', desc: 'Be acknowledged as one of the people who built this. Your name is part of the history of Musica Republica.' },
]

const MUSIC_TYPES = ['Human', 'AI-Generated', 'Human + AI Collaboration']

function useCountUp(target: number, duration = 1600) {
  const [count, setCount] = useState(target + 40)
  const started = useRef(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true
        const begin = target + 40
        const startTime = Date.now()
        const timer = setInterval(() => {
          const progress = Math.min((Date.now() - startTime) / duration, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          setCount(Math.round(begin - eased * 40))
          if (progress >= 1) clearInterval(timer)
        }, 16)
      }
    }, { threshold: 0.5 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [target, duration])

  return { count, ref }
}

function getCookie(name: string): string {
  if (typeof document === 'undefined') return ''
  const match = document.cookie.match(new RegExp('(?:^|;)\\s*' + name + '\\s*=\\s*([^;]+)'))
  return match ? decodeURIComponent(match[1].trim()) : ''
}

function FoundingArtistsInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { count, ref: counterRef } = useCountUp(SLOTS_REMAINING)
  const pct = Math.round(((SLOTS_TOTAL - SLOTS_REMAINING) / SLOTS_TOTAL) * 100)

  const [form, setForm] = useState({
    fullName: '', name: '', genre: '', location: '', musicType: '', bio: '', links: '', email: '',
    password: '', confirmPassword: '', agreed: false,
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [error, setError] = useState('')
  const [passwordError, setPasswordError] = useState('')

  // Show payment cancelled banner
  const paymentCancelled = searchParams?.get('payment') === 'cancelled'

  const set = (k: string, v: string | boolean) => setForm(p => ({ ...p, [k]: v }))

  function validatePassword(pw: string, confirm: string) {
    if (pw.length < 8) return 'Password must be at least 8 characters'
    if (pw !== confirm) return 'Passwords do not match'
    return ''
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.agreed) { setError('Please confirm you understand this is an early-access founding application.'); return }

    const pwErr = validatePassword(form.password, form.confirmPassword)
    if (pwErr) { setPasswordError(pwErr); return }
    setPasswordError('')

    setStatus('loading')
    setError('')

    try {
      const referralCode = searchParams?.get('ref') || getCookie('mr_ref') || undefined

      const res = await fetch('/api/founding-artist/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          fullName: form.fullName || form.name,
          artistName: form.name,
          genre: form.genre,
          bio: form.bio,
          location: form.location,
          musicType: form.musicType,
          links: form.links,
          referralCode,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.')
        setStatus('error')
        return
      }

      // Redirect to Stripe Checkout
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
      }
    } catch {
      setError('Something went wrong. Please try again or email us at build@musicarepublica.com')
      setStatus('error')
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', borderRadius: 12, padding: '0 16px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
    color: '#fff', fontSize: 15, outline: 'none', boxSizing: 'border-box',
    height: 48,
  }
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 13, fontWeight: 700,
    color: 'rgba(255,255,255,0.75)', marginBottom: 8, letterSpacing: '0.04em',
    textTransform: 'uppercase',
  }

  return (
    <div className="min-h-screen" style={{ background: '#07091a', color: '#fff' }}>
      <style>{`
        @keyframes pulseDot { 0%,100%{opacity:1} 50%{opacity:0.35} }
        @keyframes slotGlow { 0%,100%{box-shadow:0 0 20px rgba(233,30,140,0.3)} 50%{box-shadow:0 0 40px rgba(233,30,140,0.6)} }
        @media (max-width: 767px) {
          .mr-fa-counter { padding: 24px 20px !important; }
          .mr-fa-counter-num { font-size: 56px !important; }
          .mr-fa-bar { width: min(200px, 70vw) !important; }
          .mr-fa-revenue { padding: 36px 24px !important; }
          .mr-fa-form-card { padding: 32px 20px !important; }
          .mr-fa-success { padding: 36px 20px !important; }
          .mr-fa-row { grid-template-columns: 1fr !important; }
          .mr-fa-cta-btns { flex-direction: column !important; align-items: stretch !important; }
          .mr-fa-cta-btns a { justify-content: center !important; text-align: center !important; }
        }
      `}</style>

      {/* ── Hero ── */}
      <section style={{
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #0a0510 0%, #1a0533 50%, #2d0a5e 100%)',
        padding: '120px 24px 100px', textAlign: 'center',
      }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(124,58,237,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '20%', right: '10%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(233,30,140,0.10) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 2, maxWidth: 760, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(233,30,140,0.12)', border: '1px solid rgba(233,30,140,0.35)', borderRadius: 100, padding: '6px 20px', marginBottom: 32 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#e91e8c', animation: 'pulseDot 2s infinite' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#f472b6', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Limited Places Available</span>
          </div>

          <p style={{ fontSize: 'clamp(12px, 1.4vw, 15px)', fontWeight: 700, color: '#f59e0b', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 20 }}>
            The Artist&apos;s Digital Headquarters
          </p>

          <h1 style={{ fontSize: 'clamp(36px, 5.5vw, 68px)', fontWeight: 900, lineHeight: 1.06, letterSpacing: '-0.025em', marginBottom: 24 }}>
            Join The First 1,000<br />
            <span style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #e91e8c 60%, #a855f7 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Founding Artists
            </span>
          </h1>

          <p style={{ fontSize: 'clamp(17px, 2vw, 20px)', fontWeight: 700, color: '#fff', marginBottom: 12, margin: '0 auto 12px' }}>
            Connect Your Entire Music World In One Place.
          </p>
          <p style={{ fontSize: 'clamp(16px, 1.8vw, 19px)', color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, marginBottom: 52, maxWidth: 560, margin: '0 auto 52px' }}>
            One profile. One link. Everything connected — music, socials, fans, and earnings. The first members shape what this becomes.
          </p>

          {/* ── Slot Counter ── */}
          <div ref={counterRef} className="mr-fa-counter" style={{
            display: 'inline-flex', flexDirection: 'column', alignItems: 'center',
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(233,30,140,0.3)',
            borderRadius: 24, padding: '32px 56px',
            animation: 'slotGlow 3s ease-in-out infinite',
            marginBottom: 52,
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
              <span className="mr-fa-counter-num" style={{ fontSize: 80, fontWeight: 900, color: '#e91e8c', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                {count.toLocaleString()}
              </span>
            </div>
            <p style={{ fontSize: 16, fontWeight: 700, color: 'rgba(255,255,255,0.7)', margin: '0 0 16px', letterSpacing: '0.06em' }}>
              of 1,000 Founding Artist Slots Remaining
            </p>
            <div className="mr-fa-bar" style={{ width: 240, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg,#e91e8c,#f59e0b)', borderRadius: 3, transition: 'width 1s ease' }} />
            </div>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 8 }}>{pct}% of founding spots claimed</p>
          </div>
        </div>
      </section>

      {/* ── Benefits ── */}
      <section style={{ padding: '100px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 14 }}>Founding Artist Benefits</p>
          <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 16 }}>
            The First 1,000 Will Shape The Future Of Independent Music
          </h2>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.55)', maxWidth: 520, margin: '0 auto' }}>
            More than early access. A partnership in building something that puts artists first, permanently.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 22 }}>
          {BENEFITS.map((b, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: 20, padding: '32px 28px',
            }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>{b.icon}</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10, color: '#fff' }}>{b.title}</h3>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.58)', lineHeight: 1.75, margin: 0 }}>{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Revenue ── */}
      <section style={{ margin: '0 24px 80px', maxWidth: 900, marginLeft: 'auto', marginRight: 'auto' }}>
        <div className="mr-fa-revenue" style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(233,30,140,0.10) 100%)',
          border: '1px solid rgba(124,58,237,0.3)',
          borderRadius: 24, padding: '56px 48px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 72, fontWeight: 900, background: 'linear-gradient(135deg, #f59e0b, #e91e8c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 12, lineHeight: 1 }}>80%</div>
          <p style={{ fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 10 }}>Revenue goes directly to you</p>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.58)', maxWidth: 480, margin: '0 auto', lineHeight: 1.65 }}>
            Artists keep 80% of every sale. No label. No manager. No middleman. You own your music and your income.
          </p>
        </div>
      </section>

      {/* ── Application Form ── */}
      <section style={{ maxWidth: 680, margin: '0 auto', padding: '40px 24px 100px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: 100, padding: '6px 20px', marginBottom: 24 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#f59e0b', animation: 'pulseDot 2s infinite' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Apply & Create Your Account</span>
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 14 }}>
            Apply For Founding Status
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.55)', lineHeight: 1.65 }}>
            Fill in the form below to apply and instantly create your artist account.
          </p>
        </div>

        {/* P20 — Manifesto message block */}
        <div style={{ textAlign: 'center', padding: '32px 28px', marginBottom: 40, background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 20 }}>
          <p style={{ fontSize: 'clamp(16px,2.2vw,22px)', fontWeight: 800, color: '#fff', lineHeight: 1.55, marginBottom: 14 }}>
            Be part of something bigger than a platform.
          </p>
          <p style={{ fontSize: 'clamp(14px,1.6vw,17px)', color: 'rgba(255,255,255,0.65)', lineHeight: 1.75, maxWidth: 520, margin: '0 auto 18px' }}>
            Musica Republica is the Artist&apos;s Digital Headquarters — a complete music ecosystem where your entire career lives in one place.
          </p>
          <p style={{ fontSize: 'clamp(13px,1.4vw,15px)', fontWeight: 700, color: '#9d5cf7', letterSpacing: '0.05em', margin: 0 }}>
            One Profile. One Login. One Public Page. Everything Connected.
          </p>
        </div>

        <div className="mr-fa-form-card" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 24, padding: '48px 40px' }}>
            {paymentCancelled && (
              <div style={{ background: 'rgba(245,158,11,0.10)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 12, padding: '14px 18px', marginBottom: 28, color: '#fcd34d', fontSize: 14 }}>
                ⚠️ Your payment was cancelled. No account was created and you were not charged. Please try again below.
              </div>
            )}
            {error && (
              <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '14px 18px', marginBottom: 28, color: '#fca5a5', fontSize: 14 }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              {/* Full Name */}
              <div>
                <label style={labelStyle}>Full Name <span style={{ color: '#e91e8c' }}>*</span></label>
                <input type="text" required value={form.fullName} onChange={e => set('fullName', e.target.value)}
                  placeholder="Your legal / real name" style={inputStyle} />
              </div>

              {/* Artist / Band Name */}
              <div>
                <label style={labelStyle}>Artist / Band Name <span style={{ color: '#e91e8c' }}>*</span></label>
                <input type="text" required value={form.name} onChange={e => set('name', e.target.value)}
                  placeholder="The name fans will know you by" style={inputStyle} />
              </div>

              {/* Email */}
              <div>
                <label style={labelStyle}>Email Address <span style={{ color: '#e91e8c' }}>*</span></label>
                <input type="email" required value={form.email} onChange={e => set('email', e.target.value)}
                  placeholder="you@example.com" style={inputStyle} />
              </div>

              {/* Password row */}
              <div className="mr-fa-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>Password <span style={{ color: '#e91e8c' }}>*</span></label>
                  <input
                    type="password" required minLength={8} autoComplete="new-password"
                    value={form.password} onChange={e => { set('password', e.target.value); setPasswordError('') }}
                    placeholder="Min. 8 characters"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Confirm Password <span style={{ color: '#e91e8c' }}>*</span></label>
                  <input
                    type="password" required autoComplete="new-password"
                    value={form.confirmPassword} onChange={e => { set('confirmPassword', e.target.value); setPasswordError('') }}
                    placeholder="Repeat password"
                    style={inputStyle}
                  />
                </div>
              </div>
              {passwordError && (
                <p style={{ marginTop: -12, color: '#fca5a5', fontSize: 13 }}>{passwordError}</p>
              )}

              {/* Genre */}
              <div>
                <label style={labelStyle}>Genre(s) <span style={{ color: '#e91e8c' }}>*</span></label>
                <input type="text" required value={form.genre} onChange={e => set('genre', e.target.value)}
                  placeholder="e.g. Indie Rock, Electronic, Hip-Hop, R&B…" style={inputStyle} />
              </div>

              {/* Location */}
              <div>
                <label style={labelStyle}>Location <span style={{ color: '#e91e8c' }}>*</span></label>
                <input type="text" required value={form.location} onChange={e => set('location', e.target.value)}
                  placeholder="City, Country" style={inputStyle} />
              </div>

              {/* Music Type */}
              <div>
                <label style={labelStyle}>Music Type <span style={{ color: '#e91e8c' }}>*</span></label>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {MUSIC_TYPES.map(type => (
                    <button key={type} type="button" onClick={() => set('musicType', type)} style={{
                      padding: '10px 18px', borderRadius: 10, fontSize: 14, fontWeight: 600,
                      border: form.musicType === type ? '1.5px solid #e91e8c' : '1.5px solid rgba(255,255,255,0.15)',
                      background: form.musicType === type ? 'rgba(233,30,140,0.15)' : 'rgba(255,255,255,0.05)',
                      color: form.musicType === type ? '#f9a8d4' : 'rgba(255,255,255,0.6)',
                      cursor: 'pointer', transition: 'all 0.15s',
                    }}>
                      {type}
                    </button>
                  ))}
                </div>
                {!form.musicType && <input type="text" required value={form.musicType} onChange={() => {}} style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 1, height: 1 }} tabIndex={-1} aria-hidden />}
              </div>

              {/* Bio */}
              <div>
                <label style={labelStyle}>Short Bio or Description <span style={{ color: '#e91e8c' }}>*</span></label>
                <textarea required rows={5} value={form.bio} onChange={e => set('bio', e.target.value)}
                  placeholder="Tell us about your music, your style, where you perform, and why you want to join Musica Republica…"
                  style={{ ...inputStyle, height: 'auto', padding: '14px 16px', resize: 'vertical', lineHeight: 1.65 }} />
              </div>

              {/* Links */}
              <div>
                <label style={labelStyle}>Music Links <span style={{ color: 'rgba(255,255,255,0.35)', fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
                <textarea rows={2} value={form.links} onChange={e => set('links', e.target.value)}
                  placeholder="Links to your music, social media, website, SoundCloud, Spotify…"
                  style={{ ...inputStyle, height: 'auto', padding: '14px 16px', resize: 'vertical', lineHeight: 1.65 }} />
              </div>

              {/* Checkbox */}
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ marginTop: 2, flexShrink: 0 }}>
                  <input type="checkbox" id="agreed" checked={form.agreed} onChange={e => set('agreed', e.target.checked)}
                    style={{ width: 18, height: 18, accentColor: '#e91e8c', cursor: 'pointer' }} />
                </div>
                <label htmlFor="agreed" style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', lineHeight: 1.6, cursor: 'pointer' }}>
                  I understand this is an early-access founding application and that Founding Artist status grants community participation and early access benefits. <span style={{ color: '#e91e8c' }}>*</span>
                </label>
              </div>

              <button type="submit" disabled={status === 'loading'} style={{
                height: 58, borderRadius: 14, marginTop: 8,
                background: status === 'loading' ? 'rgba(233,30,140,0.5)' : '#e91e8c',
                color: '#fff', fontSize: 17, fontWeight: 700,
                border: 'none', cursor: status === 'loading' ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 24px rgba(233,30,140,0.4)', transition: 'opacity 0.2s',
              }}>
                {status === 'loading' ? 'Preparing Payment…' : 'Apply & Pay £30 — Secure Your Spot →'}
              </button>

              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', textAlign: 'center', margin: '10px 0 0' }}>
                One-time payment of £30 GBP · Processed securely via Stripe
              </p>
            </form>

            {/* Legal note */}
            <div style={{ marginTop: 28, padding: '18px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12 }}>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', lineHeight: 1.7, margin: 0 }}>
                <strong style={{ color: 'rgba(255,255,255,0.5)' }}>Legal note:</strong> Musica Republica is a creator-first ecosystem. Founding status grants community participation and early access benefits. No specific financial returns are promised or implied.
              </p>
            </div>

            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', marginTop: 16, textAlign: 'center' }}>
              Already have an account?{' '}
              <Link href="/login" style={{ color: 'rgba(255,255,255,0.55)', textDecoration: 'underline' }}>
                Log in here
              </Link>
            </p>
          </div>
      </section>

      <Footer />
    </div>
  )
}

export default function FoundingArtistsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ background: '#07091a' }} />}>
      <FoundingArtistsInner />
    </Suspense>
  )
}
