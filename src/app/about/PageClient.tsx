'use client'

export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Image from 'next/image'
import Footer from '@/components/Footer'
import { useEffect, useRef, useState } from 'react'

function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true) }, { threshold })
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, inView }
}

function FadeIn({ children, delay = 0, className = '', style }: { children: React.ReactNode; delay?: number; className?: string; style?: React.CSSProperties }) {
  const { ref, inView } = useInView()
  return (
    <div ref={ref} className={className} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? 'translateY(0)' : 'translateY(32px)',
      transition: `opacity 0.8s ease ${delay}ms, transform 0.8s ease ${delay}ms`,
      ...style,
    }}>
      {children}
    </div>
  )
}

function SlideIn({ children, delay = 0, from = 'left' }: { children: React.ReactNode; delay?: number; from?: 'left' | 'right' }) {
  const { ref, inView } = useInView()
  const x = from === 'left' ? '-40px' : '40px'
  return (
    <div ref={ref} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? 'translateX(0)' : `translateX(${x})`,
      transition: `opacity 0.85s ease ${delay}ms, transform 0.85s ease ${delay}ms`,
    }}>
      {children}
    </div>
  )
}

function AccordionItem({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 0', background: 'none', border: 'none', cursor: 'pointer',
          color: '#fff', fontSize: 16, fontWeight: 600, textAlign: 'left',
        }}
      >
        <span>{title}</span>
        <span style={{
          width: 28, height: 28, borderRadius: '50%',
          background: 'rgba(233,30,140,0.15)', border: '1px solid rgba(233,30,140,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          transform: open ? 'rotate(45deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease',
          fontSize: 18, color: '#e91e8c',
        }}>+</span>
      </button>
      <div style={{
        maxHeight: open ? 400 : 0, overflow: 'hidden',
        transition: 'max-height 0.4s ease',
      }}>
        <div style={{ paddingBottom: 20, fontSize: 15, color: 'rgba(255,255,255,0.6)', lineHeight: 1.75 }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export default function AboutPage() {
  return (
    <div style={{ background: '#0a0a0f', color: '#fff', overflowX: 'hidden' }}>
      <style>{`
        @keyframes heroGlow { 0%,100%{opacity:0.7} 50%{opacity:1} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes rotateSlow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes timelinePulse { 0%,100%{box-shadow:0 0 0 0 rgba(233,30,140,0.4)} 50%{box-shadow:0 0 0 12px rgba(233,30,140,0)} }
        .mr-about-leader-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: start; }
        .mr-about-values-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; }
        .mr-about-mission-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .mr-about-trust-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .mr-about-diff-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .mr-about-timeline { display: flex; gap: 0; position: relative; }
        .mr-about-roadmap-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        @media (max-width: 1023px) {
          .mr-about-values-grid { grid-template-columns: repeat(3, 1fr) !important; }
          .mr-about-trust-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .mr-about-roadmap-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 767px) {
          .mr-about-leader-grid { grid-template-columns: 1fr !important; gap: 32px !important; }
          .mr-about-values-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .mr-about-mission-grid { grid-template-columns: 1fr !important; }
          .mr-about-trust-grid { grid-template-columns: 1fr !important; }
          .mr-about-diff-grid { grid-template-columns: 1fr !important; }
          .mr-about-roadmap-grid { grid-template-columns: 1fr !important; }
          .mr-about-cta-btns { flex-direction: column !important; align-items: stretch !important; }
          .mr-about-cta-btns a { justify-content: center !important; text-align: center !important; }
        }
      `}</style>

      {/* ═══ HERO ═══ */}
      <section style={{ position: 'relative', minHeight: '85vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden' }}>
        {/* Background */}
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_crowd.jpg" alt="" fill priority style={{ objectFit: 'cover', objectPosition: 'center top', opacity: 0.15 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(10,10,15,0.55) 0%, rgba(10,10,15,0.8) 60%, rgba(10,10,15,1) 100%)' }} />
        </div>
        {/* Animated orbs */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '20%', left: '8%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(233,30,140,0.12) 0%, transparent 65%)', animation: 'heroGlow 6s ease-in-out infinite' }} />
          <div style={{ position: 'absolute', bottom: '15%', right: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 65%)', animation: 'heroGlow 8s ease-in-out infinite 2s' }} />
          <div style={{ position: 'absolute', top: '40%', right: '25%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,0.07) 0%, transparent 65%)', animation: 'heroGlow 10s ease-in-out infinite 4s' }} />
        </div>

        <div style={{ height: 80 }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 900, margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
          <FadeIn>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: 'rgba(233,30,140,0.12)', border: '1px solid rgba(233,30,140,0.3)', borderRadius: 100, padding: '7px 22px', marginBottom: 36 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#e91e8c' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#f9a8d4', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Our Story & Mission</span>
            </div>
          </FadeIn>
          <FadeIn delay={100}>
            <h1 style={{ fontSize: 'clamp(40px, 6vw, 84px)', fontWeight: 900, lineHeight: 1.03, letterSpacing: '-0.03em', marginBottom: 28 }}>
              <span style={{ display: 'block', color: '#fff' }}>Empowering Artists.</span>
              <span style={{
                display: 'block',
                background: 'linear-gradient(135deg, #fbbf24 0%, #e91e8c 50%, #a855f7 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                backgroundSize: '200% auto',
              }}>Transforming the Future</span>
              <span style={{ display: 'block', color: '#fff' }}>of Music.</span>
            </h1>
          </FadeIn>
          <FadeIn delay={200}>
            <p style={{ fontSize: 'clamp(18px, 2.2vw, 22px)', color: 'rgba(255,255,255,0.7)', lineHeight: 1.75, maxWidth: 700, margin: '0 auto 52px' }}>
              Musica Republica is building an artist-first global music ecosystem where creators own their future, keep more of what they earn, connect directly with fans and build sustainable careers without relying solely on traditional music industry models.
            </p>
          </FadeIn>
          <FadeIn delay={300}>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { label: '50+', sub: 'Countries Reached' },
                { label: '1,000', sub: 'Founding Artist Slots' },
                { label: '80%', sub: 'Revenue to Artist' },
                { label: '100%', sub: 'Artist Ownership' },
              ].map(({ label, sub }) => (
                <div key={sub} style={{
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
                  backdropFilter: 'blur(12px)', borderRadius: 16, padding: '18px 28px', textAlign: 'center', minWidth: 120,
                }}>
                  <p style={{ fontSize: 30, fontWeight: 900, color: '#f59e0b', margin: '0 0 4px', letterSpacing: '-0.02em' }}>{label}</p>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: 600, letterSpacing: '0.06em', margin: 0 }}>{sub}</p>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
        <div style={{ height: 80 }} />
      </section>

      {/* ═══ OUR STORY ═══ */}
      <section style={{ padding: '100px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 72, alignItems: 'center' }}>
          <SlideIn from="left">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 24 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Our Story</span>
            </div>
            <h2 style={{ fontSize: 'clamp(30px, 3.5vw, 48px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 24 }}>
              Why Musica<br />Republica Was Built
            </h2>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, marginBottom: 20 }}>
              Musica Republica wasn't created simply to become another music streaming service. It was created because independent artists deserve something far better than what today's music industry offers.
            </p>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, marginBottom: 32 }}>
              Today's music industry often leaves artists underpaid, overlooked and dependent on gatekeepers who take the majority of their earnings. Musica Republica was built to change that — permanently.
            </p>
            <Link href="/founding-artists" style={{
              display: 'inline-flex', alignItems: 'center', gap: 10, height: 52, padding: '0 28px', borderRadius: 12,
              background: 'rgba(233,30,140,0.15)', border: '1px solid rgba(233,30,140,0.4)',
              color: '#f9a8d4', fontSize: 16, fontWeight: 700, textDecoration: 'none',
            }}>
              Join the Movement →
            </Link>
          </SlideIn>
          <SlideIn from="right" delay={100}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { icon: '💰', label: 'Financial Freedom', color: '#f59e0b', desc: 'Artists keep 80% of every sale — no hidden fees, no opaque royalty structures.' },
                { icon: '⚖️', label: 'Fair Opportunities', color: '#22c55e', desc: 'Equal visibility for emerging and established artists regardless of budget or connections.' },
                { icon: '📋', label: 'Ownership', color: '#60a5fa', desc: 'Every track you upload stays yours — always. Your music, your rights, your future.' },
                { icon: '🌍', label: 'Global Exposure', color: '#e91e8c', desc: 'Local talent becoming globally discoverable through smart distribution and community.' },
                { icon: '🤝', label: 'Direct Fan Relationships', color: '#9d5cf7', desc: 'No algorithms blocking your connection with the people who love your music most.' },
                { icon: '📈', label: 'Better Income', color: '#f59e0b', desc: 'Multiple revenue streams — music sales, fan support, referrals and future opportunities.' },
              ].map(({ icon, label, color, desc }, i) => (
                <div key={label} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 16,
                  background: 'rgba(255,255,255,0.03)', border: `1px solid ${color}20`,
                  borderLeft: `3px solid ${color}`, borderRadius: 14, padding: '16px 20px',
                }}>
                  <span style={{ fontSize: 22, flexShrink: 0, marginTop: 2 }}>{icon}</span>
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 4 }}>{label}</p>
                    <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, margin: 0 }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </SlideIn>
        </div>
      </section>

      {/* ═══ OUR MISSION ═══ */}
      <section style={{ background: '#06040f', padding: '100px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(233,30,140,0.07) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1100, margin: '0 auto' }}>
          <FadeIn>
            <div style={{ textAlign: 'center', marginBottom: 64 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(233,30,140,0.12)', border: '1px solid rgba(233,30,140,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 24 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#f9a8d4', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Our Mission</span>
              </div>
              <h2 style={{ fontSize: 'clamp(30px, 3.8vw, 52px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 16 }}>
                What We Are Here To Do
              </h2>
              <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.55)', maxWidth: 560, margin: '0 auto' }}>
                Six commitments that drive every decision we make at Musica Republica.
              </p>
            </div>
          </FadeIn>
          <div className="mr-about-mission-grid">
            {[
              { icon: '🎵', color: '#e91e8c', title: 'Empower Independent Artists', desc: 'Give every independent artist the tools, infrastructure, and visibility they need to build a sustainable music career entirely on their own terms.' },
              { icon: '💰', color: '#f59e0b', title: 'Help Artists Earn More', desc: 'Provide multiple revenue streams — direct sales, fan support, referral commissions and future monetisation features — so artists make more from their creativity.' },
              { icon: '🌍', color: '#22c55e', title: 'Build Global Communities', desc: 'Connect artists, fans, promoters and venues from around the world into a thriving ecosystem where music transcends borders and cultures.' },
              { icon: '🤝', color: '#60a5fa', title: 'Connect Artists Directly With Fans', desc: 'Remove the intermediaries that block meaningful artist-fan relationships. Direct messages, fan memberships, exclusive content and personal connection.' },
              { icon: '🚀', color: '#9d5cf7', title: 'Support Career Growth', desc: 'From an artist\'s first upload to international recognition — provide the education, analytics, tools and community needed at every stage of their career.' },
              { icon: '💡', color: '#f59e0b', title: 'Encourage Innovation', desc: 'Welcome all forms of musical creativity including AI-generated and human+AI collaborative music. Innovation in art deserves a platform that celebrates it.' },
            ].map(({ icon, color, title, desc }, i) => (
              <FadeIn key={title} delay={i * 70}>
                <div style={{
                  background: 'rgba(255,255,255,0.03)', border: `1px solid ${color}22`,
                  borderTop: `3px solid ${color}`, borderRadius: 20, padding: '32px 28px',
                  height: '100%', transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: 14,
                    background: `${color}18`, border: `1px solid ${color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 24, marginBottom: 20,
                  }}>{icon}</div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: '#fff', marginBottom: 12, lineHeight: 1.3 }}>{title}</h3>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', lineHeight: 1.75, margin: 0 }}>{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ OUR VISION ═══ */}
      <section style={{ padding: '100px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 64, alignItems: 'center' }}>
          <SlideIn from="left">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 24 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#c084fc', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Our Vision</span>
            </div>
            <h2 style={{ fontSize: 'clamp(30px, 3.5vw, 48px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 24 }}>
              More Than Music —<br /><span style={{ color: '#9d5cf7' }}>A Global Ecosystem</span>
            </h2>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, marginBottom: 20 }}>
              Musica Republica aims to become one of the world's leading artist-first ecosystems. Not only for music, but across every dimension of the modern creator economy.
            </p>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', lineHeight: 1.8 }}>
              We are building the long-term infrastructure that independent artists need to thrive for decades — connecting creativity, technology, community and commerce into a single unified platform.
            </p>
          </SlideIn>
          <SlideIn from="right" delay={100}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { icon: '🎵', label: 'Artist Branding', color: '#e91e8c' },
                { icon: '🤖', label: 'Artificial Intelligence', color: '#9d5cf7' },
                { icon: '👥', label: 'Community', color: '#22c55e' },
                { icon: '📚', label: 'Education', color: '#60a5fa' },
                { icon: '🤝', label: 'Collaboration', color: '#f59e0b' },
                { icon: '🎪', label: 'Global Events', color: '#e91e8c' },
                { icon: '📈', label: 'Investment Opportunities', color: '#9d5cf7' },
                { icon: '💼', label: 'Creator Economy', color: '#22c55e' },
              ].map(({ icon, label, color }) => (
                <div key={label} style={{
                  background: `${color}0d`, border: `1px solid ${color}25`,
                  borderRadius: 16, padding: '22px 20px', display: 'flex', flexDirection: 'column',
                  alignItems: 'flex-start', gap: 10,
                }}>
                  <span style={{ fontSize: 26 }}>{icon}</span>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#fff', margin: 0, lineHeight: 1.3 }}>{label}</p>
                  <span style={{ fontSize: 11, fontWeight: 700, color, background: `${color}18`, padding: '2px 8px', borderRadius: 6, letterSpacing: '0.06em' }}>Coming</span>
                </div>
              ))}
            </div>
          </SlideIn>
        </div>
      </section>

      {/* ═══ MEET OUR LEADERSHIP ═══ */}
      <section style={{ background: 'linear-gradient(135deg, #07091a 0%, #0e0520 50%, #07091a 100%)', padding: '100px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '30%', left: '5%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(233,30,140,0.07) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '20%', right: '5%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(124,58,237,0.07) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1100, margin: '0 auto' }}>
          <FadeIn>
            <div style={{ textAlign: 'center', marginBottom: 72 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 24 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Meet Our Leadership</span>
              </div>
              <h2 style={{ fontSize: 'clamp(32px, 4vw, 56px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 16 }}>
                The Minds Behind<br />Musica Republica
              </h2>
              <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.55)', maxWidth: 560, margin: '0 auto' }}>
                Experienced professionals united by a single vision — building a fairer future for artists worldwide.
              </p>
            </div>
          </FadeIn>

          {/* Padriag Hughes */}
          <div className="mr-about-leader-grid" style={{ marginBottom: 64 }}>
            <SlideIn from="left">
              <div style={{ position: 'relative' }}>
                {/* Photo */}
                <div style={{ position: 'relative', borderRadius: 28, overflow: 'hidden', aspectRatio: '4/4.5', maxWidth: 480 }}>
                  <Image
                    src="/images/founder-padriag.jpeg"
                    alt="Padriag Hughes — Founder & CEO"
                    fill
                    style={{ objectFit: 'cover', objectPosition: 'center top' }}
                    sizes="(max-width: 768px) 100vw, 480px"
                  />
                  {/* Gradient overlay at bottom */}
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%', background: 'linear-gradient(to top, rgba(7,9,26,0.92) 0%, transparent 100%)' }} />
                  {/* Name badge */}
                  <div style={{ position: 'absolute', bottom: 24, left: 24, right: 24 }}>
                    <div style={{ background: 'rgba(10,5,20,0.7)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 16, padding: '16px 20px' }}>
                      <p style={{ fontSize: 20, fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>Padriag Hughes</p>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b', margin: 0, letterSpacing: '0.06em' }}>Founder & CEO</p>
                    </div>
                  </div>
                  {/* Decorative ring */}
                  <div style={{ position: 'absolute', inset: -3, borderRadius: 31, background: 'linear-gradient(135deg, rgba(233,30,140,0.6) 0%, rgba(124,58,237,0.4) 50%, rgba(245,158,11,0.3) 100%)', zIndex: -1 }} />
                </div>
                {/* Motto card */}
                <div style={{ marginTop: 20, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 16, padding: '20px 24px' }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 10 }}>Personal Motto</p>
                  <p style={{ fontSize: 16, fontStyle: 'italic', color: '#fbbf24', lineHeight: 1.6, margin: 0 }}>
                    &ldquo;Building businesses that create sustainable value, encourage innovation and contribute positively to society.&rdquo;
                  </p>
                </div>
              </div>
            </SlideIn>
            <SlideIn from="right" delay={120}>
              <div>
                <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 8 }}>Founder & Chief Executive Officer</p>
                <h3 style={{ fontSize: 'clamp(28px, 3.5vw, 40px)', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 20 }}>Padriag Hughes</h3>
                <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.68)', lineHeight: 1.8, marginBottom: 20 }}>
                  An experienced entrepreneur with an extensive background spanning banking, commercial property, hospitality, strategic finance, renewable energy, hydrogen, artificial intelligence and international business development.
                </p>
                <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.68)', lineHeight: 1.8, marginBottom: 32 }}>
                  Musica Republica reflects Padriag's lifelong vision of building innovative businesses that generate long-term sustainable value while empowering communities — this time, the global community of independent artists who deserve a fairer future.
                </p>

                {/* Expertise tags */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 32 }}>
                  {['Banking', 'Commercial Property', 'Hospitality', 'Strategic Finance', 'Renewable Energy', 'Hydrogen', 'Artificial Intelligence', 'Business Strategy', 'Digital Innovation', 'Corporate Finance', 'International Business'].map(skill => (
                    <span key={skill} style={{
                      fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.7)',
                      background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 8, padding: '5px 12px',
                    }}>{skill}</span>
                  ))}
                </div>

                {/* Accordions */}
                <AccordionItem title="Experience & Background">
                  <p style={{ margin: 0 }}>
                    Padriag Hughes brings decades of cross-industry experience to Musica Republica. His career spans senior roles across banking and finance, where he developed expertise in corporate finance and strategic investment. He has overseen commercial property portfolios, built and operated hospitality businesses, and led international business development across multiple continents. More recently his focus has expanded into renewable energy, hydrogen technology and artificial intelligence — sectors where innovation meets long-term societal impact.
                  </p>
                </AccordionItem>
                <AccordionItem title="Skills & Expertise">
                  <p style={{ margin: 0 }}>
                    Strategic business planning and corporate finance. International deal structuring and partnership development. Identifying and scaling disruptive technology businesses. Building teams and cultures around shared long-term vision. Leading complex multi-sector projects from concept to profitable operation. Understanding how emerging technology — from AI to clean energy — reshapes industries.
                  </p>
                </AccordionItem>
                <AccordionItem title="Leadership Philosophy">
                  <p style={{ margin: 0 }}>
                    Padriag believes that the most valuable businesses are those that solve real problems for real people. Musica Republica was founded on that principle — independent artists face genuine, systemic challenges, and building a platform that meaningfully changes their financial reality is both a business opportunity and a moral imperative. His approach to leadership centres on clear vision, honest communication and creating environments where talented people can do their best work.
                  </p>
                </AccordionItem>
              </div>
            </SlideIn>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)', margin: '0 0 64px' }} />

          {/* Yomi Raymond */}
          <div className="mr-about-leader-grid">
            <SlideIn from="right">
              <div style={{ order: 2 }}>
                <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#9d5cf7', marginBottom: 8 }}>Co-Founder & Chief Technology Officer</p>
                <h3 style={{ fontSize: 'clamp(28px, 3.5vw, 40px)', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 20 }}>Yomi Raymond</h3>
                <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.68)', lineHeight: 1.8, marginBottom: 20 }}>
                  The technical architect behind Musica Republica. Originally from Indonesia, having lived and worked across Africa, Yomi developed a deep international perspective on technology, entrepreneurship and digital innovation that few possess.
                </p>
                <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.68)', lineHeight: 1.8, marginBottom: 20 }}>
                  Before co-founding Musica Republica, he built an impressive international freelancing career as a Fiverr Level Two Seller and Upwork professional — delivering more than 50 successful digital product projects for entrepreneurs and businesses across the globe.
                </p>
                <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.68)', lineHeight: 1.8, marginBottom: 32 }}>
                  He is no longer simply the platform developer. He is Co-Founder and continues shaping the future of Musica Republica through technology and innovation — driven by the firm belief that artists deserve financial independence, transparent earnings and complete ownership of their work.
                </p>

                {/* Achievement badges */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 28 }}>
                  {[
                    { label: '⭐ Fiverr Level Two Seller', color: '#f59e0b' },
                    { label: '✅ Upwork Pro', color: '#22c55e' },
                    { label: '🌍 50+ Projects Delivered', color: '#60a5fa' },
                    { label: '🚀 Co-Founder', color: '#9d5cf7' },
                  ].map(({ label, color }) => (
                    <span key={label} style={{
                      fontSize: 13, fontWeight: 700, color,
                      background: `${color}15`, border: `1px solid ${color}35`,
                      borderRadius: 10, padding: '6px 14px',
                    }}>{label}</span>
                  ))}
                </div>

                {/* Skills grid */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {['Website Development', 'Mobile App Development', 'UI/UX Design', 'Graphic Design', 'Social Media Design', 'Brand Identity', 'Digital Product Development'].map(skill => (
                    <span key={skill} style={{
                      fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.7)',
                      background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 8, padding: '5px 12px',
                    }}>{skill}</span>
                  ))}
                </div>
              </div>
            </SlideIn>
            <SlideIn from="left" delay={120}>
              <div style={{ position: 'relative', order: 1 }}>
                <div style={{ position: 'relative', borderRadius: 28, overflow: 'hidden', aspectRatio: '4/4.5', maxWidth: 480 }}>
                  <Image
                    src="/images/cofounder-raymond.jpeg"
                    alt="Yomi Raymond — Co-Founder & CTO"
                    fill
                    style={{ objectFit: 'cover', objectPosition: 'center top' }}
                    sizes="(max-width: 768px) 100vw, 480px"
                  />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%', background: 'linear-gradient(to top, rgba(7,9,26,0.92) 0%, transparent 100%)' }} />
                  <div style={{ position: 'absolute', bottom: 24, left: 24, right: 24 }}>
                    <div style={{ background: 'rgba(10,5,20,0.7)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 16, padding: '16px 20px' }}>
                      <p style={{ fontSize: 20, fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>Yomi Raymond</p>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#9d5cf7', margin: 0, letterSpacing: '0.06em' }}>Co-Founder & CTO</p>
                    </div>
                  </div>
                  <div style={{ position: 'absolute', inset: -3, borderRadius: 31, background: 'linear-gradient(135deg, rgba(124,58,237,0.6) 0%, rgba(233,30,140,0.4) 50%, rgba(96,165,250,0.3) 100%)', zIndex: -1 }} />
                </div>
                <div style={{ marginTop: 20, background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 16, padding: '20px 24px' }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 10 }}>Core Belief</p>
                  <p style={{ fontSize: 16, fontStyle: 'italic', color: '#c084fc', lineHeight: 1.6, margin: 0 }}>
                    &ldquo;Artists deserve financial independence, transparent earnings and complete ownership of their work. Technology is how we make that possible.&rdquo;
                  </p>
                </div>
              </div>
            </SlideIn>
          </div>
        </div>
      </section>

      {/* ═══ WHY TRUST MUSICA REPUBLICA ═══ */}
      <section style={{ padding: '100px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <FadeIn>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 24 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#4ade80', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Why Trust Us</span>
            </div>
            <h2 style={{ fontSize: 'clamp(30px, 3.8vw, 52px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 16 }}>
              Why Artists Trust<br />Musica Republica
            </h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.55)', maxWidth: 520, margin: '0 auto' }}>
              Eight pillars that define our commitment to every artist on the platform.
            </p>
          </div>
        </FadeIn>
        <div className="mr-about-trust-grid">
          {[
            { icon: '👑', color: '#f59e0b', title: 'Experienced Leadership', desc: 'Led by a team with decades of combined experience across banking, technology, international business and digital product development.' },
            { icon: '🌍', color: '#22c55e', title: 'Global Vision', desc: 'Built from day one to serve artists, fans and communities across every continent — not limited to any single market or genre.' },
            { icon: '🎵', color: '#e91e8c', title: 'Artist-First Philosophy', desc: 'Every product decision, every policy and every feature is evaluated through one lens: does this genuinely benefit artists?' },
            { icon: '🔍', color: '#60a5fa', title: 'Transparent Platform', desc: 'Clear revenue splits, no hidden fees, honest communication and complete visibility into how earnings are calculated and distributed.' },
            { icon: '🔐', color: '#9d5cf7', title: 'Secure Technology', desc: 'Built on enterprise-grade infrastructure with security best practices at every layer of the platform to protect artists and their work.' },
            { icon: '💡', color: '#f59e0b', title: 'Continuous Innovation', desc: 'Actively investing in AI, mobile technology, analytics and new revenue streams to ensure artists always have access to the best tools.' },
            { icon: '👥', color: '#22c55e', title: 'Community-Driven Growth', desc: 'Our founding artists help shape the platform. Their feedback, ideas and needs directly influence what we build and when we build it.' },
            { icon: '⏳', color: '#e91e8c', title: 'Long-Term Commitment', desc: 'Musica Republica is built for permanence — not a short-term experiment but a lasting infrastructure for the independent music world.' },
          ].map(({ icon, color, title, desc }, i) => (
            <FadeIn key={title} delay={i * 60}>
              <div style={{
                background: 'rgba(255,255,255,0.03)', border: `1px solid ${color}20`,
                borderRadius: 20, padding: '28px 24px', height: '100%',
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14, marginBottom: 18,
                  background: `${color}15`, border: `1px solid ${color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
                }}>{icon}</div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 10 }}>{title}</h3>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', lineHeight: 1.7, margin: 0 }}>{desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ═══ WHAT MAKES US DIFFERENT ═══ */}
      <section style={{ background: '#06040f', padding: '100px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 700, height: 400, background: 'radial-gradient(ellipse, rgba(124,58,237,0.08) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1100, margin: '0 auto' }}>
          <FadeIn>
            <div style={{ textAlign: 'center', marginBottom: 64 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 24 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#c084fc', letterSpacing: '0.18em', textTransform: 'uppercase' }}>What Makes Us Different</span>
              </div>
              <h2 style={{ fontSize: 'clamp(30px, 3.8vw, 52px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 16 }}>
                Built Differently.<br />Designed For Artists.
              </h2>
              <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.55)', maxWidth: 520, margin: '0 auto' }}>
                Six principles that set Musica Republica apart from every other platform.
              </p>
            </div>
          </FadeIn>
          <div className="mr-about-diff-grid">
            {[
              { icon: '📋', color: '#e91e8c', title: 'Creator Ownership', desc: 'Your music remains yours always. We never take ownership, licensing rights or creative control over anything you create and upload to the platform.' },
              { icon: '💰', color: '#f59e0b', title: 'Fair Monetisation', desc: '80% of every sale goes directly to the artist. Transparent, simple, consistent — and supplemented by referral commissions and fan support features.' },
              { icon: '🤝', color: '#22c55e', title: 'Direct Artist-to-Fan', desc: 'No algorithm deciding who sees your music. Direct fan relationships, personal messaging, exclusive content and genuine community connection.' },
              { icon: '🚀', color: '#60a5fa', title: 'Innovation First', desc: 'Welcoming AI music, human+AI collaboration and emerging creative technologies rather than treating them as threats to be excluded.' },
              { icon: '🌍', color: '#9d5cf7', title: 'Global Accessibility', desc: 'Built to serve independent artists from every country, every genre and every stage of their career — not just those already signed to labels.' },
              { icon: '⏳', color: '#f59e0b', title: 'Long-Term Artist Success', desc: 'Not optimised for short-term viral moments. Designed to help artists build sustainable careers, audiences and income over years and decades.' },
            ].map(({ icon, color, title, desc }, i) => (
              <FadeIn key={title} delay={i * 70}>
                <div style={{
                  position: 'relative', background: 'rgba(255,255,255,0.03)',
                  border: `1px solid ${color}25`, borderRadius: 20, padding: '32px 28px', overflow: 'hidden',
                }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, ${color}66)` }} />
                  <div style={{ fontSize: 36, marginBottom: 20 }}>{icon}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 12 }}>{title}</h3>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', lineHeight: 1.75, margin: 0 }}>{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CORE VALUES ═══ */}
      <section style={{ padding: '100px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <FadeIn>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 24 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Core Values</span>
            </div>
            <h2 style={{ fontSize: 'clamp(30px, 3.8vw, 52px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1 }}>
              What We Stand For
            </h2>
          </div>
        </FadeIn>
        <div className="mr-about-values-grid">
          {[
            { icon: '🏛️', label: 'Integrity', color: '#e91e8c', desc: 'We do what we say. Always.' },
            { icon: '🔍', label: 'Transparency', color: '#f59e0b', desc: 'No hidden costs or surprises.' },
            { icon: '💡', label: 'Innovation', color: '#9d5cf7', desc: 'Constantly pushing boundaries.' },
            { icon: '🎨', label: 'Creativity', color: '#22c55e', desc: 'Art in every form is valued.' },
            { icon: '👥', label: 'Community', color: '#60a5fa', desc: 'Together we grow further.' },
            { icon: '💪', label: 'Empowerment', color: '#e91e8c', desc: 'Artists first, always.' },
            { icon: '🤝', label: 'Trust', color: '#f59e0b', desc: 'Earned through every action.' },
            { icon: '🌀', label: 'Collaboration', color: '#9d5cf7', desc: 'Better outcomes together.' },
            { icon: '⚖️', label: 'Fairness', color: '#22c55e', desc: 'Equal opportunity for all.' },
            { icon: '📈', label: 'Growth', color: '#60a5fa', desc: 'For artists and the platform.' },
          ].map(({ icon, label, color, desc }, i) => (
            <FadeIn key={label} delay={i * 50}>
              <div style={{
                background: `${color}08`, border: `1px solid ${color}25`,
                borderRadius: 18, padding: '28px 20px', textAlign: 'center',
              }}>
                <div style={{
                  width: 52, height: 52, borderRadius: '50%', margin: '0 auto 16px',
                  background: `${color}18`, border: `2px solid ${color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                }}>{icon}</div>
                <p style={{ fontSize: 16, fontWeight: 800, color: '#fff', marginBottom: 8 }}>{label}</p>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', margin: 0, lineHeight: 1.5 }}>{desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ═══ FUTURE ROADMAP ═══ */}
      <section style={{ background: 'linear-gradient(135deg, #0a0a0f 0%, #0e0520 50%, #0a0a0f 100%)', padding: '100px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(233,30,140,0.07) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1100, margin: '0 auto' }}>
          <FadeIn>
            <div style={{ textAlign: 'center', marginBottom: 72 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(233,30,140,0.12)', border: '1px solid rgba(233,30,140,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 24 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#f9a8d4', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Future Roadmap</span>
              </div>
              <h2 style={{ fontSize: 'clamp(30px, 3.8vw, 52px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 16 }}>
                The Road Ahead
              </h2>
              <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.55)', maxWidth: 520, margin: '0 auto' }}>
                Six ambitious phases that will transform Musica Republica into the world's leading artist ecosystem.
              </p>
            </div>
          </FadeIn>
          <div className="mr-about-roadmap-grid">
            {[
              { phase: 'Phase 1', icon: '🎵', color: '#22c55e', title: 'Artist Platform', status: 'Live', desc: 'Full artist profiles, music upload and sales, fan following, founding artist programme, referral system and direct-to-fan distribution.' },
              { phase: 'Phase 2', icon: '👥', color: '#f59e0b', title: 'Global Community', status: 'In Progress', desc: 'Community features, artist-to-artist collaboration tools, fan memberships, announcements, and deeper social engagement.' },
              { phase: 'Phase 3', icon: '📱', color: '#60a5fa', title: 'Mobile Applications', status: 'Coming', desc: 'Native iOS and Android apps giving artists and fans the full Musica Republica experience from anywhere in the world.' },
              { phase: 'Phase 4', icon: '🤖', color: '#9d5cf7', title: 'Artificial Intelligence', status: 'Coming', desc: 'AI-powered discovery, personalised fan recommendations, AI music tools, smart analytics and intelligent career insights for artists.' },
              { phase: 'Phase 5', icon: '🎪', color: '#e91e8c', title: 'Global Events', status: 'Coming', desc: 'Live events, ticketing, venue directories, promoter hub, live streaming and the infrastructure to bring the digital republic into the physical world.' },
              { phase: 'Phase 6', icon: '💼', color: '#f59e0b', title: 'Creator Economy Expansion', status: 'Coming', desc: 'Merchandise, crowdfunding, investment opportunities, brand partnerships, and a full creator economy layer built around every artist\'s career.' },
            ].map(({ phase, icon, color, title, status, desc }, i) => (
              <FadeIn key={phase} delay={i * 80}>
                <div style={{
                  position: 'relative', background: 'rgba(255,255,255,0.03)',
                  border: `1px solid ${color}25`, borderRadius: 20, padding: '32px 28px',
                  overflow: 'hidden',
                }}>
                  {/* Phase number watermark */}
                  <div style={{ position: 'absolute', top: 16, right: 20, fontSize: 52, fontWeight: 900, color: `${color}12`, lineHeight: 1, userSelect: 'none' }}>{i + 1}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                      background: `${color}18`, border: `1px solid ${color}35`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                    }}>{icon}</div>
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 700, color, letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 2px' }}>{phase}</p>
                      <span style={{
                        fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
                        padding: '2px 8px', borderRadius: 6,
                        background: status === 'Live' ? 'rgba(34,197,94,0.15)' : status === 'In Progress' ? 'rgba(245,158,11,0.15)' : 'rgba(96,165,250,0.12)',
                        color: status === 'Live' ? '#4ade80' : status === 'In Progress' ? '#fbbf24' : '#93c5fd',
                        border: `1px solid ${status === 'Live' ? 'rgba(34,197,94,0.3)' : status === 'In Progress' ? 'rgba(245,158,11,0.3)' : 'rgba(96,165,250,0.25)'}`,
                      }}>{status}</span>
                    </div>
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 12 }}>{title}</h3>
                  <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', lineHeight: 1.75, margin: 0 }}>{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section style={{
        position: 'relative', padding: '120px 24px', overflow: 'hidden',
        background: 'linear-gradient(135deg, #1a0533 0%, #3d0d7a 50%, #1a0533 100%)',
      }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 1000, height: 600, background: 'radial-gradient(ellipse, rgba(245,158,11,0.10) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: '15%', left: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(233,30,140,0.12) 0%, transparent 65%)' }} />
          <div style={{ position: 'absolute', bottom: '15%', right: '10%', width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 65%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <FadeIn>
            <Image src="/logo.png" alt="Musica Republica" width={60} height={56} quality={100} style={{ margin: '0 auto 32px', display: 'block', borderRadius: 16 }} />
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.35)', borderRadius: 100, padding: '6px 18px', marginBottom: 28 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#f59e0b' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Join The Movement</span>
            </div>
            <h2 style={{ fontSize: 'clamp(36px, 5vw, 68px)', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.06, marginBottom: 20 }}>
              Join the Future<br />of Music
            </h2>
            <p style={{ fontSize: 'clamp(17px, 2vw, 20px)', color: 'rgba(255,255,255,0.65)', lineHeight: 1.72, marginBottom: 52, maxWidth: 580, margin: '0 auto 52px' }}>
              Become part of a growing global movement where artists have greater control, stronger opportunities and a platform designed with creators at its heart.
            </p>
            <div className="mr-about-cta-btns" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/signup/artist" style={{
                display: 'inline-flex', alignItems: 'center', height: 60, padding: '0 36px', borderRadius: 14,
                background: '#e91e8c', color: '#fff', fontSize: 17, fontWeight: 700, textDecoration: 'none',
                boxShadow: '0 8px 36px rgba(233,30,140,0.55)',
              }}>
                Become an Artist
              </Link>
              <Link href="/browse" style={{
                display: 'inline-flex', alignItems: 'center', height: 60, padding: '0 36px', borderRadius: 14,
                background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,255,255,0.3)',
                color: '#fff', fontSize: 17, fontWeight: 700, textDecoration: 'none', backdropFilter: 'blur(8px)',
              }}>
                Explore Music
              </Link>
              <Link href="/founding-artists" style={{
                display: 'inline-flex', alignItems: 'center', height: 60, padding: '0 36px', borderRadius: 14,
                background: 'linear-gradient(135deg,#7c3aed,#9d5cf7)', color: '#fff', fontSize: 17, fontWeight: 700,
                textDecoration: 'none', boxShadow: '0 8px 32px rgba(124,58,237,0.5)',
              }}>
                Learn More
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      <Footer />
    </div>
  )
}
