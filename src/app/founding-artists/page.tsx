'use client'

export const dynamic = 'force-dynamic'

import { useCallback, useState, useEffect } from 'react'
import Link from 'next/link'
import Footer from '@/components/Footer'
import { trackEvent } from '@/lib/analytics'

const BENEFITS = [
  { title: 'Founder recognition', desc: 'A proposed founder marker recognising early supporters. Profile placement and permanence are not guaranteed.' },
  { title: 'A voice in the conversation', desc: 'We propose inviting founders to share feedback as the product develops; specific access or influence is not guaranteed.' },
  { title: 'Community recognition', desc: 'A proposed way to acknowledge early participation in the Musica Republica community.' },
  { title: 'Feedback opportunities', desc: 'Founders may be invited to provide product feedback. No feature access or delivery schedule is promised.' },
  { title: 'Early community participation', desc: 'Join the founding community while the product is developing. This does not guarantee promotion or preferential placement.' },
  { title: 'Help shape the direction', desc: 'Your perspective can inform our work, but founding status does not grant equity, returns, or a guaranteed product outcome.' },
]

function FoundingArtistsInner() {
  const [stats, setStats] = useState<{ verifiedCount: number; remaining: number; limit: number } | null>(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState(false)

  const loadStats = useCallback(async () => {
    setStatsLoading(true)
    setStatsError(false)
    setStats(null)
    try {
      const response = await fetch('/api/founding-artist/stats', { cache: 'no-store' })
      if (!response.ok) throw new Error('Unable to load founding artist availability')
      const result = await response.json()
      if (
        !Number.isInteger(result?.verifiedCount) ||
        !Number.isInteger(result?.remaining) ||
        !Number.isInteger(result?.limit) ||
        result.verifiedCount < 0 ||
        result.remaining < 0 ||
        result.limit !== 1000 ||
        result.verifiedCount + result.remaining !== result.limit
      ) throw new Error('Invalid founding artist statistics')
      setStats({ verifiedCount: result.verifiedCount, remaining: result.remaining, limit: result.limit })
    } catch {
      setStatsError(true)
    } finally {
      setStatsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadStats()
  }, [loadStats])

  const pct = stats ? Math.round((stats.verifiedCount / stats.limit) * 100) : 0

  return (
    <div className="min-h-screen" style={{ background: '#07091a', color: '#fff' }}>
      <style>{`
        @keyframes pulseDot { 0%,100%{opacity:1} 50%{opacity:0.35} }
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
            The First 1,000 Will Help Shape the Future of Independent Music.
          </h1>

          <p style={{ fontSize: 'clamp(17px, 2vw, 20px)', fontWeight: 700, color: '#fff', marginBottom: 12, margin: '0 auto 12px' }}>
            Connect Your Entire Music World In One Place.
          </p>
          <p style={{ fontSize: 'clamp(16px, 1.8vw, 19px)', color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, marginBottom: 52, maxWidth: 560, margin: '0 auto 52px' }}>
            A home for independent artists and fans. Artist profiles and account workflows are in beta / limited availability.
          </p>

          <div style={{ marginBottom: 32 }}>
            <a href="#founding-payment" className="btn-primary">Explore £25 Founding Artist membership</a>
          </div>
          <div className="mr-fa-counter" style={{
            display: 'inline-flex', flexDirection: 'column', alignItems: 'center',
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(233,30,140,0.3)',
            borderRadius: 24, padding: '32px 56px',
            marginBottom: 52,
          }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#f9a8d4', letterSpacing: '0.12em', textTransform: 'uppercase', margin: '0 0 14px' }}>Founding Artist availability</p>
            {statsLoading ? (
              <p role="status" style={{ fontSize: 16, color: 'rgba(255,255,255,0.65)', margin: 0 }}>Loading current availability…</p>
            ) : statsError || !stats ? (
              <div role="alert">
                <p style={{ fontSize: 16, color: '#f9a8d4', margin: '0 0 12px' }}>Current availability could not be loaded. No slot count is shown.</p>
                <button type="button" onClick={() => void loadStats()} style={{ border: '1px solid rgba(249,168,212,0.5)', background: 'transparent', color: '#fff', borderRadius: 10, padding: '10px 16px', cursor: 'pointer' }}>Retry</button>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
                  <span className="mr-fa-counter-num" style={{ fontSize: 80, fontWeight: 900, color: '#e91e8c', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{stats.remaining.toLocaleString()}</span>
                  <span style={{ color: 'rgba(255,255,255,0.55)' }}>remaining</span>
                </div>
                <p style={{ fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,0.7)', margin: '0 0 16px' }}>{stats.verifiedCount > 0 ? `${stats.verifiedCount.toLocaleString()} verified of ${stats.limit.toLocaleString()} places` : 'Founding Artist places are available.'}</p>
                {stats.verifiedCount > 0 && <div className="mr-fa-bar" style={{ width: 240, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg,#e91e8c,#f59e0b)', borderRadius: 3 }} />
                </div>}
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── Benefits ── */}
      <section style={{ padding: '100px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 14 }}>PROPOSED Founding Artist Benefits</p>
          <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 16 }}>
            The First 1,000 Will Help Shape the Future of Independent Music.
          </h2>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.55)', maxWidth: 520, margin: '0 auto' }}>
            Founder benefits below are proposed community ideas, not guaranteed services, promotion, commercial terms, or financial outcomes.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 22 }}>
          {BENEFITS.map((b, i) => (
              <div key={i} style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: 20, padding: '32px 28px',
            }}>
              <div aria-hidden="true" style={{ width: 34, height: 3, marginBottom: 20, borderRadius: 2, background: 'linear-gradient(90deg,#e91e8c,#f59e0b)' }} />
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
          <div style={{ fontSize: 56, fontWeight: 900, background: 'linear-gradient(135deg, #f59e0b, #e91e8c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 12, lineHeight: 1 }}>80 / 20</div>
          <p style={{ fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 10 }}>Current transaction allocation rule</p>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.58)', maxWidth: 480, margin: '0 auto', lineHeight: 1.65 }}>
            The current rule is 80% to the artist and 20% to the platform. This does not mean automatic payouts: transfers are not promised, and no revised commercial terms are implied.
          </p>
        </div>
      </section>

      {/* ── Hosted payment ── */}
      <section id="founding-payment" style={{ maxWidth: 680, margin: '0 auto', padding: '40px 24px 100px', scrollMarginTop: 90 }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: 100, padding: '6px 20px', marginBottom: 24 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#f59e0b', animation: 'pulseDot 2s infinite' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Founding Artist Payment</span>
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 14 }}>
            Pay With Tide
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.55)', lineHeight: 1.65 }}>
            Founding Artist membership is £25 GBP once, with no founder renewal fee, manually verified by our team in Tide. Normal membership is separate: a seven-day trial followed by €10 EUR per month.
          </p>
        </div>

        {/* P20 — Manifesto message block */}
        <div style={{ textAlign: 'center', padding: '32px 28px', marginBottom: 40, background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 20 }}>
          <p style={{ fontSize: 'clamp(16px,2.2vw,22px)', fontWeight: 800, color: '#fff', lineHeight: 1.55, marginBottom: 14 }}>
            Not Just a Platform — A Music Republic.
          </p>
          <p style={{ fontSize: 'clamp(14px,1.6vw,17px)', color: 'rgba(255,255,255,0.65)', lineHeight: 1.75, maxWidth: 520, margin: '0 auto 18px' }}>
            Founding membership has no monthly or yearly founder renewal fee. Normal membership has a seven-day trial and €10 monthly price; existing artists retain current access until a migration and usable billing route are approved.
          </p>
          <p style={{ fontSize: 'clamp(13px,1.4vw,15px)', fontWeight: 700, color: '#9d5cf7', letterSpacing: '0.05em', margin: 0 }}>
            Connect Your Entire Music World In One Place.
          </p>
        </div>

        <div className="mr-fa-form-card" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 24, padding: '48px 40px' }}>
            <h3 style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>Continue to payment</h3>
            <p style={{ color: 'rgba(255,255,255,0.75)', lineHeight: 1.7, marginBottom: 24 }}>
              Create an artist account with a seven-day trial. If you choose £25 GBP one-time Founding Artist membership, pay through Tide and submit the transaction reference for manual verification. The founder checkout is not the €10 EUR monthly checkout.
            </p>
            <Link href="/artist/payment"
              onClick={() => trackEvent('founding_artist_payment_clicked', { provider: 'tide', source: 'founding_artists' })}
              className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 58, borderRadius: 14, background: '#e91e8c', color: '#fff', fontSize: 17, fontWeight: 700, textAlign: 'center', padding: '14px 20px' }}>
              Continue to artist payment →
            </Link>
            <div style={{ marginTop: 24, color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 1.7 }}>
              <p>Founder status is available only to paid members whose payment has been verified manually in Tide. Submitting a reference does not itself verify membership. Your regular artist dashboard and tools do not require this upgrade.</p>
              <p style={{ marginTop: 12 }}>
                If you already paid, sign in and submit your reference—do not pay again. For help contact <a href="mailto:build@musicarepublica.com" style={{ color: '#f9a8d4', textDecoration: 'underline' }}>build@musicarepublica.com</a>. Never send card details or passwords.
              </p>
              <p style={{ marginTop: 12 }}>If Tide says the link is unavailable, contact us before attempting another payment.</p>
              <Link href="/signup/artist" style={{ display: 'inline-block', marginTop: 16, color: '#f9a8d4', textDecoration: 'underline' }}>Create an artist account</Link>
            </div>

            {/* Legal note */}
            <div style={{ marginTop: 28, padding: '18px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12 }}>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', lineHeight: 1.7, margin: 0 }}>
                <strong style={{ color: 'rgba(255,255,255,0.5)' }}>Important:</strong> The benefits described above are proposals, not guarantees. Founder status grants no equity, investment return, guaranteed promotion, fee discount, or automatic payout.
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
  return <FoundingArtistsInner />
}
