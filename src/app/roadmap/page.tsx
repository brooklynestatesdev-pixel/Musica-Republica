export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Footer from '@/components/Footer'

type Status = 'active' | 'inprogress' | 'future'

const ROADMAP: { feature: string; status: Status; detail?: string }[] = [
  { feature: 'Artist Profiles',           status: 'active',     detail: 'Public artist pages with bio, photo, and track listings.' },
  { feature: 'Streaming Embeds',          status: 'active',     detail: 'YouTube, SoundCloud, and Spotify players embedded across the platform.' },
  { feature: 'Email Signup',              status: 'active',     detail: 'Artist and fan registration with secure password auth.' },
  { feature: 'Google Login',              status: 'active',     detail: 'One-click sign-in with Google accounts.' },
  { feature: 'Artist Discovery Sections', status: 'active',     detail: 'Curated discovery carousels: Trending, Indie, AI, Rising, and Live.' },
  { feature: 'Artist Application Form',   status: 'inprogress', detail: 'Founding artist submission portal — collecting applications now.' },
  { feature: 'Direct Artist Upload Portal', status: 'inprogress', detail: 'Self-serve track upload with cover art, pricing, and metadata.' },
  { feature: 'Artist Dashboard',          status: 'inprogress', detail: 'Full earnings, analytics, and release management hub.' },
  { feature: 'Facebook Login',            status: 'inprogress', detail: 'Social sign-in integration — in staging and testing.' },
  { feature: 'Apple Login',               status: 'inprogress', detail: 'Sign in with Apple — in review and integration.' },
  { feature: 'Mobile App',                status: 'future',     detail: 'Native iOS and Android experience for artists and fans.' },
  { feature: 'Advanced Analytics',        status: 'future',     detail: 'Deep play counts, revenue breakdowns, audience geography, and trends.' },
  { feature: 'Live Venue Directory',      status: 'future',     detail: 'Searchable venue listings with artist booking and event promotion.' },
]

const STATUS_CONFIG: Record<Status, { label: string; bg: string; text: string; dot: string; icon: string }> = {
  active:     { label: 'Active',          bg: 'rgba(34,197,94,0.12)',  text: '#4ade80', dot: '#22c55e', icon: '✅' },
  inprogress: { label: 'In Progress',     bg: 'rgba(245,158,11,0.12)', text: '#fbbf24', dot: '#f59e0b', icon: '🔄' },
  future:     { label: 'Future Release',  bg: 'rgba(96,165,250,0.12)', text: '#93c5fd', dot: '#60a5fa', icon: '🔵' },
}

export default function RoadmapPage() {
  const grouped = {
    active:     ROADMAP.filter(r => r.status === 'active'),
    inprogress: ROADMAP.filter(r => r.status === 'inprogress'),
    future:     ROADMAP.filter(r => r.status === 'future'),
  }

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
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 680, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 28 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#93c5fd', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Live Development</span>
          </div>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 900, letterSpacing: '-0.025em', marginBottom: 20 }}>
            What We&apos;re Building
          </h1>
          <p style={{ fontSize: 'clamp(17px, 2vw, 21px)', color: 'rgba(255,255,255,0.68)', lineHeight: 1.65, maxWidth: 520, margin: '0 auto 36px' }}>
            Musica Republica is actively in development. Here&apos;s where we are and where we&apos;re heading.
          </p>

          {/* Legend */}
          <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
            {(Object.entries(STATUS_CONFIG) as [Status, typeof STATUS_CONFIG[Status]][]).map(([, cfg]) => (
              <div key={cfg.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
                <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', fontWeight: 500 }}>{cfg.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Roadmap Sections ── */}
      <div style={{ maxWidth: 860, margin: '0 auto', padding: '80px 24px 100px' }}>

        {((['active', 'inprogress', 'future'] as Status[])).map(status => {
          const cfg = STATUS_CONFIG[status]
          const items = grouped[status]
          return (
            <div key={status} style={{ marginBottom: 64 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: cfg.dot, flexShrink: 0, boxShadow: `0 0 10px ${cfg.dot}` }} />
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#fff', margin: 0 }}>{cfg.label}</h2>
                <span style={{ background: cfg.bg, color: cfg.text, fontSize: 13, fontWeight: 600, padding: '3px 12px', borderRadius: 100, border: `1px solid ${cfg.dot}40` }}>
                  {items.length} feature{items.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {items.map((item, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 18,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderLeft: `3px solid ${cfg.dot}`,
                    borderRadius: 14,
                    padding: '20px 24px',
                  }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.dot, flexShrink: 0, marginTop: 7 }} />
                    <div>
                      <p style={{ fontSize: 17, fontWeight: 700, color: '#fff', marginBottom: 5 }}>{item.feature}</p>
                      {item.detail && (
                        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.52)', lineHeight: 1.6, margin: 0 }}>{item.detail}</p>
                      )}
                    </div>
                    <span style={{ marginLeft: 'auto', flexShrink: 0, background: cfg.bg, color: cfg.text, fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 100, whiteSpace: 'nowrap' }}>
                      {cfg.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}

        {/* CTA */}
        <div style={{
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
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/artist-apply" style={{
              display: 'inline-flex', alignItems: 'center', height: 52,
              padding: '0 36px', borderRadius: 12,
              background: '#e91e8c', color: '#fff',
              fontSize: 16, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 4px 24px rgba(233,30,140,0.45)',
            }}>
              Apply as Founding Artist
            </Link>
            <Link href="/" style={{
              display: 'inline-flex', alignItems: 'center', height: 52,
              padding: '0 36px', borderRadius: 12,
              background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.8)',
              border: '1.5px solid rgba(255,255,255,0.18)',
              fontSize: 16, fontWeight: 600, textDecoration: 'none',
            }}>
              Back to Home
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
