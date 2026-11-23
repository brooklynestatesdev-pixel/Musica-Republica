'use client'

export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Image from 'next/image'
import Footer from '@/components/Footer'
import { useCallback, useEffect, useRef, useState } from 'react'

function useInView(threshold = 0.12) {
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
      transform: inView ? 'translateY(0)' : 'translateY(28px)',
      transition: `opacity 0.75s ease ${delay}ms, transform 0.75s ease ${delay}ms`,
      ...style,
    }}>
      {children}
    </div>
  )
}

const MARQUEE_ITEMS = [
  'Independent Artists', 'A Home for Fans', 'Music Profiles',
  'Artist Community', 'Music Republica', 'Independent Music',
]

type FoundingStats = { verifiedCount: number; remaining: number; limit: number }

function useFoundingStats() {
  const [stats, setStats] = useState<FoundingStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const loadStats = useCallback(async () => {
    setLoading(true)
    setError(false)
    setStats(null)
    try {
      const response = await fetch('/api/founding-artist/stats', { cache: 'no-store' })
      if (!response.ok) throw new Error('Stats request failed')
      const result = await response.json()
      if (
        !Number.isInteger(result?.verifiedCount) ||
        !Number.isInteger(result?.remaining) ||
        !Number.isInteger(result?.limit) ||
        result.verifiedCount < 0 ||
        result.remaining < 0 ||
        result.limit !== 1000 ||
        result.verifiedCount + result.remaining !== result.limit
      ) throw new Error('Invalid stats response')
      setStats({ verifiedCount: result.verifiedCount, remaining: result.remaining, limit: result.limit })
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => {
    void loadStats()
  }, [loadStats])
  return { stats, loading, error, retry: loadStats }
}

function SlotCounter() {
  const { stats, loading, error, retry } = useFoundingStats()

  return (
    <div className="mr-slot-counter" style={{
      display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 10,
      background: 'rgba(10,5,20,0.55)', backdropFilter: 'blur(8px)',
      border: '1px solid rgba(233,30,140,0.35)', borderRadius: 20,
      padding: '20px 40px',
    }}>
      <p style={{ fontSize: 12, fontWeight: 700, color: '#f9a8d4', margin: 0, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Founding Artist availability</p>
      {loading ? <p role="status" style={{ margin: 0, color: 'rgba(255,255,255,0.65)' }}>Loading current availability…</p> : error || !stats ? (
        <div role="alert" style={{ textAlign: 'center' }}>
          <p style={{ margin: '0 0 10px', color: 'rgba(255,255,255,0.72)' }}>Availability is temporarily unavailable. No count is shown.</p>
          <button type="button" onClick={() => void retry()} style={{ border: '1px solid rgba(249,168,212,0.5)', background: 'transparent', color: '#fff', borderRadius: 9, padding: '8px 14px', cursor: 'pointer' }}>Retry</button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 52, fontWeight: 900, color: '#e91e8c', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{stats.remaining.toLocaleString()}</span>
            <span style={{ fontSize: 16, fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>of {stats.limit.toLocaleString()} remain</span>
          </div>
          <p style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.6)', margin: 0 }}>{stats.verifiedCount > 0 ? `${stats.verifiedCount.toLocaleString()} paid members verified` : 'Founding Artist places are available.'}</p>
        </>
      )}
    </div>
  )
}

export default function HomePage() {
  const [heroLoaded, setHeroLoaded] = useState(false)

  return (
    <main style={{ background: '#0a0a0f', color: '#fff', overflowX: 'hidden' }}>
      <style>{`
        @keyframes marquee  { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        @keyframes bounce   { 0%,100% { transform: translateX(-50%) translateY(0) } 50% { transform: translateX(-50%) translateY(8px) } }
        @keyframes heroRingRotate { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        @keyframes heroGlowPulse  { 0%,100% { opacity: 0.7 } 50% { opacity: 1 } }
        @keyframes heroLogoFloat  { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
        @keyframes pulseDot { 0%,100%{opacity:1} 50%{opacity:0.35} }
        @media (max-width: 767px) {
          .mr-df-grid { grid-template-columns: 1fr !important; gap: 40px !important; }
          .mr-cta1-grid { grid-template-columns: 1fr !important; gap: 36px !important; }
          .mr-ai-grid { grid-template-columns: 1fr !important; gap: 40px !important; }
          .mr-hero-logo-wrap { width: 140px !important; height: 140px !important; }
          .mr-hero-logo-img { width: 140px !important; height: 132px !important; }
          .mr-hero-btns { flex-direction: column !important; align-items: stretch !important; }
          .mr-hero-btns a { justify-content: center !important; width: 100% !important; padding: 0 24px !important; }
           .mr-slot-counter { padding: 18px 20px !important; }
          .mr-slot-bar { width: min(180px, 72vw) !important; }
          .mr-stats3 { grid-template-columns: repeat(3,1fr) !important; gap: 12px !important; }
          .mr-facts-grid { grid-template-columns: minmax(0, 1fr) !important; }
           .mr-demo-preview { grid-template-columns: minmax(0,1fr) !important; }
        }
      `}</style>

      {/* ═══ 1. HERO ═══ */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          <Image src="/images/image_hero.jpg" alt="" fill priority quality={90}
            style={{ objectFit: 'cover', objectPosition: 'center top', opacity: heroLoaded ? 1 : 0, transition: 'opacity 0.8s ease' }}
            onLoad={() => setHeroLoaded(true)} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(10,5,20,0.28) 0%, rgba(10,5,20,0.52) 30%, rgba(10,5,20,0.64) 55%, rgba(10,5,20,0.90) 82%, rgba(10,5,20,0.98) 100%)' }} />
        </div>
        <div style={{ height: 64 }} />
        <div style={{
          position: 'relative', zIndex: 2, maxWidth: 920, margin: '0 auto',
          padding: '0 24px', paddingTop: 60, paddingBottom: 120, textAlign: 'center',
          opacity: heroLoaded ? 1 : 0, transform: heroLoaded ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s',
        }}>

          {/* Logo */}
          <div className="mr-hero-logo-wrap" style={{ position: 'relative', width: 200, height: 200, margin: '0 auto 40px', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'heroLogoFloat 5.5s ease-in-out infinite' }}>
            <div style={{ position: 'absolute', inset: -60, borderRadius: '50%', background: 'radial-gradient(circle, rgba(26,80,180,0.35) 0%, rgba(26,80,180,0.12) 45%, transparent 72%)', animation: 'heroGlowPulse 4.5s ease-in-out infinite' }} />
            <div style={{ position: 'absolute', inset: -4, borderRadius: 18, border: '2px solid transparent', background: 'linear-gradient(rgba(0,0,0,0) 0 0) padding-box, conic-gradient(from 0deg, #9b30d9, #1e5fbb, #00afc8, #28a745, #f07800, #e63a2f, #9b30d9) border-box', animation: 'heroRingRotate 8s linear infinite', opacity: 0.7 }} />
            <Image src="/logo.png" alt="Musica Republica" width={200} height={188} quality={100} priority
              className="mr-hero-logo-img"
              style={{ objectFit: 'contain', width: 200, height: 188, position: 'relative', zIndex: 2, borderRadius: 16, boxShadow: '0 0 32px 8px rgba(26,80,180,0.45), 0 0 64px 20px rgba(26,80,180,0.18)' }} />
          </div>

          {/* Eyebrow */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(233,30,140,0.12)', border: '1px solid rgba(233,30,140,0.35)', borderRadius: 100, padding: '6px 20px', marginBottom: 32 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#e91e8c', animation: 'pulseDot 2s infinite' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#f9a8d4', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Founding Artist Membership</span>
          </div>

          {/* Tagline */}
          <p style={{ fontSize: 'clamp(13px, 1.5vw, 17px)', fontWeight: 700, color: '#f59e0b', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 16, textShadow: '0 2px 12px rgba(0,0,0,0.8)' }}>
            The Artist&apos;s Digital Headquarters
          </p>

          {/* H1 — approved slogan */}
          <h1 style={{ fontSize: 'clamp(44px, 7.5vw, 96px)', fontWeight: 900, lineHeight: 1.02, letterSpacing: '-0.03em', marginBottom: 24 }}>
            <span style={{
              background: 'linear-gradient(135deg, #fbbf24 0%, #e91e8c 55%, #a855f7 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 4px 24px rgba(0,0,0,1))', display: 'block',
            }}>
              The First 1,000 Will Help Shape the Future of Independent Music.
            </span>
          </h1>

          {/* Core message */}
          <div style={{ display: 'inline-block', background: 'rgba(10,5,20,0.6)', backdropFilter: 'blur(6px)', borderRadius: 16, padding: '18px 28px', marginBottom: 44, maxWidth: 600 }}>
            <p style={{ fontSize: 'clamp(18px, 2.4vw, 24px)', fontWeight: 700, color: '#fff', lineHeight: 1.4, margin: '0 0 8px' }}>
              Connect Your Entire Music World In One Place.
            </p>
            <p style={{ fontSize: 'clamp(15px, 1.8vw, 18px)', color: 'rgba(255,255,255,0.72)', lineHeight: 1.6, margin: 0 }}>
              A home for independent artists and their fans. Start a seven-day artist trial, then normal membership is €10 per month. No automatic charge is made.
            </p>
          </div>

          {/* CTAs */}
          <div className="mr-hero-btns" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 52 }}>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 60, padding: '0 38px', borderRadius: 14,
              background: 'linear-gradient(135deg,#7c3aed,#9d5cf7)', color: '#fff', fontSize: 17, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 8px 32px rgba(124,58,237,0.5)',
            }}>
              Join As Artist
            </Link>
            <Link href="/founding-artists" style={{
              display: 'inline-flex', alignItems: 'center', height: 60, padding: '0 38px', borderRadius: 14,
              background: '#e91e8c', color: '#fff', fontSize: 17, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 8px 40px rgba(233,30,140,0.55)',
            }}>
              Become Founding Artist
            </Link>
            <Link href="/about" style={{
              display: 'inline-flex', alignItems: 'center', height: 60, padding: '0 30px', borderRadius: 14,
              background: 'rgba(255,255,255,0.08)', color: '#fff',
              border: '2px solid rgba(255,255,255,0.4)',
              fontSize: 17, fontWeight: 600, textDecoration: 'none', backdropFilter: 'blur(8px)',
            }}>
              Learn More
            </Link>
          </div>

          {/* Slot counter */}
          <SlotCounter />
        </div>

        <div style={{ position: 'absolute', bottom: 28, left: '50%', zIndex: 2, opacity: 0.55, animation: 'bounce 2s ease-in-out infinite' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M12 5v14M5 12l7 7 7-7"/>
          </svg>
        </div>
      </section>

      {/* ═══ 2. MARQUEE ═══ */}
      <div style={{ background: 'rgba(10,5,20,0.97)', borderTop: '1px solid rgba(245,158,11,0.15)', borderBottom: '1px solid rgba(245,158,11,0.15)', padding: '14px 0', overflow: 'hidden', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'inline-flex', animation: 'marquee 32s linear infinite' }}>
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} style={{ color: '#f59e0b', fontSize: 14, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', padding: '0 32px' }}>
              {item} <span style={{ color: 'rgba(245,158,11,0.35)', marginLeft: 32 }}>·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ═══ 3. ABOUT MUSICA REPUBLICA ═══ */}
      <section style={{ background: '#07091a', padding: '100px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: '30%', left: '5%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(233,30,140,0.06) 0%, transparent 65%)' }} />
          <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.07) 0%, transparent 65%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1180, margin: '0 auto' }}>
          <style>{`
            .mr-about-home-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
            .mr-about-founders-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .mr-about-trust-icons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
            @media (max-width: 1023px) {
              .mr-about-home-grid { grid-template-columns: 1fr !important; gap: 56px !important; }
              .mr-about-trust-icons { grid-template-columns: repeat(2, 1fr) !important; }
            }
            @media (max-width: 600px) {
              .mr-about-founders-row { grid-template-columns: 1fr !important; }
              .mr-about-trust-icons { grid-template-columns: repeat(2, 1fr) !important; }
            }
          `}</style>
          <div className="mr-about-home-grid">
            {/* Left — text */}
            <FadeIn>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 28 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.18em', textTransform: 'uppercase' }}>About Musica Republica</span>
              </div>
              <h2 style={{ fontSize: 'clamp(30px, 4vw, 52px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 24 }}>
                An Artist-First<br />Global Music Ecosystem
              </h2>
              <p style={{ fontSize: 'clamp(16px, 1.8vw, 18px)', color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, marginBottom: 20 }}>
                Musica Republica is built to help creators earn fairly, grow their careers, own their future and connect directly with fans worldwide — without relying on gatekeepers or traditional industry models that leave artists underpaid and overlooked.
              </p>
              <p style={{ fontSize: 'clamp(15px, 1.6vw, 17px)', color: 'rgba(255,255,255,0.5)', lineHeight: 1.8, marginBottom: 36 }}>
                This platform was created by experienced entrepreneurs and technology professionals who believe independent artists deserve financial freedom, fair opportunities and the tools to build truly sustainable careers on their own terms.
              </p>
              <Link href="/about" style={{
                display: 'inline-flex', alignItems: 'center', gap: 10, height: 54, padding: '0 30px', borderRadius: 13,
                background: 'linear-gradient(135deg, rgba(233,30,140,0.18), rgba(124,58,237,0.18))',
                border: '1.5px solid rgba(233,30,140,0.45)', color: '#fff',
                fontSize: 16, fontWeight: 700, textDecoration: 'none', backdropFilter: 'blur(8px)',
              }}>
                Learn More About Us
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </Link>

              {/* Trust icons */}
              <div className="mr-about-trust-icons" style={{ marginTop: 40 }}>
                {[
                  { icon: '01', label: 'Leadership', color: '#f59e0b' },
                  { icon: '02', label: 'Innovation', color: '#9d5cf7' },
                  { icon: '03', label: 'Transparency', color: '#22c55e' },
                  { icon: '04', label: 'Global Vision', color: '#60a5fa' },
                ].map(({ icon, label, color }) => (
                  <div key={label} style={{
                    background: `${color}0d`, border: `1px solid ${color}25`,
                    borderRadius: 14, padding: '16px 14px', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
                    <p style={{ fontSize: 12, fontWeight: 700, color, margin: 0, letterSpacing: '0.04em' }}>{label}</p>
                  </div>
                ))}
              </div>
            </FadeIn>

            {/* Right — founder cards */}
            <FadeIn delay={120}>
              <div className="mr-about-founders-row">
                {/* Padriag Hughes */}
                <div style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(233,30,140,0.2)',
                  borderRadius: 24, overflow: 'hidden',
                  backdropFilter: 'blur(10px)',
                }}>
                  <div style={{ position: 'relative', aspectRatio: '3/3.5', overflow: 'hidden' }}>
                    <Image
                      src="/images/founder-padriag.jpeg"
                      alt="Padriag Hughes"
                      fill
                      style={{ objectFit: 'cover', objectPosition: 'center top' }}
                      sizes="(max-width: 768px) 100vw, 260px"
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,5,20,0.85) 0%, transparent 55%)' }} />
                    <div style={{ position: 'absolute', top: 12, right: 12 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', background: 'rgba(233,30,140,0.8)', padding: '4px 10px', borderRadius: 8, letterSpacing: '0.06em', backdropFilter: 'blur(8px)' }}>CEO</span>
                    </div>
                  </div>
                  <div style={{ padding: '20px 20px 22px' }}>
                    <p style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>Padriag Hughes</p>
                    <p style={{ fontSize: 12, fontWeight: 600, color: '#e91e8c', margin: '0 0 12px', letterSpacing: '0.06em' }}>Founder & CEO</p>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.65, margin: 0 }}>
                      Entrepreneur with expertise in banking, commercial property, strategic finance, renewable energy and AI.
                    </p>
                  </div>
                </div>

                {/* Yomi Raymond */}
                <div style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(124,58,237,0.2)',
                  borderRadius: 24, overflow: 'hidden',
                  backdropFilter: 'blur(10px)',
                }}>
                  <div style={{ position: 'relative', aspectRatio: '3/3.5', overflow: 'hidden' }}>
                    <Image
                      src="/images/cofounder-raymond.jpeg"
                      alt="Yomi Raymond"
                      fill
                      style={{ objectFit: 'cover', objectPosition: 'center top' }}
                      sizes="(max-width: 768px) 100vw, 260px"
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,5,20,0.85) 0%, transparent 55%)' }} />
                    <div style={{ position: 'absolute', top: 12, right: 12 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', background: 'rgba(124,58,237,0.8)', padding: '4px 10px', borderRadius: 8, letterSpacing: '0.06em', backdropFilter: 'blur(8px)' }}>CTO</span>
                    </div>
                  </div>
                  <div style={{ padding: '20px 20px 22px' }}>
                    <p style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>Yomi Raymond</p>
                    <p style={{ fontSize: 12, fontWeight: 600, color: '#9d5cf7', margin: '0 0 12px', letterSpacing: '0.06em' }}>Co-Founder & CTO</p>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.65, margin: 0 }}>
                      Software engineer and digital product specialist.
                    </p>
                  </div>
                </div>
              </div>

              {/* Trust statement */}
              <div style={{
                marginTop: 20,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.09)',
                borderRadius: 18, padding: '20px 24px',
                backdropFilter: 'blur(8px)',
              }}>
                <p style={{ fontSize: 14, fontStyle: 'italic', color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, margin: 0, textAlign: 'center' }}>
                  &ldquo;Built by experienced entrepreneurs and technology professionals with one shared vision — creating a fairer future for artists worldwide.&rdquo;
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ═══ 4. MISSION STRIP ═══ */}
      <section style={{ background: '#06040f', padding: '80px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 700, height: 400, background: 'radial-gradient(ellipse, rgba(245,158,11,0.07) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 760, margin: '0 auto' }}>
          <FadeIn>
            <h2 style={{ fontSize: 'clamp(30px, 4.5vw, 56px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.12, marginBottom: 24 }}>
                Not Just a Platform — A Music Republic.
            </h2>
            <p style={{ fontSize: 'clamp(17px, 2vw, 21px)', color: 'rgba(255,255,255,0.65)', lineHeight: 1.75, maxWidth: 620, margin: '0 auto 40px' }}>
              Our aim is to make Musica Republica a useful home for independent artists and their fans. Promoter, venue, and other community tools remain part of the longer-term vision.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              {['Artists. Fans. Promoters. Venues. United.'].map(s => (
                <span key={s} style={{ fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.06em' }}>{s}</span>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ═══ 4. FIVE PILLARS ═══ */}
      <section style={{ padding: '100px 24px', maxWidth: 1200, margin: '0 auto' }}>
        <FadeIn>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 14 }}>What We Stand For</p>
            <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 0 }}>
              Built For Artists. Built For The Future.
            </h2>
          </div>
        </FadeIn>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {[
            {
              icon: '01', color: '#f59e0b', title: 'Artist Discovery',
              desc: 'We are working toward better ways for fans to find independent artists and music.',
            },
            {
              icon: '02', color: '#7c3aed', title: 'Music and technology',
              desc: 'We are exploring how the platform can support different ways of making and sharing music.',
            },
            {
              icon: '03', color: '#e91e8c', title: 'Founding Artist Status',
              desc: 'A £25 Founding Artist membership for people who want to support the project. The benefits described are proposals, not guarantees.',
            },
            {
              icon: '04', color: '#22c55e', title: 'A wider music community',
              desc: 'Promoter and venue features are planned, not currently available.',
            },
            {
              icon: '05', color: '#60a5fa', title: 'Artist and fan connection',
              desc: 'Paid fan memberships and merchandise are not launched. We will share updates as plans develop.',
            },
          ].map(({ icon, color, title, desc }, i) => (
            <FadeIn key={title} delay={i * 80}>
              <div style={{
                background: 'rgba(255,255,255,0.03)',
                border: `1px solid ${color}25`,
                borderTop: `3px solid ${color}`,
                borderRadius: 20,
                padding: '32px 28px',
                height: '100%',
              }}>
                <div style={{ fontSize: 36, marginBottom: 18 }}>{icon}</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 12, lineHeight: 1.3 }}>{title}</h3>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.58)', lineHeight: 1.75, margin: 0 }}>{desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ═══ 5. PRODUCT PREVIEW ═══ */}
      <section style={{ background: '#06040f', padding: '72px 24px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <FadeIn>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 36, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#22c55e', marginBottom: 6 }}>Illustrative Demo Media</p>
                <h2 style={{ fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 800, letterSpacing: '-0.02em' }}>A preview of an artist music page</h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.10)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 100, padding: '6px 16px' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.06em' }}>Demo content — not real activity</span>
              </div>
            </div>
            <div className="mr-demo-preview" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.8fr) minmax(0, 1.2fr)', gap: 18 }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(233,30,140,0.25)', borderRadius: 18, padding: 24, minWidth: 0 }}>
                <p style={{ margin: '0 0 18px', color: '#f9a8d4', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase' }}>Demo artist profile</p>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#e91e8c)', marginBottom: 16 }} />
                <h3 style={{ margin: '0 0 6px', fontSize: 23 }}>Artist name</h3>
                <p style={{ margin: 0, color: 'rgba(255,255,255,0.55)', lineHeight: 1.65 }}>A sample profile layout for an independent artist.</p>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: 24, minWidth: 0 }}>
                <p style={{ margin: '0 0 18px', color: '#fbbf24', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase' }}>Demo media card</p>
                <div style={{ height: 120, borderRadius: 12, background: 'linear-gradient(135deg,rgba(124,58,237,0.35),rgba(233,30,140,0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <span aria-hidden="true" style={{ width: 46, height: 46, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.65)', display: 'grid', placeItems: 'center', color: '#fff' }}>Play</span>
                </div>
                <h3 style={{ margin: '0 0 5px', fontSize: 18 }}>Sample track title</h3>
                <p style={{ margin: 0, color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>Illustrative preview only. No activity or financial transaction is represented.</p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ═══ 6. DIRECT-TO-FAN ═══ */}
      <section style={{ position: 'relative', padding: '80px 0', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_waveform.jpg" alt="" fill style={{ objectFit: 'cover', objectPosition: 'center' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(10,5,20,0.93) 0%, rgba(10,5,20,0.72) 45%, rgba(10,5,20,0.18) 100%)' }} />
        </div>
        <div className="mr-df-grid" style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
          <FadeIn>
            <p style={{ fontSize: 13, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 18 }}>Music and direct-to-fan tools</p>
            <h2 style={{ fontSize: 'clamp(34px, 4.5vw, 60px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.02em', marginBottom: 24 }}>
              Share Your Music.<br />Build Your Artist Page.
            </h2>
            <p style={{ fontSize: 19, color: 'rgba(255,255,255,0.85)', lineHeight: 1.72, marginBottom: 36, maxWidth: 460 }}>
              Artist music pages and direct-to-fan tools are part of the product. The current transaction rule is 80% to the artist and 20% to the platform; it does not promise automatic payouts.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 40px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {['Artist music pages', 'Artist dashboard tools', 'Current transaction allocation: 80% artist / 20% platform', 'Transfers are not automatic'].map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 17, color: 'rgba(255,255,255,0.88)' }}>
                  <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(233,30,140,0.2)', border: '1.5px solid #e91e8c', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><polyline points="2,6 5,9 10,3" stroke="#e91e8c" strokeWidth="2"/></svg>
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/founding-artists" style={{
              display: 'inline-flex', alignItems: 'center', height: 52, padding: '0 30px', borderRadius: 12,
              border: '2px solid #e91e8c', color: '#e91e8c', fontSize: 17, fontWeight: 700, textDecoration: 'none',
            }}>
              Apply As A Founding Artist →
            </Link>
          </FadeIn>
          <div />
        </div>
      </section>

      {/* ═══ 7. OWN YOUR MUSIC ═══ */}
      <section style={{ position: 'relative', padding: '140px 0', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_guitarist.jpg" alt="" fill style={{ objectFit: 'cover', objectPosition: 'center' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(10,5,20,0.0) 0%, rgba(10,5,20,0.42) 50%, rgba(10,5,20,0.82) 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(10,5,20,0.32) 0%, rgba(10,5,20,0.0) 30%, rgba(10,5,20,0.0) 60%, rgba(10,5,20,0.72) 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 680, margin: '0 auto', padding: '0 32px', textAlign: 'center' }}>
          <FadeIn>
            <h2 style={{ fontSize: 'clamp(38px, 5vw, 68px)', fontWeight: 900, lineHeight: 1.06, letterSpacing: '-0.025em', marginBottom: 24, textShadow: '0 4px 32px rgba(0,0,0,0.95)' }}>
              Your Music.<br />Your Artist Page.
            </h2>
            <p style={{ fontSize: 19, color: 'rgba(255,255,255,0.9)', lineHeight: 1.72, marginBottom: 52, textShadow: '0 2px 16px rgba(0,0,0,0.9)' }}>
              Start a seven-day trial of the artist tools. Normal membership is €10 EUR monthly; Founding Artist membership is a separate £25 GBP one-time option.
            </p>
            <div className="mr-facts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 20, marginBottom: 48 }}>
              {[{ stat: '7 days', label: 'Normal artist trial' }, { stat: '€10/month', label: 'Normal membership' }, { stat: '£25 once', label: 'Founding Artist membership' }].map(({ stat, label }) => (
                <div key={label} style={{ background: 'rgba(10,5,20,0.6)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 18, padding: '28px 16px', backdropFilter: 'blur(12px)' }}>
                  <p style={{ fontSize: 48, fontWeight: 900, color: '#f59e0b', letterSpacing: '-0.03em', marginBottom: 6, lineHeight: 1 }}>{stat}</p>
                  <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.78)', fontWeight: 600 }}>{label}</p>
                </div>
              ))}
            </div>
            <Link href="/founding-artists" style={{
              display: 'inline-flex', alignItems: 'center', height: 56, padding: '0 36px', borderRadius: 12,
              background: '#e91e8c', color: '#fff', fontSize: 17, fontWeight: 700, textDecoration: 'none',
              backdropFilter: 'blur(8px)', boxShadow: '0 8px 32px rgba(233,30,140,0.5)',
            }}>
              Secure Your Founding Artist Spot →
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ═══ 8. THE FIRST 1,000 CTA ═══ */}
      <section style={{
        background: 'linear-gradient(135deg, #1a0533 0%, #3d0d7a 50%, #1a0533 100%)',
        padding: '100px 24px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 900, height: 500, background: 'radial-gradient(ellipse, rgba(245,158,11,0.10) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.4), transparent)' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1100, margin: '0 auto' }}>
          <div className="mr-cta1-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
            <FadeIn>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 28 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#f59e0b' }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Founding Artist Membership</span>
              </div>
              <h2 style={{ fontSize: 'clamp(28px, 3.5vw, 48px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.12, marginBottom: 18 }}>
                The First 1,000 Will Help Shape the Future of Independent Music.
              </h2>
              <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', lineHeight: 1.72, marginBottom: 36 }}>
                Founding Artist membership is £25 GBP once, manually verified in Tide, with no founder renewal fee. Normal membership is €10 EUR monthly after a seven-day trial. EUR checkout awaits a compatible approved payment method; existing access is preserved meanwhile.
              </p>
              <Link href="/founding-artists" style={{
                display: 'inline-flex', alignItems: 'center', height: 56, padding: '0 36px', borderRadius: 14,
                background: '#e91e8c', color: '#fff', fontSize: 17, fontWeight: 700, textDecoration: 'none',
                boxShadow: '0 6px 28px rgba(233,30,140,0.5)',
              }}>
                Explore Founding Artist membership
              </Link>
            </FadeIn>
            <FadeIn delay={120}>
              <p style={{ margin: '0 0 14px', color: '#f9a8d4', fontSize: 12, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase' }}>Proposed founder benefits — not guaranteed</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { text: 'Proposed founder recognition' },
                  { text: 'Proposed feedback opportunities' },
                  { text: 'Proposed community participation' },
                  { text: 'No guaranteed promotion or placement' },
                  { text: 'No guaranteed fee changes' },
                  { text: 'No equity or financial returns' },
                ].map(({ text }) => (
                  <li key={text} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 14 }}>
                    <span aria-hidden="true" style={{ width: 22, height: 3, flexShrink: 0, background: '#f59e0b', borderRadius: 2 }} />
                    <span style={{ fontSize: 16, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>{text}</span>
                  </li>
                ))}
              </ul>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ═══ 8b. ONE PLATFORM. EVERY OPPORTUNITY. ═══ */}
      <section style={{ background: '#07091a', padding: '96px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <FadeIn>
            <div style={{ textAlign: 'center', marginBottom: 56 }}>
              <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#9d5cf7', marginBottom: 14 }}>Current status</p>
              <h2 style={{ fontSize: 'clamp(30px, 4vw, 54px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 18 }}>
                What’s Available.<br />What’s Still Planned.
              </h2>
              <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.55)', maxWidth: 560, margin: '0 auto' }}>
                Normal membership starts with a seven-day trial, then €10 EUR per month. Payment readiness is shown in the dashboard; future features are labelled as plans.
              </p>
            </div>
          </FadeIn>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              {[
               { icon: '01', label: 'Artist accounts and music', color: '#e91e8c', status: 'Beta / Limited Availability' },
               { icon: '02', label: 'Manual Tide verification', color: '#f59e0b', status: 'Beta / Limited Availability' },
               { icon: '03', label: 'Music Video Studio', color: '#9d5cf7', status: 'In Development' },
               { icon: '04', label: 'Fan memberships', color: '#60a5fa', status: 'Planned / Coming Soon' },
               { icon: '05', label: 'Merchandise', color: '#60a5fa', status: 'Planned / Coming Soon' },
               { icon: '06', label: 'Promoter and venue tools', color: '#22c55e', status: 'Planned / Coming Soon' },
            ].map(({ icon, label, color, status }, i) => (
              <FadeIn key={label} delay={i * 50}>
                <div style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${color}25`, borderTop: `3px solid ${color}60`, borderRadius: 18, padding: '28px 20px', textAlign: 'center', position: 'relative' }}>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>{icon}</div>
                  <p style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 8 }}>{label}</p>
                  <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '3px 10px', borderRadius: 100, background: status === 'Live' ? 'rgba(34,197,94,0.15)' : status === 'Soon' ? 'rgba(245,158,11,0.15)' : 'rgba(96,165,250,0.12)', color: status === 'Live' ? '#4ade80' : status === 'Soon' ? '#fbbf24' : '#60a5fa', border: `1px solid ${status === 'Live' ? 'rgba(34,197,94,0.3)' : status === 'Soon' ? 'rgba(245,158,11,0.3)' : 'rgba(96,165,250,0.25)'}` }}>
                    {status}
                  </span>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 8c. AI MUSIC TEASER ═══ */}
      <section style={{ background: 'linear-gradient(135deg, #07091a 0%, #120a2e 50%, #07091a 100%)', padding: '100px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(124,58,237,0.14) 0%, transparent 65%)' }} />
          <div style={{ position: 'absolute', top: '20%', right: '10%', width: 300, height: 300, background: 'radial-gradient(ellipse, rgba(6,182,212,0.07) 0%, transparent 65%)' }} />
        </div>
        <div className="mr-ai-grid" style={{ position: 'relative', zIndex: 2, maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72, alignItems: 'center' }}>
          <FadeIn>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 28 }}>
              <span aria-hidden="true" style={{ width: 18, height: 2, background: '#9d5cf7' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#9d5cf7', letterSpacing: '0.18em', textTransform: 'uppercase' }}>AI Music Welcome</span>
            </div>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 20 }}>
              AI Music Has A<br /><span style={{ color: '#9d5cf7' }}>Home Here.</span>
            </h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, marginBottom: 18 }}>
              Artists can use the platform to share their music. Dedicated AI-music features are not being claimed as available here.
            </p>
            <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.42)', lineHeight: 1.65, marginBottom: 36 }}>
              Artist tools and account workflows are in beta / limited availability.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/ai-music" style={{
                display: 'inline-flex', alignItems: 'center', height: 52, padding: '0 28px', borderRadius: 12,
                background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.35)', color: '#c084fc', fontSize: 16, fontWeight: 700, textDecoration: 'none',
              }}>
                Learn About AI Music →
              </Link>
              <Link href="/founding-artists" style={{
                display: 'inline-flex', alignItems: 'center', height: 52, padding: '0 28px', borderRadius: 12,
                background: '#e91e8c', color: '#fff', fontSize: 16, fontWeight: 700, textDecoration: 'none',
              }}>
                Join The Republic
              </Link>
            </div>
          </FadeIn>
          <FadeIn delay={120}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { icon: '01', label: 'Traditional', color: '#e91e8c', desc: 'Instruments and live recording' },
                { icon: '02', label: 'DAW / Electronic', color: '#f59e0b', desc: 'Production and synthesis' },
                { icon: '03', label: 'AI Generated', color: '#9d5cf7', desc: 'A creative approach to music' },
                { icon: '04', label: 'Human + AI', color: '#22c55e', desc: 'Collaborative creation' },
              ].map(({ icon, label, color, desc }) => (
                <div key={label} style={{ background: `${color}0d`, border: `1px solid ${color}25`, borderRadius: 16, padding: '22px 18px' }}>
                  <div style={{ fontSize: 28, marginBottom: 10 }}>{icon}</div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 4 }}>{label}</p>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', lineHeight: 1.5 }}>{desc}</p>
                  <p style={{ fontSize: 11, fontWeight: 700, color, marginTop: 10 }}>✓ Welcomed</p>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ═══ 9. COMING SOON ═══ */}
      <section style={{ background: '#0a0a0f', padding: '100px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <FadeIn>
            <div style={{ textAlign: 'center', marginBottom: 60 }}>
              <p style={{ fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, color: '#60a5fa', marginBottom: 14 }}>Expanding Soon</p>
              <h2 style={{ fontSize: 'clamp(26px, 3.5vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 12 }}>More Than Streaming — A Music Ecosystem.</h2>
              <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.45)', maxWidth: 520, margin: '0 auto' }}>
                Future ideas are shown for context only. Availability and delivery timing are not promised.
              </p>
            </div>
          </FadeIn>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: 20 }}>
              {[
               { icon: '01', title: 'Venue Directory', desc: 'Planned directory for artists to find performance spaces.' },
               { icon: '02', title: 'Promoter Hub', desc: 'Planned tools for promoters and independent artists.' },
               { icon: '03', title: 'Merchandise', desc: 'Merchandise is not launched.' },
               { icon: '04', title: 'Fan Memberships', desc: 'Paid fan memberships are not launched.' },
               { icon: '05', title: 'Crowdfunding', desc: 'A future concept for artist-led funding.' },
               { icon: '06', title: 'Mobile Apps', desc: 'Android source exists without release evidence. iOS has not been found.' },
            ].map(({ icon, title, desc }) => (
              <FadeIn key={title}>
                <div style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 20, padding: '32px 26px',
                  position: 'relative', overflow: 'hidden',
                }}>
                  <div style={{ position: 'absolute', top: 16, right: 16 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#60a5fa', background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.25)', padding: '3px 10px', borderRadius: 100, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Planned / Coming Soon</span>
                  </div>
                  <div style={{ fontSize: 32, marginBottom: 18, opacity: 0.7 }}>{icon}</div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: 'rgba(255,255,255,0.65)', marginBottom: 10 }}>{title}</h3>
                  <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', lineHeight: 1.7, margin: 0 }}>{desc}</p>
                   <div style={{ marginTop: 20, fontSize: 13, fontWeight: 600, color: '#60a5fa' }}>No launch date promised</div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 11. FINAL APPLY CTA ═══ */}
      <section style={{ background: '#06040f', padding: '100px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse, rgba(124,58,237,0.14) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 580, margin: '0 auto' }}>
          <FadeIn>
            <Image src="/logo.png" alt="Musica Republica" width={56} height={52} quality={100} style={{ objectFit: 'contain', margin: '0 auto 24px', display: 'block', borderRadius: 14 }} />
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.1, marginBottom: 18 }}>
              The Revolution Starts<br />With The First 1,000.
            </h2>
            <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.58)', marginBottom: 44, lineHeight: 1.65 }}>
              Connect Your Entire Music World In One Place. Start a seven-day trial, then normal membership is €10 monthly. Founding Artist membership is £25 once.
            </p>
            <Link href="/founding-artists" style={{
              display: 'inline-flex', alignItems: 'center', height: 60, padding: '0 48px', borderRadius: 16,
              background: '#e91e8c', color: '#fff', fontSize: 18, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 8px 36px rgba(233,30,140,0.55)',
            }}>
              View Founding Artist membership
            </Link>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', marginTop: 20 }}>
              Availability appears above only when current verified stats load successfully.
            </p>
          </FadeIn>
        </div>
      </section>

      <Footer />
    </main>
  )
}
