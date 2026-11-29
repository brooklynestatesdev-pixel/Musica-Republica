export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Footer from '@/components/Footer'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({
  title: 'Product Roadmap',
  description: 'See what is live, in beta, in development and planned for Musica Republica. Follow progress on artist tools, memberships and music discovery.',
  path: '/roadmap',
})

type Status = 'live' | 'beta' | 'development' | 'planned'

const PHASES: {
  number: number
  name: string
  subtitle: string
  features: { title: string; detail: string; status: Status }[]
}[] = [
  {
    number: 1,
    name: 'Current platform',
    subtitle: 'What is available, and what remains in limited availability',
    features: [
      { title: 'Public information pages', detail: 'Homepage, Founding Artist information and this roadmap are present. This status applies to these public pages, not every product workflow.', status: 'live' },
      { title: 'Artist credentials and account workflows', detail: 'Beta / limited availability pending current end-to-end tests by the main team.', status: 'beta' },
      { title: 'Artist profiles and music workflows', detail: 'Beta / limited availability pending current end-to-end tests by the main team.', status: 'beta' },
      { title: 'Artist memberships', detail: 'Normal artists: seven-day trial then €10 EUR monthly. Founders: £25 GBP once, manually verified, with no founder renewal fee. EUR checkout needs an approved compatible method.', status: 'beta' },
      { title: 'Transaction allocation and transfers', detail: 'The current transaction rule is 80% artist / 20% platform. Payouts are not automatic; transfers are manual and no transfer timing is promised.', status: 'beta' },
      { title: 'Withdrawals and refunds', detail: 'Handled manually only. No automated withdrawal or refund workflow is claimed.', status: 'beta' },
      { title: 'Progressive Web App', detail: 'PWA source exists; installation has not been tested.', status: 'beta' },
    ],
  },
  {
    number: 2,
    name: 'In development',
    subtitle: 'Work underway; scope and delivery are not guaranteed',
    features: [
      { title: 'Music Video Studio — Partnership in Development', detail: 'Partnership discussions or work are in development. No partner is named and no provider, feature, or service is promised.', status: 'development' },
    ],
  },
  {
    number: 3,
    name: 'Planned connections',
    subtitle: 'Ideas for future development, not currently launched',
    features: [
      { title: 'Google and Facebook sign-in', detail: 'OAuth is not configured.', status: 'planned' },
      { title: 'Apple sign-in', detail: 'Apple sign-in has not been implemented.', status: 'planned' },
      { title: 'Paid fan memberships', detail: 'Not launched.', status: 'planned' },
      { title: 'Merchandise', detail: 'Not launched.', status: 'planned' },
      { title: 'Promoter and venue tools', detail: 'Future concepts; no booking or directory service is currently promised.', status: 'planned' },
    ],
  },
  {
    number: 4,
    name: 'Mobile and wider ecosystem',
    subtitle: 'Longer-term ideas; status is specific to each item',
    features: [
      { title: 'Android app', detail: 'Android source exists, but there is no verified release evidence.', status: 'beta' },
      { title: 'iOS app', detail: 'No iOS app has been found.', status: 'planned' },
      { title: 'Crowdfunding', detail: 'A future concept; no funding service is currently available.', status: 'planned' },
      { title: 'Additional artist and fan features', detail: 'Potential future work, subject to research and development.', status: 'planned' },
    ],
  },
]

const STATUS_CONFIG: Record<Status, { label: string; color: string; bg: string; dot: string }> = {
  live: { label: 'Live and Tested', color: '#4ade80', bg: 'rgba(34,197,94,0.12)', dot: '#22c55e' },
  beta: { label: 'Beta / Limited Availability', color: '#fbbf24', bg: 'rgba(245,158,11,0.12)', dot: '#f59e0b' },
  development: { label: 'In Development', color: '#d8b4fe', bg: 'rgba(168,85,247,0.12)', dot: '#a855f7' },
  planned: { label: 'Planned / Coming Soon', color: '#93c5fd', bg: 'rgba(96,165,250,0.12)', dot: '#60a5fa' },
}

