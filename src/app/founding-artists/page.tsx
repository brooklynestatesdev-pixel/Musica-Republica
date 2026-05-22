export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Image from 'next/image'
import Footer from '@/components/Footer'

const BENEFITS = [
  {
    icon: '🎯',
    title: 'Featured Placement',
    desc: 'Your profile and tracks placed prominently across the platform — seen by every visitor during our launch phase.',
  },
  {
    icon: '📣',
    title: 'Early Promotion',
    desc: 'Priority inclusion in our social media rollout, newsletter, and press coverage as we grow our audience.',
  },
  {
    icon: '⚡',
    title: 'Priority Access to New Features',
    desc: 'Be first to use direct upload, advanced analytics, and every new tool we ship — before anyone else.',
  },
  {
    icon: '💰',
    title: 'Early Monetisation Access',
    desc: 'Get priority access to future revenue streams, fan subscriptions, and exclusive release tools.',
  },
  {
    icon: '🌍',
    title: 'Global Independent Community',
    desc: 'Join a growing network of musicians, AI creators, songwriters, and live performers shaping the new era of music.',
  },
]

const QUOTES = [
  { text: 'Being a founding artist means being part of something before it blows up. This is that moment.', name: 'Indie Artist, Beta Tester' },
  { text: 'Musica Republica actually listens to artists. It feels like the platform we always needed.', name: 'Electronic Producer, Beta Tester' },
]

export default function FoundingArtistsPage() {
  return (
    <div className="min-h-screen" style={{ background: '#07091a', color: '#fff' }}>

      {/* ── Hero ── */}
      <section style={{
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #0a0510 0%, #1a0533 50%, #2d0a5e 100%)',
        padding: '120px 24px 100px',
        textAlign: 'center',
      }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(124,58,237,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '20%', right: '10%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(233,30,140,0.10) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 2, maxWidth: 760, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: 100, padding: '6px 18px', marginBottom: 32 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Limited Places Available</span>
          </div>

          <h1 style={{ fontSize: 'clamp(36px, 5.5vw, 68px)', fontWeight: 900, lineHeight: 1.08, letterSpacing: '-0.025em', marginBottom: 24 }}>
            Become One of Musica Republica's{' '}
            <span style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #e91e8c 60%, #a855f7 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Founding Artists
            </span>
          </h1>

          <p style={{ fontSize: 'clamp(18px, 2.2vw, 22px)', color: 'rgba(255,255,255,0.78)', lineHeight: 1.65, marginBottom: 44, maxWidth: 600, margin: '0 auto 44px' }}>
            Join a select group of independent musicians and AI creators helping shape the future of music discovery.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/artist-apply" style={{
              display: 'inline-flex', alignItems: 'center', height: 56,
              padding: '0 36px', borderRadius: 14,
              background: '#e91e8c', color: '#fff',
              fontSize: 17, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 6px 32px rgba(233,30,140,0.5)',
            }}>
              Apply to Be a Founding Artist →
            </Link>
            <Link href="/roadmap" style={{
              display: 'inline-flex', alignItems: 'center', height: 56,
              padding: '0 36px', borderRadius: 14,
              background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.85)',
              border: '1.5px solid rgba(255,255,255,0.2)',
              fontSize: 17, fontWeight: 600, textDecoration: 'none',
            }}>
              See Our Roadmap
            </Link>
          </div>
        </div>
      </section>

      {/* ── What You Get ── */}
      <section style={{ padding: '100px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 14 }}>Founding Artist Benefits</p>
          <h2 style={{ fontSize: 'clamp(30px, 3.5vw, 48px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 16 }}>
            What You Get as a Founding Artist
          </h2>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.6)', maxWidth: 520, margin: '0 auto' }}>
            More than early access — a partnership in building something that puts artists first.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {BENEFITS.map((b, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: 20,
              padding: '32px 28px',
              transition: 'border-color 0.2s',
            }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>{b.icon}</div>
              <h3 style={{ fontSize: 19, fontWeight: 700, marginBottom: 10, color: '#fff' }}>{b.title}</h3>
              <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.62)', lineHeight: 1.7 }}>{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Revenue Share Callout ── */}
      <section style={{ margin: '0 24px 80px', maxWidth: 900, marginLeft: 'auto', marginRight: 'auto' }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(233,30,140,0.10) 100%)',
          border: '1px solid rgba(124,58,237,0.3)',
          borderRadius: 24,
          padding: '56px 48px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 72, fontWeight: 900, background: 'linear-gradient(135deg, #f59e0b, #e91e8c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 12, lineHeight: 1 }}>80%</div>
          <p style={{ fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 10 }}>Revenue goes directly to you</p>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.62)', maxWidth: 480, margin: '0 auto', lineHeight: 1.65 }}>
            Artists keep 80% of every sale. No label. No manager. No middleman. You own your music and your income.
          </p>
        </div>
      </section>

      {/* ── Quotes ── */}
      <section style={{ padding: '0 24px 100px', maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          {QUOTES.map((q, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 20,
              padding: '32px 28px',
            }}>
              <div style={{ fontSize: 36, color: '#7c3aed', marginBottom: 16, lineHeight: 1 }}>&ldquo;</div>
              <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.88)', lineHeight: 1.7, fontStyle: 'italic', marginBottom: 20 }}>{q.text}</p>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', fontWeight: 500 }}>— {q.name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section style={{
        background: 'linear-gradient(135deg, #0a0510 0%, #1a0533 50%, #2d0a5e 100%)',
        padding: '100px 24px',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <Image src="/logo.png" alt="Musica Republica" width={60} height={56} quality={100} style={{ objectFit: 'contain', margin: '0 auto 24px', display: 'block', borderRadius: 14 }} />
          <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 16 }}>
            Ready to Shape the Future?
          </h2>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', marginBottom: 40, lineHeight: 1.65 }}>
            Artist submissions are open during our beta phase. Apply now to secure your place as a Founding Artist before we close the programme.
          </p>
          <Link href="/artist-apply" style={{
            display: 'inline-flex', alignItems: 'center', height: 56,
            padding: '0 44px', borderRadius: 14,
            background: '#e91e8c', color: '#fff',
            fontSize: 18, fontWeight: 700, textDecoration: 'none',
            boxShadow: '0 6px 32px rgba(233,30,140,0.5)',
          }}>
            Apply to Be a Founding Artist →
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}
