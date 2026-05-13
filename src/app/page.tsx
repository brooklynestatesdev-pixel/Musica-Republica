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

function FadeIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, inView } = useInView()
  return (
    <div ref={ref} className={className} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? 'translateY(0)' : 'translateY(32px)',
      transition: `opacity 0.75s ease ${delay}ms, transform 0.75s ease ${delay}ms`,
    }}>
      {children}
    </div>
  )
}

const MARQUEE_ITEMS = [
  '10,000+ Artists', 'Direct-to-Fan', 'Fair Royalties', 'Live Events',
  'Independent', 'United by Passion', 'Artist-Owned', 'Global Distribution',
  '90% Artist Payout', 'Real-Time Analytics', 'No Gatekeepers',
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
            background: 'linear-gradient(to bottom, rgba(10,5,20,0.15) 0%, rgba(10,5,20,0.35) 45%, rgba(10,5,20,0.82) 85%, rgba(10,5,20,0.96) 100%)',
          }} />
        </div>

        {/* Navbar spacer */}
        <div style={{ height: 64 }} />

        {/* Hero content */}
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 880, margin: '0 auto', padding: '0 24px', paddingTop: 80, paddingBottom: 120, textAlign: 'center' }}>

          <div style={{
            opacity: heroLoaded ? 1 : 0, transform: heroLoaded ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s',
          }}>
            {/* Eyebrow */}
            <p style={{
              fontSize: 13, letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 600,
              color: '#f59e0b', marginBottom: 28,
              textShadow: '0 2px 12px rgba(0,0,0,0.8)',
            }}>
              Independent Music United by Passion
            </p>

            {/* H1 */}
            <h1 style={{
              fontSize: 'clamp(44px, 8vw, 96px)', fontWeight: 800, lineHeight: 1.05,
              letterSpacing: '-0.025em', marginBottom: 28,
            }}>
              <span style={{ textShadow: '0 4px 32px rgba(0,0,0,0.95)', display: 'block' }}>Empower the Artist.</span>
              <span style={{
                background: 'linear-gradient(135deg, #fbbf24 0%, #e91e8c 55%, #a855f7 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 4px 20px rgba(0,0,0,0.95))',
                display: 'block',
              }}>
                Elevate the World.
              </span>
            </h1>

            {/* Sub */}
            <p style={{
              fontSize: 'clamp(17px, 2.2vw, 21px)', color: 'rgba(255,255,255,0.82)', maxWidth: 560, margin: '0 auto 44px',
              lineHeight: 1.65, textShadow: '0 2px 16px rgba(0,0,0,0.7)',
            }}>
              The platform where independent artists own their sound, build their fanbase, and get paid fairly.
            </p>

            {/* CTAs */}
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/signup/artist" style={{
                display: 'inline-flex', alignItems: 'center', height: 54,
                padding: '0 36px', borderRadius: 12,
                background: '#e91e8c', color: '#fff',
                fontSize: 17, fontWeight: 700, textDecoration: 'none',
                boxShadow: '0 8px 32px rgba(233,30,140,0.45)',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 40px rgba(233,30,140,0.6)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(233,30,140,0.45)' }}
              >
                Start as an Artist
              </Link>
              <Link href="/browse" style={{
                display: 'inline-flex', alignItems: 'center', height: 54,
                padding: '0 36px', borderRadius: 12,
                background: 'transparent', color: '#fff',
                border: '1.5px solid rgba(255,255,255,0.5)',
                fontSize: 17, fontWeight: 600, textDecoration: 'none',
                backdropFilter: 'blur(4px)',
                transition: 'border-color 0.2s, background 0.2s',
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.9)'; (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.5)'; (e.currentTarget as HTMLElement).style.background = 'transparent' }}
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
            <span key={i} style={{ color: '#f59e0b', fontSize: 13, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', padding: '0 36px' }}>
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
            <p style={{ fontSize: 12, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 16 }}>Distribution</p>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 20 }}>
              Your Music.<br />Direct to Every Ear.
            </h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.75)', lineHeight: 1.7, marginBottom: 32, maxWidth: 460 }}>
              No gatekeepers. No middlemen. Musica Republica distributes your tracks directly to fans and platforms worldwide while you keep what you&apos;ve earned.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 36px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {['Instant uploads', 'Global reach', 'Real-time analytics', 'Fair 90/10 splits'].map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 16, color: 'rgba(255,255,255,0.85)' }}>
                  <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(233,30,140,0.2)', border: '1.5px solid #e91e8c', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><polyline points="2,6 5,9 10,3" stroke="#e91e8c" strokeWidth="2"/></svg>
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 50, padding: '0 30px', borderRadius: 10,
              border: '1.5px solid #e91e8c', color: '#e91e8c', fontSize: 16, fontWeight: 600, textDecoration: 'none',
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
            <p style={{ fontSize: 12, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 16 }}>For Creators</p>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 20 }}>
              Professional Tools.<br />Artist Prices.
            </h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.75)', lineHeight: 1.7, marginBottom: 32 }}>
              Everything you need to record, release, and promote — built for independent musicians who refuse to compromise.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 36 }}>
              {['Mixing Tools', 'Mastering Suite', 'Collaboration Hub', 'Release Scheduler'].map(p => (
                <span key={p} style={{
                  padding: '8px 16px', borderRadius: 20, fontSize: 14, fontWeight: 600,
                  background: 'rgba(157,92,247,0.15)', border: '1px solid rgba(157,92,247,0.4)', color: '#c4a0fc',
                }}>
                  {p}
                </span>
              ))}
            </div>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 50, padding: '0 30px', borderRadius: 10,
              background: '#e91e8c', color: '#fff', fontSize: 16, fontWeight: 600, textDecoration: 'none',
              boxShadow: '0 6px 24px rgba(233,30,140,0.4)',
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
            <h2 style={{ fontSize: 'clamp(34px, 5vw, 62px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.02em', marginBottom: 20, textShadow: '0 4px 24px rgba(0,0,0,0.9)' }}>
              Your Art.<br />Your Rights. Always.
            </h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, marginBottom: 48, textShadow: '0 2px 12px rgba(0,0,0,0.8)' }}>
              Every track you upload stays yours. Musica Republica is built on the principle that artists own what they create — and get paid every time someone listens.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, marginBottom: 44 }}>
              {[
                { stat: '100%', label: 'Ownership' },
                { stat: '90%', label: 'Revenue to Artist' },
                { stat: '0', label: 'Hidden Fees' },
              ].map(({ stat, label }) => (
                <div key={label} style={{
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 16, padding: '24px 16px', backdropFilter: 'blur(8px)',
                }}>
                  <p style={{ fontSize: 36, fontWeight: 800, color: '#f59e0b', letterSpacing: '-0.02em', marginBottom: 4, lineHeight: 1 }}>{stat}</p>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', fontWeight: 500 }}>{label}</p>
                </div>
              ))}
            </div>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 52, padding: '0 32px', borderRadius: 10,
              background: 'rgba(233,30,140,0.9)', color: '#fff', fontSize: 17, fontWeight: 700, textDecoration: 'none',
              backdropFilter: 'blur(8px)', boxShadow: '0 6px 28px rgba(233,30,140,0.45)',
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
            <p style={{ fontSize: 12, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 16 }}>Your Catalog</p>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 20 }}>
              Music That<br />Lasts Forever.
            </h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.75)', lineHeight: 1.7, marginBottom: 36 }}>
              Build a catalog that grows with you. Every release is preserved, promoted, and monetized — so your legacy outlives the algorithm.
            </p>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 50, padding: '0 30px', borderRadius: 10,
              background: '#e91e8c', color: '#fff', fontSize: 16, fontWeight: 600, textDecoration: 'none',
              boxShadow: '0 6px 24px rgba(233,30,140,0.4)',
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
            <h2 style={{ fontSize: 'clamp(34px, 5vw, 60px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.02em', marginBottom: 20, textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
              A Movement,<br />Not Just a Platform.
            </h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.82)', lineHeight: 1.7, marginBottom: 40, textShadow: '0 2px 12px rgba(0,0,0,0.7)' }}>
              Join thousands of artists and fans building something real. Musica Republica is where passion turns into community.
            </p>
            {/* Social proof */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 40 }}>
              <div style={{ display: 'flex' }}>
                {['#e91e8c','#f59e0b','#9d5cf7','#60a5fa','#22c55e'].map((c, i) => (
                  <div key={i} style={{
                    width: 36, height: 36, borderRadius: '50%', background: c,
                    border: '2px solid rgba(10,5,20,0.8)', marginLeft: i === 0 ? 0 : -10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 700, color: '#fff',
                  }}>
                    {['A','M','J','S','K'][i]}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.85)', textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}>
                <strong style={{ color: '#fff' }}>12,000+</strong> artists already in the Republic
              </p>
            </div>
            <Link href="/signup/artist" style={{
              display: 'inline-flex', alignItems: 'center', height: 54, padding: '0 36px', borderRadius: 12,
              background: '#e91e8c', color: '#fff', fontSize: 17, fontWeight: 700, textDecoration: 'none',
              boxShadow: '0 8px 32px rgba(233,30,140,0.5)',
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
            <p style={{ fontSize: 12, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 16 }}>Live &amp; Events</p>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 20 }}>
              From Studio<br />to Stage.
            </h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.75)', lineHeight: 1.7, marginBottom: 32 }}>
              Musica Republica connects artists with promoters, venues, and fans for live experiences that convert listeners into lifelong supporters.
            </p>
            {/* Partner placeholder row */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 36, flexWrap: 'wrap' }}>
              {['Venues', 'Promoters', 'Booking Agents', 'Ticketing'].map(p => (
                <span key={p} style={{
                  padding: '7px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                  background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#f59e0b',
                }}>
                  {p}
                </span>
              ))}
            </div>
            <Link href="/promoters" style={{
              display: 'inline-flex', alignItems: 'center', height: 50, padding: '0 30px', borderRadius: 10,
              background: '#e91e8c', color: '#fff', fontSize: 16, fontWeight: 600, textDecoration: 'none',
              boxShadow: '0 6px 24px rgba(233,30,140,0.4)',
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
            <p style={{ textAlign: 'center', fontSize: 12, letterSpacing: '0.25em', textTransform: 'uppercase', fontWeight: 700, color: '#f59e0b', marginBottom: 12 }}>Artists Speak</p>
            <h2 style={{ textAlign: 'center', fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 56 }}>
              The Republic in Their Words
            </h2>
          </FadeIn>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 24 }}>
            {[
              { quote: "I released my EP through Musica Republica and kept 90% of every sale. No label, no manager, just me and my fans.", name: 'Jade Moreau', genre: 'R&B / Soul', color: '#e91e8c' },
              { quote: "The platform feels like it was built by artists, for artists. The tools actually make sense and the community is real.", name: 'Tomas Vidal', genre: 'Electronic / Pop', color: '#f59e0b' },
              { quote: "I went from zero to my first 500 fans in three months. The distribution and promotion tools are genuinely powerful.", name: 'Amara Diallo', genre: 'Afrobeats / Hip-Hop', color: '#9d5cf7' },
            ].map(({ quote, name, genre, color }, i) => (
              <FadeIn key={name} delay={i * 100}>
                <div style={{
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 20, padding: '32px 28px', backdropFilter: 'blur(8px)',
                  height: '100%',
                }}>
                  <div style={{ fontSize: 32, color, marginBottom: 16, lineHeight: 1 }}>&ldquo;</div>
                  <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.85)', lineHeight: 1.7, marginBottom: 24, fontStyle: 'italic' }}>
                    {quote}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                      {name[0]}
                    </div>
                    <div>
                      <p style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 2 }}>{name}</p>
                      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', fontWeight: 500 }}>{genre}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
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
            <h2 style={{ fontSize: 'clamp(34px, 5vw, 62px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.025em', marginBottom: 16 }}>
              Ready to Own<br />Your Sound?
            </h2>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, marginBottom: 44 }}>
              Independent Music. United by Passion.
            </p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
              <Link href="/signup/artist" style={{
                display: 'inline-flex', alignItems: 'center', height: 54, padding: '0 36px', borderRadius: 12,
                background: '#e91e8c', color: '#fff', fontSize: 17, fontWeight: 700, textDecoration: 'none',
                boxShadow: '0 8px 32px rgba(233,30,140,0.45)',
              }}>
                Join as an Artist
              </Link>
              <Link href="/signup/fan" style={{
                display: 'inline-flex', alignItems: 'center', height: 54, padding: '0 36px', borderRadius: 12,
                border: '1.5px solid rgba(255,255,255,0.3)', color: '#fff', fontSize: 17, fontWeight: 600, textDecoration: 'none',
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
