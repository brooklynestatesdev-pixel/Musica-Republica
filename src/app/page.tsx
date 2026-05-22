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
      transition: `opacity 0.75s ease ${delay}ms, transform 0.75s ease ${delay}ms`,
      ...style,
    }}>
      {children}
    </div>
  )
}

const MARQUEE_ITEMS = [
  '10,000+ Artists', 'Direct-to-Fan', 'Fair Royalties', 'Live Events',
  'Independent', 'United by Passion', 'Artist-Owned', 'Global Distribution',
  '80% Artist Payout', 'Real-Time Analytics', 'No Gatekeepers',
]

export default function HomePage() {
  const [heroLoaded, setHeroLoaded] = useState(false)

  return (
    <main style={{ background: '#0a0a0f', color: '#fff', overflowX: 'hidden' }}>

      {/* ═══════════════════════════════════════════════════════
          1. HERO SECTION
      ═══════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>

        {/* Background image */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          <Image
            src="/images/image_hero.jpg"
            alt=""
            fill
            priority
            quality={90}
            style={{ objectFit: 'cover', objectPosition: 'center top', opacity: heroLoaded ? 1 : 0, transition: 'opacity 0.8s ease' }}
            onLoad={() => setHeroLoaded(true)}
          />
          {/* Gradient overlay — subtle at top, heavier at bottom for text */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to bottom, rgba(10,5,20,0.28) 0%, rgba(10,5,20,0.52) 30%, rgba(10,5,20,0.62) 55%, rgba(10,5,20,0.88) 82%, rgba(10,5,20,0.97) 100%)',
          }} />
        </div>

        {/* Navbar spacer */}
        <div style={{ height: 64 }} />

        {/* Hero content */}
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 960, margin: '0 auto', padding: '0 24px', paddingTop: 80, paddingBottom: 140, textAlign: 'center' }}>

          <div style={{
            opacity: heroLoaded ? 1 : 0, transform: heroLoaded ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s',
          }}>

            {/* ── Hero Logo ── */}
            <div style={{
              position: 'relative', width: 240, height: 240, margin: '0 auto 40px',
              animation: 'heroLogoFloat 5.5s ease-in-out infinite',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {/* Outer wide bloom — logo's own blue */}
              <div style={{
                position: 'absolute', inset: -70,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(26,80,180,0.38) 0%, rgba(26,80,180,0.15) 45%, transparent 72%)',
                animation: 'heroGlowPulse 4.5s ease-in-out infinite',
              }} />
              {/* Rotating ring — exact logo people colours */}
              <div style={{
                position: 'absolute', inset: -5,
                borderRadius: 20,
                border: '2px solid transparent',
                background: 'linear-gradient(rgba(0,0,0,0) 0 0) padding-box, conic-gradient(from 0deg, #9b30d9, #1e5fbb, #00afc8, #28a745, #f07800, #e63a2f, #9b30d9) border-box',
                animation: 'heroRingRotate 8s linear infinite',
                opacity: 0.75,
              }} />
              {/* Inner tight glow — logo blue */}
              <div style={{
                position: 'absolute', inset: -18,
                borderRadius: 18,
                background: 'radial-gradient(circle, rgba(26,80,180,0.32) 0%, rgba(0,160,200,0.14) 55%, transparent 78%)',
                animation: 'heroGlowPulse 3.8s ease-in-out infinite 1.2s',
              }} />
              {/* Logo — exact colours, no filter distortion */}
              <Image
                src="/logo.png"
                alt="Musica Republica"
                width={240}
                height={225}
                quality={100}
                priority
                style={{
                  objectFit: 'contain',
                  width: 240, height: 225,
                  position: 'relative', zIndex: 2,
                  borderRadius: 16,
                  boxShadow: '0 0 32px 8px rgba(26,80,180,0.45), 0 0 64px 20px rgba(26,80,180,0.18)',
                  animation: 'heroLogoFloat 5.5s ease-in-out infinite',
                }}
              />
            </div>

            {/* Eyebrow */}
            <p style={{
              fontSize: 15, letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700,
              color: '#fbbf24', marginBottom: 32,
              textShadow: '0 2px 16px rgba(0,0,0,0.95)',
            }}>
              Independent Music United by Passion
            </p>

            {/* H1 */}
            <h1 style={{
              fontSize: 'clamp(52px, 9vw, 112px)', fontWeight: 900, lineHeight: 1.02,
              letterSpacing: '-0.03em', marginBottom: 32,
            }}>
              <span style={{ textShadow: '0 4px 40px rgba(0,0,0,1), 0 2px 8px rgba(0,0,0,0.9)', display: 'block' }}>Empower the Artist.</span>
              <span style={{
                background: 'linear-gradient(135deg, #fbbf24 0%, #e91e8c 55%, #a855f7 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 4px 24px rgba(0,0,0,1))',
                display: 'block',
              }}>
                Elevate the World.
              </span>
            </h1>

            {/* Sub — dark pill for contrast over busy image */}
            <div style={{ display: 'inline-block', background: 'rgba(10,5,20,0.55)', backdropFilter: 'blur(6px)', borderRadius: 16, padding: '20px 32px', marginBottom: 44, maxWidth: 600 }}>
              <p style={{
                fontSize: 'clamp(19px, 2.4vw, 24px)', color: 'rgba(255,255,255,0.95)',
                lineHeight: 1.6, margin: 0,
              }}>
                Musica Republica is a new global music community connecting independent musicians, AI creators, songwriters, live performers, venues, and listeners worldwide.
              </p>
              <p style={{ fontSize: 'clamp(15px, 1.8vw, 18px)', color: 'rgba(255,255,255,0.7)', marginTop: 12, marginBottom: 0 }}>
                Built for the future of music. <span style={{ color: '#fbbf24', fontWeight: 600 }}>Now accepting founding artists.</span>
              </p>
            </div>

            {/* CTAs */}
            <div style={{ display: 'flex', gap: 18, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/artist-apply" style={{
                display: 'inline-flex', alignItems: 'center', height: 60,
                padding: '0 42px', borderRadius: 14,
                background: '#e91e8c', color: '#fff',
                fontSize: 19, fontWeight: 700, textDecoration: 'none',
                boxShadow: '0 8px 40px rgba(233,30,140,0.55)',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 14px 48px rgba(233,30,140,0.7)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 40px rgba(233,30,140,0.55)' }}
              >
                Apply to Join as a Founding Artist
              </Link>
              <Link href="/browse" style={{
                display: 'inline-flex', alignItems: 'center', height: 60,
                padding: '0 42px', borderRadius: 14,
                background: 'rgba(255,255,255,0.1)', color: '#fff',
                border: '2px solid rgba(255,255,255,0.65)',
                fontSize: 19, fontWeight: 600, textDecoration: 'none',
                backdropFilter: 'blur(8px)',
                transition: 'border-color 0.2s, background 0.2s',
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#fff'; (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.18)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.65)'; (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.1)' }}
              >
                Explore Music
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)', zIndex: 2, opacity: 0.6, animation: 'bounce 2s ease-in-out infinite' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M12 5v14M5 12l7 7 7-7"/>
          </svg>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          2. MARQUEE STATS BAR
      ═══════════════════════════════════════════════════════ */}
      <div style={{
        background: 'rgba(10,5,20,0.97)', borderTop: '1px solid rgba(245,158,11,0.15)',
        borderBottom: '1px solid rgba(245,158,11,0.15)',
        padding: '14px 0', overflow: 'hidden', whiteSpace: 'nowrap',
      }}>
        <div style={{ display: 'inline-flex', animation: 'marquee 32s linear infinite', gap: 0 }}>
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} style={{ color: '#f59e0b', fontSize: 15, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', padding: '0 36px' }}>
              {item} <span style={{ color: 'rgba(245,158,11,0.35)', marginLeft: 36 }}>·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════
          3. DIRECT-TO-FAN — image_waveform.jpg
      ═══════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', padding: '120px 0', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_waveform.jpg" alt="" fill style={{ objectFit: 'cover', objectPosition: 'center' }} />
          {/* Gradient: heavy on left for text, fades to transparent on right */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(10,5,20,0.93) 0%, rgba(10,5,20,0.75) 45%, rgba(10,5,20,0.2) 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', padding: '0 40px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
          <FadeIn>
            <p style={{ fontSize: 14, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 18 }}>Distribution</p>
            <h2 style={{ fontSize: 'clamp(38px, 5vw, 64px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.02em', marginBottom: 24 }}>
              Your Music.<br />Direct to Every Ear.
            </h2>
            <p style={{ fontSize: 21, color: 'rgba(255,255,255,0.88)', lineHeight: 1.7, marginBottom: 36, maxWidth: 480 }}>
              No gatekeepers. No middlemen. Musica Republica distributes your tracks directly to fans and platforms worldwide while you keep what you&apos;ve earned.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 40px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {['Instant uploads', 'Global reach', 'Real-time analytics', 'Fair 90/10 splits'].map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 19, color: 'rgba(255,255,255,0.92)' }}>
                  <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(233,30,140,0.2)', border: '1.5px solid #e91e8c', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><polyline points="2,6 5,9 10,3" stroke="#e91e8c" strokeWidth="2"/></svg>
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 50, padding: '0 30px', borderRadius: 10,
              border: '2px solid #e91e8c', color: '#e91e8c', fontSize: 18, fontWeight: 700, textDecoration: 'none',
              transition: 'background 0.2s',
            }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(233,30,140,0.12)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
            >
              Start Distributing →
            </Link>
          </FadeIn>
          <div /> {/* right side shows through the image */}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          4. BUILT FOR ARTISTS — image_studio.jpg
      ═══════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', padding: '120px 0', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_studio.jpg" alt="" fill style={{ objectFit: 'cover', objectPosition: 'center' }} />
          {/* Gradient: heavy on right for text, fades to transparent on left */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to left, rgba(10,5,20,0.92) 0%, rgba(10,5,20,0.65) 45%, rgba(10,5,20,0.12) 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', padding: '0 40px', display: 'flex', justifyContent: 'flex-end' }}>
          <FadeIn style={{ maxWidth: 480 }}>
            <p style={{ fontSize: 14, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 18 }}>For Creators</p>
            <h2 style={{ fontSize: 'clamp(38px, 5vw, 64px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.02em', marginBottom: 24 }}>
              Professional Tools.<br />Artist Prices.
            </h2>
            <p style={{ fontSize: 21, color: 'rgba(255,255,255,0.88)', lineHeight: 1.7, marginBottom: 36 }}>
              Everything you need to record, release, and promote — built for independent musicians who refuse to compromise.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 40 }}>
              {['Mixing Tools', 'Mastering Suite', 'Collaboration Hub', 'Release Scheduler'].map(p => (
                <span key={p} style={{
                  padding: '10px 20px', borderRadius: 20, fontSize: 16, fontWeight: 600,
                  background: 'rgba(157,92,247,0.18)', border: '1px solid rgba(157,92,247,0.5)', color: '#d4b8ff',
                }}>
                  {p}
                </span>
              ))}
            </div>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 56, padding: '0 34px', borderRadius: 12,
              background: '#e91e8c', color: '#fff', fontSize: 18, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 6px 28px rgba(233,30,140,0.45)',
            }}>
              Explore the Platform →
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          5. OWN YOUR MUSIC — image_guitarist.jpg
      ═══════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', padding: '140px 0', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_guitarist.jpg" alt="" fill style={{ objectFit: 'cover', objectPosition: 'center' }} />
          {/* Radial gradient — lighter at center where guitarist is */}
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(10,5,20,0.0) 0%, rgba(10,5,20,0.4) 50%, rgba(10,5,20,0.78) 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(10,5,20,0.3) 0%, rgba(10,5,20,0.0) 30%, rgba(10,5,20,0.0) 60%, rgba(10,5,20,0.7) 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 680, margin: '0 auto', padding: '0 32px', textAlign: 'center' }}>
          <FadeIn>
            <h2 style={{ fontSize: 'clamp(40px, 5.5vw, 72px)', fontWeight: 900, lineHeight: 1.06, letterSpacing: '-0.025em', marginBottom: 24, textShadow: '0 4px 32px rgba(0,0,0,0.95)' }}>
              Your Art.<br />Your Rights. Always.
            </h2>
            <p style={{ fontSize: 21, color: 'rgba(255,255,255,0.92)', lineHeight: 1.7, marginBottom: 52, textShadow: '0 2px 16px rgba(0,0,0,0.9)' }}>
              Every track you upload stays yours. Musica Republica is built on the principle that artists own what they create — and get paid every time someone listens.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, marginBottom: 48 }}>
              {[
                { stat: '100%', label: 'Ownership' },
                { stat: '80%', label: 'Revenue to Artist' },
                { stat: '0', label: 'Hidden Fees' },
              ].map(({ stat, label }) => (
                <div key={label} style={{
                  background: 'rgba(10,5,20,0.6)', border: '1px solid rgba(255,255,255,0.18)',
                  borderRadius: 18, padding: '28px 16px', backdropFilter: 'blur(12px)',
                }}>
                  <p style={{ fontSize: 48, fontWeight: 900, color: '#f59e0b', letterSpacing: '-0.03em', marginBottom: 6, lineHeight: 1 }}>{stat}</p>
                  <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>{label}</p>
                </div>
              ))}
            </div>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 58, padding: '0 36px', borderRadius: 12,
              background: '#e91e8c', color: '#fff', fontSize: 18, fontWeight: 700, textDecoration: 'none',
              backdropFilter: 'blur(8px)', boxShadow: '0 8px 32px rgba(233,30,140,0.5)',
            }}>
              Learn About Ownership →
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          6. CATALOG & LEGACY — image_vinyl.jpg
      ═══════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', overflow: 'hidden', minHeight: 600, display: 'flex', alignItems: 'center' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_vinyl.jpg" alt="" fill style={{ objectFit: 'cover', objectPosition: 'center right' }} />
          {/* Solid gradient on left for text, let vinyl breathe on right */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(10,5,20,0.96) 0%, rgba(10,5,20,0.9) 35%, rgba(10,5,20,0.4) 60%, rgba(10,5,20,0.0) 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', padding: '100px 40px', width: '100%' }}>
          <FadeIn style={{ maxWidth: 480 }}>
            <p style={{ fontSize: 14, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 18 }}>Your Catalog</p>
            <h2 style={{ fontSize: 'clamp(38px, 5vw, 64px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.02em', marginBottom: 24 }}>
              Music That<br />Lasts Forever.
            </h2>
            <p style={{ fontSize: 21, color: 'rgba(255,255,255,0.88)', lineHeight: 1.7, marginBottom: 40 }}>
              Build a catalog that grows with you. Every release is preserved, promoted, and monetized — so your legacy outlives the algorithm.
            </p>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 56, padding: '0 34px', borderRadius: 12,
              background: '#e91e8c', color: '#fff', fontSize: 18, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 6px 28px rgba(233,30,140,0.45)',
            }}>
              Build Your Catalog →
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          7. COMMUNITY — image_crowd.jpg
      ═══════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', padding: '140px 0 160px', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_crowd.jpg" alt="" fill style={{ objectFit: 'cover', objectPosition: 'center' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(10,5,20,0.3) 0%, rgba(10,5,20,0.25) 40%, rgba(10,5,20,0.65) 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 700, margin: '0 auto', padding: '0 32px', textAlign: 'center' }}>
          <FadeIn>
            <h2 style={{ fontSize: 'clamp(40px, 5.5vw, 68px)', fontWeight: 900, lineHeight: 1.06, letterSpacing: '-0.025em', marginBottom: 24, textShadow: '0 4px 32px rgba(0,0,0,0.95)' }}>
              A Movement,<br />Not Just a Platform.
            </h2>
            <p style={{ fontSize: 21, color: 'rgba(255,255,255,0.92)', lineHeight: 1.7, marginBottom: 44, textShadow: '0 2px 16px rgba(0,0,0,0.85)' }}>
              Join thousands of artists and fans building something real. Musica Republica is where passion turns into community.
            </p>
            {/* Social proof */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 44 }}>
              <div style={{ display: 'flex' }}>
                {['#e91e8c','#f59e0b','#9d5cf7','#60a5fa','#22c55e'].map((c, i) => (
                  <div key={i} style={{
                    width: 42, height: 42, borderRadius: '50%', background: c,
                    border: '2px solid rgba(10,5,20,0.8)', marginLeft: i === 0 ? 0 : -12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, fontWeight: 700, color: '#fff',
                  }}>
                    {['A','M','J','S','K'][i]}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.95)', textShadow: '0 2px 12px rgba(0,0,0,0.9)', fontWeight: 500 }}>
                <strong style={{ color: '#fff' }}>12,000+</strong> artists already in the Republic
              </p>
            </div>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 60, padding: '0 42px', borderRadius: 14,
              background: '#e91e8c', color: '#fff', fontSize: 19, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 8px 36px rgba(233,30,140,0.55)',
            }}>
              Join the Community →
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          8. LIVE EVENTS — image_stage.jpg
      ═══════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', padding: '120px 0', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_stage.jpg" alt="" fill style={{ objectFit: 'cover', objectPosition: 'center' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to left, rgba(10,5,20,0.88) 0%, rgba(10,5,20,0.5) 50%, rgba(10,5,20,0.1) 100%)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', padding: '0 40px', display: 'flex', justifyContent: 'flex-end' }}>
          <FadeIn style={{ maxWidth: 480 }}>
            <p style={{ fontSize: 14, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 18 }}>Live &amp; Events</p>
            <h2 style={{ fontSize: 'clamp(38px, 5vw, 64px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.02em', marginBottom: 24 }}>
              From Studio<br />to Stage.
            </h2>
            <p style={{ fontSize: 21, color: 'rgba(255,255,255,0.88)', lineHeight: 1.7, marginBottom: 36 }}>
              Musica Republica connects artists with promoters, venues, and fans for live experiences that convert listeners into lifelong supporters.
            </p>
            {/* Partner placeholder row */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 40, flexWrap: 'wrap' }}>
              {['Venues', 'Promoters', 'Booking Agents', 'Ticketing'].map(p => (
                <span key={p} style={{
                  padding: '9px 18px', borderRadius: 8, fontSize: 15, fontWeight: 600,
                  background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.4)', color: '#fbbf24',
                }}>
                  {p}
                </span>
              ))}
            </div>
            <Link href="/promoters" style={{
              display: 'inline-flex', alignItems: 'center', height: 56, padding: '0 34px', borderRadius: 12,
              background: '#e91e8c', color: '#fff', fontSize: 18, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 6px 28px rgba(233,30,140,0.45)',
            }}>
              Partner With Us →
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          9. TESTIMONIALS — image_lights.jpg
      ═══════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', padding: '120px 0', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Image src="/images/image_lights.jpg" alt="" fill style={{ objectFit: 'cover', objectPosition: 'center' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,5,20,0.68)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1200, margin: '0 auto', padding: '0 32px' }}>
          <FadeIn>
            <p style={{ textAlign: 'center', fontSize: 14, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 14 }}>Artists Speak</p>
            <h2 style={{ textAlign: 'center', fontSize: 'clamp(34px, 4vw, 54px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 60 }}>
              The Republic in Their Words
            </h2>
          </FadeIn>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 24 }}>
            {[
              { quote: "I released my EP through Musica Republica and kept 80% of every sale. No label, no manager, just me and my fans.", name: 'Jade Moreau', genre: 'R&B / Soul', color: '#e91e8c' },
              { quote: "The platform feels like it was built by artists, for artists. The tools actually make sense and the community is real.", name: 'Tomas Vidal', genre: 'Electronic / Pop', color: '#f59e0b' },
              { quote: "I went from zero to my first 500 fans in three months. The distribution and promotion tools are genuinely powerful.", name: 'Amara Diallo', genre: 'Afrobeats / Hip-Hop', color: '#9d5cf7' },
            ].map(({ quote, name, genre, color }, i) => (
              <FadeIn key={name} delay={i * 100}>
                <div style={{
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 20, padding: '32px 28px', backdropFilter: 'blur(8px)',
                  height: '100%',
                }}>
                  <div style={{ fontSize: 40, color, marginBottom: 16, lineHeight: 1 }}>&ldquo;</div>
                  <p style={{ fontSize: 19, color: 'rgba(255,255,255,0.92)', lineHeight: 1.75, marginBottom: 28, fontStyle: 'italic' }}>
                    {quote}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 50, height: 50, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                      {name[0]}
                    </div>
                    <div>
                      <p style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 3 }}>{name}</p>
                      <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>{genre}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          10a. AI MUSIC REPUBLIC — deep-space dark section
      ═══════════════════════════════════════════════════════ */}
      <section style={{ background: '#06040f', padding: '120px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 1000, height: 600, background: 'radial-gradient(ellipse, rgba(124,58,237,0.14) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '20%', right: '5%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(233,30,140,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1100, margin: '0 auto' }}>
          <FadeIn>
            <p style={{ textAlign: 'center', fontSize: 14, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#7c3aed', marginBottom: 14 }}>
              New Frontier
            </p>
            <h2 style={{ textAlign: 'center', fontSize: 'clamp(34px, 4vw, 56px)', fontWeight: 900, letterSpacing: '-0.025em', marginBottom: 18 }}>
              AI Music Republic
            </h2>
            <p style={{ textAlign: 'center', fontSize: 'clamp(16px, 2vw, 20px)', color: 'rgba(255,255,255,0.62)', maxWidth: 580, margin: '0 auto 64px', lineHeight: 1.65 }}>
              Discover the frontier of AI-assisted and AI-generated music — where human creativity meets machine imagination.
            </p>
          </FadeIn>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
            {[
              { icon: '🎸', title: 'Human + AI Collaborations', desc: 'Music made by artists using AI as a creative instrument — the new studio toolkit.', color: '#e91e8c' },
              { icon: '🔭', title: 'Future Sounds', desc: 'Experimental and generative AI compositions pushing the edges of what music can be.', color: '#7c3aed' },
              { icon: '🤖', title: 'AI Artist Spotlight', desc: 'Featured AI-native creators building entirely new sonic identities from the ground up.', color: '#f59e0b' },
              { icon: '⚗️', title: 'Experimental AI Artists', desc: 'Boundary-pushing sonic experiments at the intersection of code, data, and art.', color: '#60a5fa' },
            ].map(({ icon, title, desc, color }, i) => (
              <FadeIn key={title} delay={i * 80}>
                <div style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: `1px solid ${color}30`,
                  borderTop: `2px solid ${color}`,
                  borderRadius: 18,
                  padding: '32px 26px',
                  height: '100%',
                  transition: 'border-color 0.2s',
                }}>
                  <div style={{ fontSize: 32, marginBottom: 16 }}>{icon}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 10, lineHeight: 1.35 }}>{title}</h3>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.58)', lineHeight: 1.7, margin: 0 }}>{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={200}>
            <div style={{ textAlign: 'center', marginTop: 56 }}>
              <Link href="/discover#ai-music" style={{
                display: 'inline-flex', alignItems: 'center', gap: 10, height: 54,
                padding: '0 36px', borderRadius: 14,
                background: 'linear-gradient(135deg, #1a0533, #7c3aed)',
                color: '#fff', fontSize: 16, fontWeight: 700, textDecoration: 'none',
                boxShadow: '0 4px 28px rgba(124,58,237,0.5)',
              }}>
                Explore AI Music →
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          10b. FOUNDING ARTISTS BAND — warm gradient call to action
      ═══════════════════════════════════════════════════════ */}
      <section style={{
        background: 'linear-gradient(135deg, #1a0533 0%, #3d0d7a 50%, #1a0533 100%)',
        padding: '100px 24px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 900, height: 500, background: 'radial-gradient(ellipse, rgba(245,158,11,0.10) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.4), transparent)' }} />

        <div style={{ position: 'relative', zIndex: 2, maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>

            {/* Left — copy */}
            <FadeIn>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 100, padding: '6px 18px', marginBottom: 28 }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#f59e0b' }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Limited Places</span>
                </div>
                <h2 style={{ fontSize: 'clamp(30px, 3.5vw, 50px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.12, marginBottom: 18 }}>
                  Become a<br />
                  <span style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #e91e8c 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Founding Artist
                  </span>
                </h2>
                <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.68)', lineHeight: 1.7, marginBottom: 36, maxWidth: 460 }}>
                  Artist submissions are now open during our beta phase. Upload automation is being finalised — apply now to secure your place before we close the programme.
                </p>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  <Link href="/artist-apply" style={{
                    display: 'inline-flex', alignItems: 'center', height: 52,
                    padding: '0 32px', borderRadius: 12,
                    background: '#e91e8c', color: '#fff',
                    fontSize: 16, fontWeight: 700, textDecoration: 'none',
                    boxShadow: '0 4px 24px rgba(233,30,140,0.5)',
                  }}>
                    Apply Now →
                  </Link>
                  <Link href="/founding-artists" style={{
                    display: 'inline-flex', alignItems: 'center', height: 52,
                    padding: '0 32px', borderRadius: 12,
                    background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.8)',
                    border: '1.5px solid rgba(255,255,255,0.2)',
                    fontSize: 16, fontWeight: 600, textDecoration: 'none',
                  }}>
                    Learn More
                  </Link>
                </div>
              </div>
            </FadeIn>

            {/* Right — benefits */}
            <FadeIn delay={100}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { icon: '🎯', text: 'Featured placement on the platform from day one' },
                  { icon: '📣', text: 'Early promotion to our growing global audience' },
                  { icon: '⚡', text: 'Priority access to every new feature we ship' },
                  { icon: '💰', text: 'Keep 80% of every sale — forever' },
                  { icon: '🌍', text: 'Part of a global independent music community' },
                ].map(({ icon, text }, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 16,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.09)',
                    borderRadius: 14, padding: '16px 20px',
                  }}>
                    <span style={{ fontSize: 22, flexShrink: 0 }}>{icon}</span>
                    <span style={{ fontSize: 15, color: 'rgba(255,255,255,0.82)', fontWeight: 500 }}>{text}</span>
                  </div>
                ))}
              </div>
            </FadeIn>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          10. FINAL CTA — gradient, no image
      ═══════════════════════════════════════════════════════ */}
      <section style={{ background: 'linear-gradient(135deg, #0a0510 0%, #1a0533 50%, #2d0a5e 100%)', padding: '140px 32px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        {/* Subtle radial glow */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 400, background: 'radial-gradient(ellipse, rgba(233,30,140,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 2, maxWidth: 640, margin: '0 auto' }}>
          <FadeIn>
            <Image src="/logo.png" alt="Musica Republica" width={72} height={68} quality={100} className="mx-auto mb-8 rounded-2xl" style={{ objectFit: 'contain' }} />
            <h2 style={{ fontSize: 'clamp(40px, 5.5vw, 72px)', fontWeight: 900, lineHeight: 1.06, letterSpacing: '-0.03em', marginBottom: 20 }}>
              Ready to Own<br />Your Sound?
            </h2>
            <p style={{ fontSize: 22, color: 'rgba(255,255,255,0.75)', lineHeight: 1.65, marginBottom: 52 }}>
              Independent Music. United by Passion.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
              <Link href="/signup/artist" style={{
                display: 'inline-flex', alignItems: 'center', height: 60, padding: '0 44px', borderRadius: 14,
                background: '#e91e8c', color: '#fff', fontSize: 19, fontWeight: 700, textDecoration: 'none',
                boxShadow: '0 8px 40px rgba(233,30,140,0.5)',
              }}>
                Join as an Artist
              </Link>
              <Link href="/signup/fan" style={{
                display: 'inline-flex', alignItems: 'center', height: 60, padding: '0 44px', borderRadius: 14,
                border: '2px solid rgba(255,255,255,0.35)', color: '#fff', fontSize: 19, fontWeight: 600, textDecoration: 'none',
              }}>
                Join as a Fan
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      <Footer />

      {/* Keyframe animations */}
      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50%       { transform: translateX(-50%) translateY(8px); }
        }
      `}</style>
    </main>
  )
}
