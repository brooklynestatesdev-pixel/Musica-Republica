export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Image from 'next/image'
import Footer from '@/components/Footer'

export default function AboutPage() {
  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f', color: '#fff' }}>
      <style>{`
        @media (max-width: 767px) {
          .mr-about-2col { grid-template-columns: 1fr !important; gap: 32px !important; }
          .mr-about-cta-btns { flex-direction: column !important; align-items: stretch !important; }
          .mr-about-cta-btns a { justify-content: center !important; text-align: center !important; }
        }
      `}</style>

      {/* ── Hero ── */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: '120px 24px 100px', textAlign: 'center' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_lights.jpg" alt="" fill style={{ objectFit: 'cover', objectPosition: 'center', opacity: 0.12 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom,rgba(10,10,15,0.6) 0%,rgba(10,10,15,0.85) 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 780, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 100, padding: '6px 20px', marginBottom: 36 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Our Story</span>
          </div>
          <h1 style={{ fontSize: 'clamp(38px, 5.5vw, 72px)', fontWeight: 900, lineHeight: 1.06, letterSpacing: '-0.03em', marginBottom: 28 }}>
            The Beginning Of A New Independent Music Movement
          </h1>
          <p style={{ fontSize: 'clamp(18px, 2.2vw, 22px)', color: 'rgba(255,255,255,0.7)', lineHeight: 1.7, maxWidth: 600, margin: '0 auto' }}>
            Not a platform. Not a service. A republic — built for everyone who creates, performs, promotes, or loves independent music.
          </p>
        </div>
      </section>

      {/* ── Why independent music needs a new home ── */}
      <section style={{ maxWidth: 860, margin: '0 auto', padding: '80px 24px' }}>
        <div className="mr-about-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 18 }}>The Problem</p>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.02em', marginBottom: 24 }}>
              Why Independent Music Needs A New Home
            </h2>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, marginBottom: 20 }}>
              For too long, independent artists have been scattered — building audiences in small Facebook groups, posting to platforms that take the majority of earnings, and fighting algorithms designed for major label budgets.
            </p>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', lineHeight: 1.8 }}>
              The tools exist. The talent exists. What has been missing is a unified home — a place built specifically for independence, where artists, fans, promoters, and venues all belong to the same ecosystem.
            </p>
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(245,158,11,0.2)',
            borderLeft: '3px solid #f59e0b',
            borderRadius: 20,
            padding: '40px 32px',
          }}>
            <p style={{ fontSize: 22, fontWeight: 700, fontStyle: 'italic', color: 'rgba(255,255,255,0.88)', lineHeight: 1.6, marginBottom: 0 }}>
              &ldquo;Not Just A Platform — A Music Republic.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* ── What Musica Republica is ── */}
      <section style={{ background: '#06040f', padding: '80px 32px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(124,58,237,0.12) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 860, margin: '0 auto' }}>
          <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#7c3aed', marginBottom: 18 }}>The Republic</p>
          <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.02em', marginBottom: 32 }}>
            What Is Musica Republica?
          </h2>
          <p style={{ fontSize: 19, color: 'rgba(255,255,255,0.75)', lineHeight: 1.8, marginBottom: 48, maxWidth: 680 }}>
            Musica Republica is an independent music republic where artists, creators, AI musicians, fans, venues, and promoters become part of the future infrastructure of music. Every member plays a role. Every voice matters.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
            {[
              { icon: '🎸', title: 'Artists', desc: 'Upload, distribute, and sell music directly to fans. Keep 80% of every sale. Own everything you create.', color: '#e91e8c' },
              { icon: '🎧', title: 'Fans', desc: 'Discover independent music before it blows up. Support artists directly. Get VIP access and exclusive content.', color: '#f59e0b' },
              { icon: '📣', title: 'Promoters', desc: 'Find the next great act before anyone else. Connect with independent artists ready for their moment.', color: '#7c3aed' },
              { icon: '🏟️', title: 'Venues', desc: 'Discover local and touring talent. Book performers. Become part of the live music ecosystem.', color: '#22c55e' },
              { icon: '🤖', title: 'AI Creators', desc: 'A dedicated home for AI-generated and human+AI collaborative music. No judgement. Only creativity.', color: '#60a5fa' },
            ].map(({ icon, title, desc, color }) => (
              <div key={title} style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${color}25`, borderTop: `2px solid ${color}`, borderRadius: 18, padding: '28px 24px' }}>
                <div style={{ fontSize: 28, marginBottom: 14 }}>{icon}</div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: '#fff', marginBottom: 10 }}>{title}</h3>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', lineHeight: 1.7, margin: 0 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why now matters ── */}
      <section style={{ maxWidth: 860, margin: '0 auto', padding: '80px 24px' }}>
        <div className="mr-about-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(233,30,140,0.08) 0%, rgba(124,58,237,0.08) 100%)',
            border: '1px solid rgba(233,30,140,0.2)',
            borderRadius: 24,
            padding: '48px 36px',
            textAlign: 'center',
          }}>
            <p style={{ fontSize: 72, fontWeight: 900, color: '#e91e8c', lineHeight: 1, marginBottom: 12 }}>1,000</p>
            <p style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 8 }}>Founding Artist Slots</p>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>The first members shape what this becomes. There will never be another chance to be first.</p>
          </div>
          <div>
            <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#e91e8c', marginBottom: 18 }}>Why Now</p>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.02em', marginBottom: 24 }}>
              Being Early Is Historically Significant
            </h2>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, marginBottom: 20 }}>
              Every movement has its founding members — the people who were there before it became obvious. In music, in technology, in culture, being early is not a risk. It is a position.
            </p>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', lineHeight: 1.8 }}>
              The first 1,000 artists on Musica Republica will carry Founding Artist status permanently. Their presence shapes our priorities, our features, and our direction. This is not a signup. It is a stake in something new.
            </p>
          </div>
        </div>
      </section>

      {/* ── What it will become ── */}
      <section style={{ background: '#06040f', padding: '80px 32px' }}>
        <div style={{ maxWidth: 860, margin: '0 auto' }}>
          <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 18 }}>The Vision</p>
          <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.02em', marginBottom: 16, maxWidth: 540 }}>
            What The Platform Will Become
          </h2>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, marginBottom: 56, maxWidth: 620 }}>
            We are building in phases — openly, with input from the people who join first. Here is the full picture of where we are headed.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            {[
              {
                phase: 'Now',
                color: '#22c55e',
                title: 'Artist Platform',
                items: ['Music uploads and sales', 'Artist profiles', 'Fan discovery', 'Direct artist-to-fan revenue', 'Founding Artist programme'],
              },
              {
                phase: 'Soon',
                color: '#f59e0b',
                title: 'Ecosystem',
                items: ['Promoter hub', 'Venue directory', 'Artist booking tools', 'Fan participation features', 'Local scene discovery'],
              },
              {
                phase: 'Future',
                color: '#7c3aed',
                title: 'Full Republic',
                items: ['Crowdfunding tools', 'Merchandise platform', 'VIP fan access', 'Community rewards', 'Mobile app'],
              },
            ].map(({ phase, color, title, items }) => (
              <div key={title} style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${color}30`, borderTop: `3px solid ${color}`, borderRadius: 20, padding: '32px 28px' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: `${color}18`, padding: '3px 12px', borderRadius: 100, marginBottom: 16 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}` }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{phase}</span>
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 20 }}>{title}</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {items.map(item => (
                    <li key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'rgba(255,255,255,0.65)' }}>
                      <div style={{ width: 5, height: 5, borderRadius: '50%', background: color, flexShrink: 0 }} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section style={{
        background: 'linear-gradient(135deg, #1a0533 0%, #3d0d7a 50%, #1a0533 100%)',
        padding: '100px 24px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(245,158,11,0.08) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 580, margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(30px, 4vw, 50px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 20 }}>
            Be Part Of Building This
          </h2>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, marginBottom: 44 }}>
            The first 1,000 Founding Artists will shape what Musica Republica becomes. This is your invitation to be part of something before it becomes history.
          </p>
          <div className="mr-about-cta-btns" style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/founding-artists" style={{
              display: 'inline-flex', alignItems: 'center', height: 58,
              padding: '0 44px', borderRadius: 14,
              background: '#e91e8c', color: '#fff',
              fontSize: 18, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 6px 32px rgba(233,30,140,0.5)',
            }}>
              Apply For Founding Status →
            </Link>
            <Link href="/roadmap" style={{
              display: 'inline-flex', alignItems: 'center', height: 58,
              padding: '0 36px', borderRadius: 14,
              background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.8)',
              border: '1.5px solid rgba(255,255,255,0.2)',
              fontSize: 17, fontWeight: 600, textDecoration: 'none',
            }}>
              See The Roadmap
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
