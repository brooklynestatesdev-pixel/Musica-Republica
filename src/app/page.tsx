'use client'

import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { useEffect, useRef, useState } from 'react'

function useInView(threshold = 0.15) {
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
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(28px)',
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-pm-black overflow-x-hidden">
      <Navbar />

      {/* ── 1. HERO ─────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center px-4 pt-20 pb-24 text-center overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_10%,rgba(201,168,76,0.12),transparent_70%)] pointer-events-none" />
        {/* Grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 badge-gold mb-8 px-4 py-2 text-xs tracking-widest uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-pm-gold animate-pulse" />
            Early Access — Limited Spots
          </div>

          <h1
            className="font-display font-bold text-5xl sm:text-6xl md:text-8xl leading-[1.05] mb-6"
            style={{ letterSpacing: '-0.02em' }}
          >
            Artists earn{' '}
            <span className="relative inline-block">
              <span className="text-pm-gold">fractions</span>
              <svg className="absolute -bottom-1 left-0 w-full" height="6" viewBox="0 0 200 6" preserveAspectRatio="none">
                <path d="M0 5 Q100 0 200 5" stroke="#c9a84c" strokeWidth="2" fill="none" opacity="0.6" />
              </svg>
            </span>{' '}
            of a penny per stream.
          </h1>

          <p className="text-pm-light text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
            We&apos;re building a platform where artists keep up to{' '}
            <span className="text-white font-semibold">80% of their income</span>{' '}
            and <span className="text-white font-semibold">own part of the system</span>.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup/artist"
              className="group relative inline-flex items-center justify-center gap-2 bg-pm-gold hover:bg-pm-gold-light text-black font-semibold py-4 px-10 rounded-xl text-base transition-all duration-200 shadow-[0_0_30px_rgba(201,168,76,0.25)] hover:shadow-[0_0_50px_rgba(201,168,76,0.4)]"
            >
              Join Early
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="transition-transform group-hover:translate-x-0.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
            <Link href="/browse" className="inline-flex items-center justify-center gap-2 bg-transparent border border-pm-border hover:border-pm-gold/40 text-white font-medium py-4 px-10 rounded-xl text-base transition-all duration-200">
              Browse Music
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-pm-muted">
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-pm-muted to-transparent" />
        </div>
      </section>

      {/* ── 2. PROBLEM ──────────────────────────────────── */}
      <section className="py-28 px-4 border-t border-pm-border">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <div className="inline-flex items-center gap-2 text-xs text-pm-muted uppercase tracking-widest mb-8">
              <span className="w-8 h-px bg-pm-border" /> The Problem
            </div>
          </FadeIn>

          <FadeIn delay={100}>
            <h2 className="font-display font-bold text-4xl md:text-5xl mb-16 max-w-2xl" style={{ letterSpacing: '-0.02em' }}>
              The current system is<br /><span className="text-pm-gold">broken for artists.</span>
            </h2>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                ),
                stat: '$0.003',
                label: 'Per stream',
                title: 'Streaming pays almost nothing',
                desc: 'You need over 300,000 streams to earn minimum wage for a single month. The math simply does not work.',
              },
              {
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                  </svg>
                ),
                stat: '100M+',
                label: 'Songs on major platforms',
                title: 'Artists get lost in the noise',
                desc: 'Mega-platforms prioritize the already-famous. Independent artists compete with millions of tracks for algorithmic scraps.',
              },
              {
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                ),
                stat: '0%',
                label: 'Artist ownership of platforms',
                title: 'No ownership in the system',
                desc: 'Artists create all the value but own none of the platform. Labels, shareholders, and middlemen capture the wealth.',
              },
            ].map((item, i) => (
              <FadeIn key={item.title} delay={i * 120}>
                <div className="card p-7 h-full flex flex-col group hover:border-pm-border/80 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-5 flex-shrink-0">
                    {item.icon}
                  </div>
                  <div className="mb-4">
                    <span className="font-display font-bold text-3xl text-white">{item.stat}</span>
                    <span className="text-xs text-pm-muted ml-2">{item.label}</span>
                  </div>
                  <h3 className="font-semibold text-base mb-2">{item.title}</h3>
                  <p className="text-sm text-pm-muted leading-relaxed flex-1">{item.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. SOLUTION ─────────────────────────────────── */}
      <section className="py-28 px-4 bg-pm-dark border-y border-pm-border relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_80%_50%,rgba(201,168,76,0.05),transparent)] pointer-events-none" />
        <div className="max-w-5xl mx-auto relative z-10">
          <FadeIn>
            <div className="inline-flex items-center gap-2 text-xs text-pm-muted uppercase tracking-widest mb-8">
              <span className="w-8 h-px bg-pm-border" /> The Solution
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <FadeIn delay={80}>
                <h2 className="font-display font-bold text-4xl md:text-5xl leading-tight mb-6" style={{ letterSpacing: '-0.02em' }}>
                  Direct to fan.<br />
                  <span className="text-pm-gold">No middlemen.</span>
                </h2>
              </FadeIn>
              <FadeIn delay={160}>
                <p className="text-pm-light text-lg leading-relaxed mb-8">
                  Musica Republica is a direct-to-fan platform where artists upload, sell, and grow without middlemen — keeping the majority of what their work is worth.
                </p>
              </FadeIn>
              <FadeIn delay={240}>
                <Link href="/signup/artist" className="inline-flex items-center gap-2 bg-pm-gold hover:bg-pm-gold-light text-black font-semibold py-3.5 px-8 rounded-xl text-sm transition-all duration-200">
                  Start for free
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </Link>
              </FadeIn>
            </div>

            <FadeIn delay={200} className="grid grid-cols-2 gap-4">
              {[
                { before: 'Label cut: 80%', after: 'You keep: 80%', flip: true },
                { before: 'Fan pays $10', after: 'You get $8', flip: true },
                { before: 'You own: nothing', after: 'You own: the platform', flip: true },
                { before: '$0.003 / stream', after: 'Set your price', flip: true },
              ].map((item, i) => (
                <div key={i} className="card p-4 group cursor-default">
                  <p className="text-xs text-red-400/60 line-through mb-1.5">{item.before}</p>
                  <p className="text-sm font-semibold text-pm-gold">{item.after}</p>
                </div>
              ))}
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── 4. FEATURES ─────────────────────────────────── */}
      <section className="py-28 px-4">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <div className="inline-flex items-center gap-2 text-xs text-pm-muted uppercase tracking-widest mb-8">
              <span className="w-8 h-px bg-pm-border" /> Platform Features
            </div>
          </FadeIn>
          <FadeIn delay={80}>
            <h2 className="font-display font-bold text-4xl md:text-5xl mb-16" style={{ letterSpacing: '-0.02em' }}>
              Built for artists,<br /><span className="text-pm-gold">by design.</span>
            </h2>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-5">
            {[
              {
                badge: '80%',
                badgeLabel: 'Revenue share',
                title: '80% revenue to artists',
                desc: 'Keep the majority of every sale. No convoluted royalty calculations — just a simple, transparent split.',
                accent: true,
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
              },
              {
                badge: '100%',
                badgeLabel: 'Royalties',
                title: '100% royalty ownership',
                desc: 'Your music, your IP. We never claim ownership of your work. Every stream, every sync, every license — it all belongs to you.',
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
              },
              {
                badge: 'Grow',
                badgeLabel: 'Network',
                title: 'Referral growth system',
                desc: 'Every artist gets a unique referral link. Invite others and earn credit as your network grows. Community-powered distribution.',
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
              },
              {
                badge: 'Future',
                badgeLabel: 'Ownership',
                title: 'Future ownership participation',
                desc: 'Early artists will have the opportunity to own a stake in Musica Republica. As the platform grows, so does your equity.',
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
              },
            ].map((f, i) => (
              <FadeIn key={f.title} delay={i * 100}>
                <div className={`card p-7 h-full flex flex-col gap-5 transition-colors hover:border-pm-gold/25 ${f.accent ? 'border-pm-gold/30 bg-pm-gold/5' : ''}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${f.accent ? 'bg-pm-gold/20 text-pm-gold' : 'bg-white/5 text-pm-light'}`}>
                      {f.icon}
                    </div>
                    <div className="text-right">
                      <span className={`font-display font-bold text-2xl ${f.accent ? 'text-pm-gold' : 'text-white'}`}>{f.badge}</span>
                      <p className="text-xs text-pm-muted">{f.badgeLabel}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-base mb-2">{f.title}</h3>
                    <p className="text-sm text-pm-muted leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. VISION ───────────────────────────────────── */}
      <section className="py-28 px-4 border-y border-pm-border relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_50%,rgba(201,168,76,0.06),transparent)] pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <FadeIn>
            <div className="inline-flex items-center gap-2 text-xs text-pm-muted uppercase tracking-widest mb-10">
              <span className="w-8 h-px bg-pm-border" /> The Vision <span className="w-8 h-px bg-pm-border" />
            </div>
          </FadeIn>
          <FadeIn delay={100}>
            <blockquote className="font-display font-bold text-4xl md:text-6xl leading-tight mb-8" style={{ letterSpacing: '-0.02em' }}>
              "A global,{' '}
              <span className="text-pm-gold">artist-owned</span>{' '}
              music ecosystem."
            </blockquote>
          </FadeIn>
          <FadeIn delay={200}>
            <p className="text-pm-muted text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              We believe the next era of music belongs to the people who make it. Not the platforms, not the labels — the artists. Musica Republica is the infrastructure for that future.
            </p>
          </FadeIn>

          <FadeIn delay={300}>
            <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto">
              {[
                { value: '80%', label: 'To artists' },
                { value: '100%', label: 'Royalties' },
                { value: 'Yours', label: 'Ownership' },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <p className="font-display font-bold text-3xl md:text-4xl text-pm-gold mb-1">{s.value}</p>
                  <p className="text-xs text-pm-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── 6. CTA ──────────────────────────────────────── */}
      <section className="py-28 px-4 bg-pm-dark">
        <div className="max-w-3xl mx-auto text-center">
          <FadeIn>
            <h2 className="font-display font-bold text-4xl md:text-5xl mb-4" style={{ letterSpacing: '-0.02em' }}>
              Be part of what comes next.
            </h2>
          </FadeIn>
          <FadeIn delay={100}>
            <p className="text-pm-muted text-base md:text-lg mb-12 max-w-xl mx-auto leading-relaxed">
              Whether you make music, build products, or believe in a fairer creative economy — there&apos;s a place for you here.
            </p>
          </FadeIn>

          <FadeIn delay={200}>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/signup/artist"
                className="group inline-flex items-center justify-center gap-2 bg-pm-gold hover:bg-pm-gold-light text-black font-semibold py-4 px-9 rounded-xl text-sm transition-all duration-200 shadow-[0_0_30px_rgba(201,168,76,0.2)] hover:shadow-[0_0_50px_rgba(201,168,76,0.35)]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
                Join as Artist
              </Link>
              <Link
                href="mailto:invest@musicarepublica.com"
                className="inline-flex items-center justify-center gap-2 bg-transparent border border-pm-border hover:border-pm-gold/40 hover:text-white text-pm-light font-medium py-4 px-9 rounded-xl text-sm transition-all duration-200"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                Invest / Partner
              </Link>
              <Link
                href="mailto:build@musicarepublica.com"
                className="inline-flex items-center justify-center gap-2 bg-transparent border border-pm-border hover:border-pm-gold/40 hover:text-white text-pm-light font-medium py-4 px-9 rounded-xl text-sm transition-all duration-200"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>
                Build With Us
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-pm-border py-10 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-display font-bold text-sm">
            <span className="w-2 h-2 rounded-full bg-pm-gold" />
            Musica Republica
          </div>
          <div className="flex gap-6 text-sm text-pm-muted">
            <Link href="/browse" className="hover:text-white transition-colors">Browse</Link>
            <Link href="/signup/artist" className="hover:text-white transition-colors">Sell Music</Link>
            <Link href="/login" className="hover:text-white transition-colors">Log in</Link>
          </div>
          <p className="text-xs text-pm-muted">© {new Date().getFullYear()} Musica Republica</p>
        </div>
      </footer>
    </div>
  )
}
