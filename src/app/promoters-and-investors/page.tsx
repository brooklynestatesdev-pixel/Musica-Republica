'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Footer from '@/components/Footer'
import { PLATFORM_MESSAGES } from '@/lib/platformMessages'

const INQUIRY_TYPES = [
  { value: 'promoter', label: 'Promoter' },
  { value: 'investor', label: 'Investor' },
  { value: 'tech_partner', label: 'Technology Partner' },
  { value: 'venue', label: 'Venue / Event Partner' },
  { value: 'brand', label: 'Brand Partner' },
  { value: 'other', label: 'Other' },
]

const HOW_HEARD = [
  'Search engine', 'Social media', 'Word of mouth', 'Industry event',
  'Press / media', 'Another artist', 'Email newsletter', 'Other',
]

function InquiryForm({ defaultType }: { defaultType?: string }) {
  const [form, setForm] = useState({
    name: '', company: '', email: '', type: defaultType || '',
    message: '', source: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  function set(k: string, v: string) {
    setForm(f => ({ ...f, [k]: v }))
    setError('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true); setError('')
    try {
      const res = await fetch('/api/partner-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Submission failed')
      setSent(true)
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div style={{ textAlign: 'center', padding: '48px 24px' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(124,58,237,0.2)', border: '2px solid rgba(124,58,237,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9d5cf7" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h3 style={{ fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 10 }}>Thank you.</h3>
        <p style={{ color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, maxWidth: 440, margin: '0 auto' }}>
          We&apos;ll be in touch within <strong style={{ color: '#fff' }}>3 business days</strong>. A confirmation has been sent to your email.
        </p>
      </div>
    )
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 10, padding: '13px 16px', fontSize: 15, color: '#fff', outline: 'none',
    transition: 'border-color 0.2s', boxSizing: 'border-box',
  }
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8,
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label style={labelStyle}>Full Name <span style={{ color: '#e91e8c' }}>*</span></label>
          <input type="text" required value={form.name} onChange={e => set('name', e.target.value)}
            placeholder="Your name" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Company / Organisation <span style={{ color: '#e91e8c' }}>*</span></label>
          <input type="text" required value={form.company} onChange={e => set('company', e.target.value)}
            placeholder="Your company" style={inputStyle} />
        </div>
      </div>
      <div>
        <label style={labelStyle}>Email Address <span style={{ color: '#e91e8c' }}>*</span></label>
        <input type="email" required value={form.email} onChange={e => set('email', e.target.value)}
          placeholder="you@company.com" style={inputStyle} />
      </div>
      <div>
        <label style={labelStyle}>Inquiry Type <span style={{ color: '#e91e8c' }}>*</span></label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {INQUIRY_TYPES.map(t => (
            <button key={t.value} type="button" onClick={() => set('type', t.value)} style={{
              padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              border: form.type === t.value ? '1.5px solid #7c3aed' : '1.5px solid rgba(255,255,255,0.12)',
              background: form.type === t.value ? 'rgba(124,58,237,0.18)' : 'rgba(255,255,255,0.04)',
              color: form.type === t.value ? '#9d5cf7' : 'rgba(255,255,255,0.55)',
              cursor: 'pointer', transition: 'all 0.15s',
            }}>{t.label}</button>
          ))}
        </div>
        {!form.type && <input type="text" required value={form.type} onChange={() => {}}
          style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 1, height: 1 }} tabIndex={-1} aria-hidden />}
      </div>
      <div>
        <label style={labelStyle}>Message <span style={{ color: '#e91e8c' }}>*</span></label>
        <textarea required rows={5} value={form.message} onChange={e => set('message', e.target.value)}
          minLength={20}
          placeholder="Tell us about your organisation, what you're looking for, and how you see a partnership working…"
          style={{ ...inputStyle, height: 'auto', padding: '13px 16px', resize: 'vertical', lineHeight: 1.65 }} />
      </div>
      <div>
        <label style={labelStyle}>How did you hear about us? <span style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
        <select value={form.source} onChange={e => set('source', e.target.value)}
          style={{ ...inputStyle, appearance: 'none', WebkitAppearance: 'none' }}>
          <option value="">Select…</option>
          {HOW_HEARD.map(h => <option key={h} value={h}>{h}</option>)}
        </select>
      </div>
      {error && (
        <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '12px 16px', color: '#fca5a5', fontSize: 14 }}>
          {error}
        </div>
      )}
      <button type="submit" disabled={submitting} style={{
        height: 56, borderRadius: 12, marginTop: 4,
        background: submitting ? 'rgba(124,58,237,0.5)' : 'linear-gradient(135deg,#7c3aed,#2563eb)',
        color: '#fff', fontSize: 16, fontWeight: 700,
        border: 'none', cursor: submitting ? 'not-allowed' : 'pointer',
        boxShadow: '0 4px 24px rgba(124,58,237,0.35)', transition: 'opacity 0.2s',
      }}>
        {submitting ? 'Submitting…' : 'Submit Inquiry →'}
      </button>
    </form>
  )
}

export default function PromotersAndInvestorsPage() {
  const [activeModal, setActiveModal] = useState<string | null>(null)

  return (
    <div style={{ background: '#0A0A0F', color: '#fff', minHeight: '100vh' }}>
      <style>{`
        @media (max-width: 767px) {
          .pi-hero-title { font-size: 38px !important; }
          .pi-two-col { grid-template-columns: 1fr !important; }
          .pi-three-col { grid-template-columns: 1fr !important; }
          .pi-stats { grid-template-columns: 1fr 1fr !important; }
          .pi-table { overflow-x: auto !important; }
          .pi-form-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* ═══ SECTION 1 — HERO ═══ */}
      <section id="hero" style={{
        position: 'relative', overflow: 'hidden', minHeight: '72vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '120px 24px 80px',
        background: 'linear-gradient(160deg, #0a0a0f 0%, #0e0520 50%, #0a0a0f 100%)',
      }}>
        {/* Ambient glow */}
        <div style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(201,168,76,0.08) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '60%', left: '30%', width: 400, height: 300, background: 'radial-gradient(ellipse, rgba(124,58,237,0.08) 0%, transparent 65%)', pointerEvents: 'none' }} />

        {/* Eyebrow */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.35)', borderRadius: 100, padding: '6px 22px', marginBottom: 32, position: 'relative' }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a84c' }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: '#c9a84c', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
            Promoters · Investors · Partners
          </span>
        </div>

        <h1 className="pi-hero-title" style={{
          fontSize: 'clamp(40px, 6vw, 76px)', fontWeight: 900, lineHeight: 1.05,
          letterSpacing: '-0.03em', textAlign: 'center', marginBottom: 24, position: 'relative',
          maxWidth: 860,
        }}>
          {PLATFORM_MESSAGES.primary}
        </h1>

        <p style={{ fontSize: 'clamp(16px, 2vw, 20px)', color: 'rgba(255,255,255,0.65)', textAlign: 'center', maxWidth: 640, lineHeight: 1.7, marginBottom: 48, position: 'relative' }}>
          Musica Republica is not another streaming platform.<br />
          It is <strong style={{ color: '#fff' }}>{PLATFORM_MESSAGES.tagline2}</strong> — a complete music ecosystem built for artists, fans, promoters, and investors.
        </p>

        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', position: 'relative' }}>
          <a href="#promoters" style={{
            display: 'inline-flex', alignItems: 'center', height: 56, padding: '0 36px', borderRadius: 12,
            background: 'linear-gradient(135deg,#7c3aed,#2563eb)', color: '#fff', fontSize: 16, fontWeight: 700, textDecoration: 'none',
            boxShadow: '0 6px 28px rgba(124,58,237,0.45)',
          }}>
            Explore Partnership Opportunities
          </a>
          <a href="#investors" style={{
            display: 'inline-flex', alignItems: 'center', height: 56, padding: '0 36px', borderRadius: 12,
            background: 'rgba(201,168,76,0.12)', color: '#c9a84c',
            border: '1.5px solid rgba(201,168,76,0.4)',
            fontSize: 16, fontWeight: 700, textDecoration: 'none',
          }}>
            Learn About Investment
          </a>
        </div>
      </section>

      {/* ═══ SECTION 2 — WHAT IS MUSICA REPUBLICA ═══ */}
      <section id="platform" style={{ padding: '80px 24px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#7c3aed', letterSpacing: '0.16em', textTransform: 'uppercase' }}>What Is Musica Republica</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,44px)', fontWeight: 900, letterSpacing: '-0.02em', marginTop: 12, marginBottom: 0 }}>
              {PLATFORM_MESSAGES.tagline2}
            </h2>
          </div>

          <div className="pi-three-col" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, marginBottom: 56 }}>
            {[
              {
                icon: '🎸',
                title: "The Artist's Headquarters",
                desc: "Artists get one profile, one public page, one login — connecting their music, merch, bookings, social links, and fan relationships in one place. Your entire career, headquartered here.",
              },
              {
                icon: '🎧',
                title: "The Fan's Discovery Hub",
                desc: 'Fans discover, preview, purchase, and follow artists directly. No algorithmic gatekeeping. No intermediary. Direct artist-to-fan connection, the way it should be.',
              },
              {
                icon: '🌐',
                title: 'The Music Ecosystem',
                desc: 'Promoters, labels, venues, and partners connect with independent artists at scale — with tools built for the modern music industry.',
              },
            ].map(card => (
              <div key={card.title} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '32px 28px' }}>
                <div style={{ fontSize: 36, marginBottom: 18 }}>{card.icon}</div>
                <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 12, letterSpacing: '-0.01em' }}>{card.title}</h3>
                <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, margin: 0 }}>{card.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', padding: '28px 0', borderTop: '1px solid rgba(255,255,255,0.07)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <p style={{ fontSize: 'clamp(20px,2.8vw,32px)', fontWeight: 900, letterSpacing: '-0.01em', color: '#fff', margin: 0 }}>
              {PLATFORM_MESSAGES.tagline1}
            </p>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 3 — WHY NOW ═══ */}
      <section id="opportunity" style={{ padding: '80px 24px', background: 'rgba(255,255,255,0.015)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#c9a84c', letterSpacing: '0.16em', textTransform: 'uppercase' }}>Why Now</span>
            <h2 style={{ fontSize: 'clamp(26px,4vw,42px)', fontWeight: 900, letterSpacing: '-0.02em', marginTop: 12, marginBottom: 0 }}>
              The Independent Music Market Has Never Been Bigger.
            </h2>
          </div>

          <div className="pi-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, marginBottom: 48 }}>
            {[
              { stat: '$43B+', label: 'Global recorded music market (2024)', sub: 'and growing' },
              { stat: '11M+', label: 'Independent artists worldwide', sub: 'seeking direct reach' },
              { stat: '56%', label: 'of consumers prefer direct artist connection', sub: 'over platform discovery' },
            ].map(s => (
              <div key={s.stat} style={{ textAlign: 'center', background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.18)', borderRadius: 18, padding: '36px 24px' }}>
                <p style={{ fontSize: 'clamp(36px,4.5vw,56px)', fontWeight: 900, color: '#c9a84c', margin: '0 0 10px', letterSpacing: '-0.03em' }}>{s.stat}</p>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: 600, margin: '0 0 4px', lineHeight: 1.4 }}>{s.label}</p>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', margin: 0 }}>{s.sub}</p>
              </div>
            ))}
          </div>

          <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', lineHeight: 1.75 }}>
              The music industry is fragmenting. Artists are leaving major platforms to own their audiences directly. Musica Republica is built for this moment — the infrastructure for the independent music economy.
            </p>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 4 — FOR PROMOTERS ═══ */}
      <section id="promoters" style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ marginBottom: 48 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#e91e8c', letterSpacing: '0.16em', textTransform: 'uppercase' }}>For Promoters</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,46px)', fontWeight: 900, letterSpacing: '-0.02em', marginTop: 12, marginBottom: 16 }}>
              Reach Artists Where They Work.
            </h2>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.6)', maxWidth: 600, lineHeight: 1.65 }}>
              Musica Republica gives promoters direct access to a curated network of independent artists — all in one place.
            </p>
          </div>

          <div className="pi-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 40 }}>
            {[
              { icon: '🔍', title: 'Direct Artist Discovery', desc: 'Browse and filter artists by genre, location, audience size, and activity level. No middlemen.' },
              { icon: '📣', title: 'Platform Visibility', desc: 'Promote events, showcases, and opportunities directly to artist profiles and fan feeds.' },
              { icon: '🚀', title: 'Early Ecosystem Access', desc: 'Join now as a founding promoter partner and establish your presence before the platform scales.' },
              { icon: '✅', title: 'Artist-Verified Profiles', desc: 'Every artist has completed a profile with music, bio, and contact info — no dead links.' },
              { icon: '📊', title: 'Performance Insights', desc: 'See which artists are trending, which tracks are most previewed, and which genres are growing.' },
            ].map(f => (
              <div key={f.title} style={{ display: 'flex', gap: 16, background: 'rgba(233,30,140,0.05)', border: '1px solid rgba(233,30,140,0.15)', borderRadius: 14, padding: '24px 22px' }}>
                <span style={{ fontSize: 26, flexShrink: 0 }}>{f.icon}</span>
                <div>
                  <h4 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>{f.title}</h4>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <a href="#contact" style={{
            display: 'inline-flex', alignItems: 'center', height: 52, padding: '0 32px', borderRadius: 10,
            background: '#e91e8c', color: '#fff', fontSize: 15, fontWeight: 700, textDecoration: 'none',
            boxShadow: '0 4px 24px rgba(233,30,140,0.4)',
          }}>
            Apply as a Promoter Partner →
          </a>
        </div>
      </section>

      {/* ═══ SECTION 5 — FOR INVESTORS ═══ */}
      <section id="investors" style={{ padding: '80px 24px', background: 'rgba(201,168,76,0.03)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ marginBottom: 48 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#c9a84c', letterSpacing: '0.16em', textTransform: 'uppercase' }}>For Investors</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,46px)', fontWeight: 900, letterSpacing: '-0.02em', marginTop: 12, marginBottom: 16 }}>
              An Ecosystem, Not Just a Platform.
            </h2>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.6)', maxWidth: 680, lineHeight: 1.65 }}>
              Musica Republica is building the infrastructure layer for independent music — a sticky, multi-revenue platform with network effects built in.
            </p>
          </div>

          <div className="pi-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginBottom: 48 }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '36px 32px' }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: '#c9a84c', marginBottom: 24 }}>The Opportunity</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  'Independent music is a multi-billion dollar addressable market',
                  'Artist tools and monetisation platforms are growing 3× faster than streaming',
                  'Direct monetisation (music sales, merch, bookings) — not ad-dependent revenue',
                  'Network effects: every new artist brings fans; every new fan drives artist retention',
                ].map(item => (
                  <li key={item} style={{ display: 'flex', gap: 12, fontSize: 15, color: 'rgba(255,255,255,0.7)', lineHeight: 1.55 }}>
                    <span style={{ color: '#c9a84c', flexShrink: 0, fontWeight: 700 }}>→</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '36px 32px' }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: '#7c3aed', marginBottom: 24 }}>Platform Strengths</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  'Artist-first design with low churn incentive — their entire HQ is here',
                  'Multiple revenue streams: transaction fees, subscriptions, featured placement, partner integrations',
                  'Founding Artist momentum creates supply-side lock-in',
                  'Global independent music market with local-first community strategy',
                ].map(item => (
                  <li key={item} style={{ display: 'flex', gap: 12, fontSize: 15, color: 'rgba(255,255,255,0.7)', lineHeight: 1.55 }}>
                    <span style={{ color: '#7c3aed', flexShrink: 0, fontWeight: 700 }}>→</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.25)', borderRadius: 16, padding: '28px 32px', marginBottom: 40, textAlign: 'center' }}>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700 }}>Platform Traction</p>
            <div style={{ display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { label: 'Artists Onboarded', val: 'Growing' },
                { label: 'Tracks Published', val: 'Growing' },
                { label: 'Fan Accounts', val: 'Growing' },
                { label: 'Countries', val: 'Global' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 22, fontWeight: 900, color: '#c9a84c', margin: '0 0 4px' }}>{s.val}</p>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', margin: 0 }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <a href="#contact" style={{
            display: 'inline-flex', alignItems: 'center', height: 52, padding: '0 32px', borderRadius: 10,
            background: 'rgba(201,168,76,0.15)', color: '#c9a84c',
            border: '1.5px solid rgba(201,168,76,0.4)',
            fontSize: 15, fontWeight: 700, textDecoration: 'none',
          }}>
            Request an Investor Brief →
          </a>
        </div>
      </section>

      {/* ═══ SECTION 6 — FOR PARTNERS ═══ */}
      <section id="partners" style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#06b6d4', letterSpacing: '0.16em', textTransform: 'uppercase' }}>For Partners</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,46px)', fontWeight: 900, letterSpacing: '-0.02em', marginTop: 12, marginBottom: 0 }}>
              Build With the Music Ecosystem.
            </h2>
          </div>

          <div className="pi-three-col" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, marginBottom: 40 }}>
            {[
              {
                badge: 'Technology',
                color: '#06b6d4',
                title: 'Technology Partners',
                desc: 'Integrate your tools — distribution, mastering, licensing, sync — directly into the artist workflow. Reach your target users where they work.',
              },
              {
                badge: 'Venue & Events',
                color: '#22c55e',
                title: 'Venue & Event Partners',
                desc: 'Connect your venue or festival to artists on the platform. Direct booking inquiry from artist profiles — no middleman needed.',
              },
              {
                badge: 'Brand',
                color: '#f59e0b',
                title: 'Brand & Sponsorship',
                desc: 'Associate your brand with a fast-growing, artist-first community. Ethical, non-intrusive sponsorship opportunities that artists and fans respect.',
              },
            ].map(tier => (
              <div key={tier.title} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '32px 28px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ display: 'inline-block', background: `rgba(${tier.color === '#06b6d4' ? '6,182,212' : tier.color === '#22c55e' ? '34,197,94' : '245,158,11'},0.12)`, border: `1px solid ${tier.color}33`, borderRadius: 100, padding: '4px 14px', marginBottom: 18 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: tier.color, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{tier.badge}</span>
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 12 }}>{tier.title}</h3>
                <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, margin: 0 }}>{tier.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <a href="#contact" style={{
              display: 'inline-flex', alignItems: 'center', height: 52, padding: '0 32px', borderRadius: 10,
              background: 'rgba(6,182,212,0.1)', color: '#06b6d4',
              border: '1.5px solid rgba(6,182,212,0.3)',
              fontSize: 15, fontWeight: 700, textDecoration: 'none',
            }}>
              Explore Partnership Options →
            </a>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 7 — REVENUE STREAMS ═══ */}
      <section id="revenue" style={{ padding: '80px 24px', background: 'rgba(255,255,255,0.015)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#7c3aed', letterSpacing: '0.16em', textTransform: 'uppercase' }}>Revenue Model</span>
            <h2 style={{ fontSize: 'clamp(26px,4vw,44px)', fontWeight: 900, letterSpacing: '-0.02em', marginTop: 12, marginBottom: 0 }}>
              Multiple Revenue Engines. One Platform.
            </h2>
          </div>

          <div className="pi-table" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ textAlign: 'left', padding: '14px 20px', color: 'rgba(255,255,255,0.5)', fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Revenue Stream</th>
                  <th style={{ textAlign: 'left', padding: '14px 20px', color: 'rgba(255,255,255,0.5)', fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Description</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { stream: '🎵 Music Sales Commission', desc: 'Platform fee on every track and album sold directly to fans' },
                  { stream: '🎤 Artist Subscriptions', desc: 'Monthly/annual plans for premium artist tools and analytics' },
                  { stream: '👤 Fan Subscriptions', desc: 'Fan club and exclusive content tiers for dedicated followers' },
                  { stream: '⭐ Featured Placement', desc: 'Promoted spots in Browse, Discover, and Homepage sections' },
                  { stream: '🛍️ Merch Transaction Fees', desc: 'Commission on physical and digital merch sales through profiles' },
                  { stream: '📅 Booking Facilitation', desc: 'Fee on confirmed bookings made through the platform' },
                  { stream: '🔗 Partner Integrations', desc: 'Revenue share with technology and service partners' },
                  { stream: '🎬 Licensing & Sync', desc: 'Platform-facilitated sync licensing for TV, film, and advertising' },
                ].map((row, i) => (
                  <tr key={row.stream} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.018)' }}>
                    <td style={{ padding: '16px 20px', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap' }}>{row.stream}</td>
                    <td style={{ padding: '16px 20px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.55 }}>{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: 15, marginTop: 32, lineHeight: 1.7, maxWidth: 680, margin: '32px auto 0' }}>
            Musica Republica is not dependent on advertising. Every revenue stream is tied to artist and fan value — making the business model resilient and scalable.
          </p>
        </div>
      </section>

      {/* ═══ SECTION 8 — ARTIST COMMUNITY IMPACT ═══ */}
      <section id="impact" style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#22c55e', letterSpacing: '0.16em', textTransform: 'uppercase' }}>Artist Impact</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,46px)', fontWeight: 900, letterSpacing: '-0.02em', marginTop: 12, marginBottom: 0 }}>
              Building a Fairer Music Industry.
            </h2>
          </div>

          <div className="pi-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginBottom: 48 }}>
            <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 18, padding: '36px 32px' }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: '#f87171', marginBottom: 18 }}>The Problem</h3>
              <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', lineHeight: 1.75 }}>
                Independent artists lose up to <strong style={{ color: '#fff' }}>70% of their earnings</strong> to intermediaries. They are forced to manage 8–12 different platforms just to run their career. Discovery is gated by algorithms they cannot control.
              </p>
            </div>
            <div style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: 18, padding: '36px 32px' }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: '#4ade80', marginBottom: 18 }}>The Musica Republica Approach</h3>
              <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', lineHeight: 1.75 }}>
                {PLATFORM_MESSAGES.tagline3} Artists keep more of what they earn. Fans connect directly. The platform amplifies, not extracts.
              </p>
            </div>
          </div>

          <blockquote style={{
            borderLeft: '3px solid #7c3aed', margin: '0 auto', maxWidth: 600,
            padding: '20px 28px', background: 'rgba(124,58,237,0.06)', borderRadius: '0 14px 14px 0',
          }}>
            <p style={{ fontSize: 18, fontStyle: 'italic', color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, margin: '0 0 12px' }}>
              &ldquo;Musica Republica gave me a real home for my music — not just a link in a bio.&rdquo;
            </p>
            <cite style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', fontStyle: 'normal' }}>— Artist testimonial (placeholder)</cite>
          </blockquote>
        </div>
      </section>

      {/* ═══ SECTION 9 — DIFFERENTIATION ═══ */}
      <section id="differentiation" style={{ padding: '80px 24px', background: 'rgba(255,255,255,0.015)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.16em', textTransform: 'uppercase' }}>Why Musica Republica</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,46px)', fontWeight: 900, letterSpacing: '-0.02em', marginTop: 12, marginBottom: 0 }}>
              Not Another Streaming Platform.
            </h2>
          </div>

          <div className="pi-table" style={{ overflowX: 'auto', marginBottom: 40 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ textAlign: 'left', padding: '14px 20px', color: 'rgba(255,255,255,0.5)', fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>What Artists Need</th>
                  <th style={{ textAlign: 'center', padding: '14px 20px', color: 'rgba(239,68,68,0.7)', fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Fragmented Today</th>
                  <th style={{ textAlign: 'center', padding: '14px 20px', color: '#c9a84c', fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Musica Republica</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Music distribution & sales', 'Separate platform', '✓ Built in'],
                  ['Fan following & messaging', 'Separate platform', '✓ Built in'],
                  ['Merch storefront', 'Separate platform', '✓ Built in'],
                  ['Booking & events', 'Separate platform', '✓ Built in'],
                  ['Public artist profile', 'Scattered across platforms', '✓ One profile'],
                  ['Analytics & insights', 'Fragmented data', '✓ Unified dashboard'],
                  ['Direct fan payment', 'Middleman dependent', '✓ Direct'],
                ].map(([need, fragmented, ours], i) => (
                  <tr key={need} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.018)' }}>
                    <td style={{ padding: '15px 20px', color: '#fff', fontWeight: 600 }}>{need}</td>
                    <td style={{ padding: '15px 20px', color: 'rgba(239,68,68,0.7)', textAlign: 'center', fontSize: 13 }}>{fragmented}</td>
                    <td style={{ padding: '15px 20px', color: '#c9a84c', textAlign: 'center', fontWeight: 700 }}>{ours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ textAlign: 'center', padding: '28px 0', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <p style={{ fontSize: 'clamp(18px,2.5vw,28px)', fontWeight: 900, color: '#fff', margin: '0 0 10px' }}>
              {PLATFORM_MESSAGES.tagline1}
            </p>
            <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.45)', margin: 0 }}>
              This is not a feature list. It is a philosophy.
            </p>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 10 — CONTACT ═══ */}
      <section id="contact" style={{ padding: '80px 24px 0' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#7c3aed', letterSpacing: '0.16em', textTransform: 'uppercase' }}>Get In Touch</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,46px)', fontWeight: 900, letterSpacing: '-0.02em', marginTop: 12, marginBottom: 16 }}>
              Ready to Connect?
            </h2>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.55)', maxWidth: 560, margin: '0 auto' }}>
              {PLATFORM_MESSAGES.missionStatement}
            </p>
          </div>

          {/* Contact cards */}
          <div className="pi-three-col" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, marginBottom: 56 }}>
            {[
              { type: 'Promoters', email: 'promoters@musicarepublica.com', color: '#e91e8c', icon: '📣' },
              { type: 'Investors', email: 'investors@musicarepublica.com', color: '#c9a84c', icon: '💼' },
              { type: 'Partners', email: 'partners@musicarepublica.com', color: '#06b6d4', icon: '🤝' },
            ].map(c => (
              <div key={c.type} style={{ textAlign: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '32px 24px' }}>
                <div style={{ fontSize: 32, marginBottom: 14 }}>{c.icon}</div>
                <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 10 }}>{c.type}</h3>
                <a href={`mailto:${c.email}`} style={{ fontSize: 13, color: c.color, textDecoration: 'none', wordBreak: 'break-all' }}>{c.email}</a>
              </div>
            ))}
          </div>

          {/* Inquiry form */}
          <div style={{ maxWidth: 680, margin: '0 auto', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 24, padding: '48px 40px' }}>
            <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8, textAlign: 'center' }}>Send an Inquiry</h3>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', textAlign: 'center', marginBottom: 32 }}>
              We&apos;ll respond within 3 business days.
            </p>
            <InquiryForm />
          </div>

          {/* Footer message */}
          <div style={{ textAlign: 'center', padding: '56px 24px 80px' }}>
            <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.04em' }}>
              {PLATFORM_MESSAGES.tagline3}
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