export default function RoadmapPage() {
  return (
    <div className="min-h-screen" style={{ background: '#07091a', color: '#fff' }}>

      {/* ── Header ── */}
      <section style={{
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #0a0510 0%, #1a0533 60%, #0a0510 100%)',
        padding: '100px 24px 80px',
        textAlign: 'center',
      }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 700, height: 400, background: 'radial-gradient(ellipse, rgba(124,58,237,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 720, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 28 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px #22c55e', animation: 'pulseDot 2s ease-in-out infinite' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#4ade80', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Built Openly</span>
          </div>
          <h1 style={{ fontSize: 'clamp(32px, 4.5vw, 60px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.08, marginBottom: 20 }}>
            Where We Are Going —<br />Built Openly, Built With You
          </h1>
          <p style={{ fontSize: 'clamp(17px, 2vw, 20px)', color: 'rgba(255,255,255,0.6)', lineHeight: 1.65, maxWidth: 540, margin: '0 auto 36px' }}>
            This roadmap separates current, limited, in-development, and planned work. Statuses are feature-specific, not delivery promises.
          </p>

          {/* Status legend */}
          <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap' }}>
            {(Object.values(STATUS_CONFIG)).map(cfg => (
              <div key={cfg.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
                <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>{cfg.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        @keyframes pulseDot { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @media (max-width: 767px) {
          .mr-rm-features { margin-left: 0 !important; grid-template-columns: minmax(0, 1fr) !important; }
          .mr-rm-card { min-width: 0; flex-wrap: wrap; }
          .mr-rm-status { white-space: normal !important; max-width: 100%; text-align: center; }
          .mr-rm-phase-title { font-size: 20px !important; }
          .mr-rm-quote { padding: 28px 20px !important; }
          .mr-rm-cta { padding: 36px 20px !important; }
          .mr-rm-cta-btns { flex-direction: column !important; align-items: stretch !important; }
          .mr-rm-cta-btns a { justify-content: center !important; text-align: center !important; }
        }
      `}</style>

      {/* ── Phases ── */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '80px 24px 40px' }}>
        {PHASES.map((phase, pi) => {
          return (
            <div key={phase.number} style={{ marginBottom: 72, position: 'relative' }}>
              {/* Connector line */}
              {pi < PHASES.length - 1 && (
                <div style={{ position: 'absolute', left: 23, top: 56, bottom: -40, width: 2, background: 'rgba(255,255,255,0.07)' }} />
              )}

              {/* Phase header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 28 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                  background: 'linear-gradient(135deg,#4c1d95,#e91e8c)',
                  border: '2px solid rgba(233,30,140,0.7)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, fontWeight: 900, color: '#fff',
                  boxShadow: '0 0 20px rgba(233,30,140,0.18)',
                }}>
                  {phase.number}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <h2 className="mr-rm-phase-title" style={{ fontSize: 24, fontWeight: 800, color: '#fff', margin: 0 }}>
                      Phase {phase.number} — {phase.name}
                    </h2>
                  </div>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginTop: 4, marginBottom: 0 }}>{phase.subtitle}</p>
                </div>
              </div>

              {/* Features grid */}
              <div className="mr-rm-features" style={{ marginLeft: 66, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 14 }}>
                {phase.features.map(f => {
                  const cfg = STATUS_CONFIG[f.status]
                  return (
                  <div key={f.title} className="mr-rm-card" style={{
                    display: 'flex', alignItems: 'flex-start', gap: 14,
                    background: 'rgba(255,255,255,0.03)',
                    border: `1px solid rgba(255,255,255,0.07)`,
                    borderLeft: `3px solid ${cfg.dot}`,
                    borderRadius: 14,
                    padding: '18px 20px',
                  }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: cfg.dot, flexShrink: 0, marginTop: 6 }} />
                    <div>
                      <p style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 5 }}>{f.title}</p>
                      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.48)', lineHeight: 1.65, margin: 0 }}>{f.detail}</p>
                    </div>
                    <span className="mr-rm-status" style={{ marginLeft: 'auto', flexShrink: 0, background: cfg.bg, color: cfg.color, fontSize: 11, fontWeight: 700, padding: '4px 8px', borderRadius: 100, alignSelf: 'flex-start', maxWidth: 175, lineHeight: 1.4 }}>
                      {cfg.label}
                    </span>
                  </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Closing statement ── */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px 40px' }}>
        <div className="mr-rm-quote" style={{
          background: 'linear-gradient(135deg, rgba(245,158,11,0.08) 0%, rgba(124,58,237,0.08) 100%)',
          border: '1px solid rgba(245,158,11,0.2)',
          borderLeft: '4px solid #f59e0b',
          borderRadius: 20,
          padding: '40px 40px',
          marginBottom: 48,
        }}>
          <p style={{ fontSize: 22, fontWeight: 700, fontStyle: 'italic', color: 'rgba(255,255,255,0.9)', lineHeight: 1.65, margin: 0 }}>
            Normal membership starts with a seven-day trial, then €10 EUR monthly. Founding Artist membership is £25 GBP once, manually verified in Tide, with no founder renewal fee. Proposed benefits are not guarantees.
          </p>
        </div>

        {/* CTA */}
        <div className="mr-rm-cta" style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(233,30,140,0.10) 100%)',
          border: '1px solid rgba(124,58,237,0.25)',
          borderRadius: 24,
          padding: '48px 40px',
          textAlign: 'center',
        }}>
          <h3 style={{ fontSize: 26, fontWeight: 800, marginBottom: 12 }}>Want to shape what we build?</h3>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.62)', marginBottom: 32, lineHeight: 1.65 }}>
            Start a seven-day artist trial or read about one-time founder membership. Existing access remains preserved until a usable payment route and migration terms are approved. No promotion, equity or financial return is promised.
          </p>
          <div className="mr-rm-cta-btns" style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/founding-artists" style={{
              display: 'inline-flex', alignItems: 'center', height: 52,
              padding: '0 36px', borderRadius: 12,
              background: '#e91e8c', color: '#fff',
              fontSize: 16, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 4px 24px rgba(233,30,140,0.45)',
            }}>
              Founding Artist membership
            </Link>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 52,
              padding: '0 36px', borderRadius: 12,
              background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.8)',
              border: '1.5px solid rgba(255,255,255,0.18)',
              fontSize: 16, fontWeight: 600, textDecoration: 'none',
            }}>
              Start a seven-day artist trial
            </Link>
            <Link href="/about" style={{
              display: 'inline-flex', alignItems: 'center', height: 52,
              padding: '0 36px', borderRadius: 12,
              background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.8)',
              border: '1.5px solid rgba(255,255,255,0.18)',
              fontSize: 16, fontWeight: 600, textDecoration: 'none',
            }}>
              About The Republic
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
