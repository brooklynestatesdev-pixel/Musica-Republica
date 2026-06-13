export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Footer from '@/components/Footer'

type Status = 'inprogress' | 'comingsoon' | 'planned'

const PHASES: {
  number: number
  name: string
  subtitle: string
  status: Status
  features: { title: string; detail: string }[]
}[] = [
  {
    number: 1,
    name: 'Launch',
    subtitle: 'Where we are now',
    status: 'inprogress',
    features: [
      { title: 'Founding Artist Signups', detail: 'Applications open — collecting the first 1,000 founding members who will shape this platform.' },
      { title: 'Homepage & Community Activity', detail: 'Live platform showing community growth, artist signups, and platform momentum in real time.' },
      { title: 'Artist Application Forms', detail: 'Full founding artist application with genre, location, music type, and bio — now live.' },
      { title: 'Coming Soon Notices', detail: 'Every unbuilt area has intentional Coming Soon treatment — no empty or broken pages.' },
      { title: 'Artist Profiles & Track Uploads', detail: 'Artist pages with bio, photo, and music listings. Direct-to-fan sales with 80/20 splits.' },
      { title: 'Music Discovery', detail: 'Browse and Charts pages powered by real independent music from the Audius network.' },
    ],
  },
  {
    number: 2,
    name: 'Artist Tools',
    subtitle: 'Building the creative infrastructure',
    status: 'comingsoon',
    features: [
      { title: 'Advanced Artist Profiles', detail: 'Rich artist pages with photo galleries, tour dates, bio, social links, and full discography.' },
      { title: 'Global Music Discoverability', detail: 'SEO-optimised artist and track pages. Searchable by genre, location, and style worldwide.' },
      { title: 'Advanced Analytics Dashboard', detail: 'Deep play counts, revenue breakdowns, audience geography, and listener trend data.' },
      { title: 'Direct Upload Portal', detail: 'Self-serve track upload with cover art, pricing, metadata, and release scheduling.' },
      { title: 'Fan Subscriptions', detail: 'Monthly fan support tiers. Artists set their own pricing and exclusive content offers.' },
      { title: 'Social Login', detail: 'Google, Apple, and Facebook single sign-on for fast onboarding of artists and fans.' },
    ],
  },
  {
    number: 3,
    name: 'Ecosystem',
    subtitle: 'Connecting the full republic',
    status: 'planned',
    features: [
      { title: 'Promoter Hub', detail: 'A dedicated directory for promoters to discover independent artists and manage bookings.' },
      { title: 'Venue Discovery', detail: 'Searchable venue listings for artists to find and connect with live performance spaces.' },
      { title: 'Fan Participation Tools', detail: 'Fans vote on setlists, request songs, and participate in artist decisions as community members.' },
      { title: 'Artist–Promoter Matching', detail: 'Intelligent matching of artists and promoters based on genre, location, and audience size.' },
      { title: 'Local Scene Discovery', detail: 'City and region-based discovery so local fans find local artists and upcoming shows.' },
      { title: 'Mobile App (iOS & Android)', detail: 'Native mobile experience for artists, fans, and promoters on the go.' },
    ],
  },
  {
    number: 4,
    name: 'Expansion',
    subtitle: 'The full republic vision',
    status: 'planned',
    features: [
      { title: 'Crowdfunding', detail: 'Artists fund albums, tours, and projects directly through their fan community.' },
      { title: 'Merchandise Platform', detail: 'Integrated merch store for artists — physical and digital products, fulfilled globally.' },
      { title: 'VIP Fan Access', detail: 'Exclusive content tiers, backstage passes, early releases, and direct artist messaging.' },
      { title: 'Community Rewards', detail: 'Fans earn recognition and rewards for supporting artists early and consistently.' },
      { title: 'AI Music Integration', detail: 'Dedicated AI music section — human+AI collaborations and AI-native artists given full platform support.' },
      { title: 'Global Distribution', detail: 'One-click distribution to streaming platforms and digital stores worldwide from the Musica Republica dashboard.' },
    ],
  },
]

const STATUS_CONFIG: Record<Status, { label: string; color: string; bg: string; dot: string }> = {
  inprogress: { label: 'In Progress',  color: '#4ade80', bg: 'rgba(34,197,94,0.12)',  dot: '#22c55e' },
  comingsoon: { label: 'Coming Soon',  color: '#fbbf24', bg: 'rgba(245,158,11,0.12)', dot: '#f59e0b' },
  planned:    { label: 'Planned',      color: '#93c5fd', bg: 'rgba(96,165,250,0.12)', dot: '#60a5fa' },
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
            Musica Republica is built in four phases. Every founding artist has a seat at the table.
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
          .mr-rm-features { margin-left: 0 !important; }
          .mr-rm-quote { padding: 28px 20px !important; }
          .mr-rm-cta { padding: 36px 20px !important; }
          .mr-rm-cta-btns { flex-direction: column !important; align-items: stretch !important; }
          .mr-rm-cta-btns a { justify-content: center !important; text-align: center !important; }
        }
      `}</style>

      {/* ── Phases ── */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '80px 24px 40px' }}>
        {PHASES.map((phase, pi) => {
          const cfg = STATUS_CONFIG[phase.status]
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
                  background: phase.status === 'inprogress' ? 'linear-gradient(135deg,#1a2a6c,#22c55e)' : `${cfg.dot}20`,
                  border: `2px solid ${cfg.dot}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, fontWeight: 900, color: '#fff',
                  boxShadow: phase.status === 'inprogress' ? `0 0 20px ${cfg.dot}50` : 'none',
                }}>
                  {phase.number}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <h2 style={{ fontSize: 24, fontWeight: 800, color: '#fff', margin: 0 }}>
                      Phase {phase.number} — {phase.name}
                    </h2>
                    <span style={{ background: cfg.bg, color: cfg.color, fontSize: 12, fontWeight: 700, padding: '3px 12px', borderRadius: 100, border: `1px solid ${cfg.dot}40`, whiteSpace: 'nowrap' }}>
                      {cfg.label}
                    </span>
                  </div>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginTop: 4, marginBottom: 0 }}>{phase.subtitle}</p>
                </div>
              </div>

              {/* Features grid */}
              <div className="mr-rm-features" style={{ marginLeft: 66, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                {phase.features.map(f => (
                  <div key={f.title} style={{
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
                    {phase.status === 'inprogress' && (
                      <span style={{ marginLeft: 'auto', flexShrink: 0, background: cfg.bg, color: cfg.color, fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 100, whiteSpace: 'nowrap', alignSelf: 'flex-start' }}>
                        Live
                      </span>
                    )}
                  </div>
                ))}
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
            &ldquo;We are building this with the first 1,000. Your presence shapes what comes next.&rdquo;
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
            Founding Artists get direct input on our product roadmap. Apply now and help us build the platform that music deserves.
          </p>
          <div className="mr-rm-cta-btns" style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/founding-artists" style={{
              display: 'inline-flex', alignItems: 'center', height: 52,
              padding: '0 36px', borderRadius: 12,
              background: '#e91e8c', color: '#fff',
              fontSize: 16, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 4px 24px rgba(233,30,140,0.45)',
            }}>
              Apply For Founding Status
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
