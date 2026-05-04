'use client'

export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import { useEffect, useRef, useState } from 'react'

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

const FEATURES = [
  {
    label: '80%', sub: 'Revenue share',
    title: '80% revenue to artists',
    desc: 'A simple, transparent split. Keep the majority of what your work is worth — no complex royalty calculations.',
    color: '#7c3aed', glow: 'rgba(124,58,237,0.15)',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
  },
  {
    label: '100%', sub: 'Royalties',
    title: '100% royalty ownership',
    desc: 'Your music, your IP — always. We never claim ownership of your work. Every stream, sync, and license belongs to you.',
    color: '#2563eb', glow: 'rgba(37,99,235,0.15)',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  },
  {
    label: 'Grow', sub: 'Network',
    title: 'Referral growth system',
    desc: 'Every artist gets a personal invite link. Build your network, grow the ecosystem, and earn credit as others join.',
    color: '#16a34a', glow: 'rgba(22,163,74,0.15)',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  },
  {
    label: 'Equity', sub: 'Ownership',
    title: 'Future ownership stake',
    desc: 'Early artists will have the opportunity to own equity in Musica Republica. As the platform grows, so does your stake.',
    color: '#ea580c', glow: 'rgba(234,88,12,0.15)',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
  },
]

const PROBLEMS = [
  {
    stat: '$0.003', label: 'Per stream',
    title: 'Streaming pays almost nothing',
    desc: 'You need over 300,000 streams to earn minimum wage for a single month.',
    color: '#e11d48',
  },
  {
    stat: '100M+', label: 'Songs competing',
    title: 'Artists get lost in the noise',
    desc: 'Mega-platforms prioritize the already-famous. Independent artists fight algorithms for scraps.',
    color: '#ea580c',
  },
  {
    stat: '0%', label: 'Artist platform ownership',
    title: 'No ownership in the system',
    desc: 'Artists create all the value. Labels, shareholders, and middlemen capture the wealth.',
    color: '#7c3aed',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-mr-bg overflow-x-hidden">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center px-4 pt-20 pb-24 text-center overflow-hidden">
        {/* Deep navy → purple gradient blob */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(124,58,237,0.18) 0%, rgba(26,42,108,0.1) 50%, transparent 80%)' }} />
        {/* Subtle orange glow bottom-right */}
        <div className="absolute bottom-0 right-0 w-96 h-96 pointer-events-none"
          style={{ background: 'radial-gradient(circle at 80% 80%, rgba(234,88,12,0.1) 0%, transparent 60%)' }} />
        {/* Grid */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px)', backgroundSize: '64px 64px' }} />

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Logo in hero */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl blur-2xl scale-110"
                style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.6),rgba(124,58,237,0.4))' }} />
              <Image
                src="/logo.jpg"
                alt="Musica Republica"
                width={96}
                height={96}
                className="relative rounded-2xl object-contain bg-white p-1.5 shadow-2xl"
              />
            </div>
          </div>

          <div
            className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full text-xs tracking-widest uppercase font-medium"
            style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', color: '#9d5cf7' }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#9d5cf7' }} />
            Early Access — Limited Spots
          </div>

          <h1 className="font-display font-bold text-5xl sm:text-6xl md:text-8xl leading-[1.05] mb-6" style={{ letterSpacing: '-0.02em' }}>
            Artists earn{' '}
            <span className="relative inline-block">
              <span style={{ background: 'linear-gradient(135deg,#9d5cf7,#60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                fractions
              </span>
              <svg className="absolute -bottom-1 left-0 w-full" height="5" viewBox="0 0 200 5" preserveAspectRatio="none">
                <path d="M0 4 Q100 0 200 4" stroke="#7c3aed" strokeWidth="2" fill="none" opacity="0.6" />
              </svg>
            </span>{' '}
            of a penny per stream.
          </h1>

          <p className="text-mr-light text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
            We&apos;re building a platform where artists keep up to{' '}
            <span className="text-mr-white font-semibold">80% of their income</span>{' '}
            and <span className="text-mr-white font-semibold">own part of the system</span>.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup/artist"
              className="group inline-flex items-center justify-center gap-2 font-semibold py-4 px-10 rounded-xl text-base text-white transition-all duration-200"
              style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 0 32px rgba(124,58,237,0.35)' }}
            >
              Join Early
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="transition-transform group-hover:translate-x-0.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              href="/browse"
              className="inline-flex items-center justify-center gap-2 font-medium py-4 px-10 rounded-xl text-base text-mr-white transition-all duration-200"
              style={{ border: '1px solid #1e2445' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#1e2445')}
            >
              Browse Artists
            </Link>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5" style={{ color: '#6b7280' }}>
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="w-px h-8" style={{ background: 'linear-gradient(to bottom, #6b7280, transparent)' }} />
        </div>
      </section>

      {/* ── PROBLEM ──────────────────────────────────────────── */}
      <section className="py-28 px-4 border-t border-mr-border">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <div className="flex items-center gap-3 mb-8">
              <span className="w-8 h-px bg-mr-border" />
              <span className="text-xs text-mr-muted uppercase tracking-widest">The Problem</span>
            </div>
          </FadeIn>
          <FadeIn delay={80}>
            <h2 className="font-display font-bold text-4xl md:text-5xl mb-16 max-w-2xl" style={{ letterSpacing: '-0.02em' }}>
              The current system is{' '}
              <span style={{ background: 'linear-gradient(135deg,#e11d48,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                broken for artists.
              </span>
            </h2>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-5">
            {PROBLEMS.map((p, i) => (
              <FadeIn key={p.title} delay={i * 120}>
                <div className="card p-7 h-full flex flex-col gap-4 hover:border-mr-border/80 transition-colors" style={{ borderColor: `${p.color}22` }}>
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${p.color}18`, border: `1px solid ${p.color}30` }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={p.color} strokeWidth="1.5">
                      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <div>
                    <span className="font-display font-bold text-3xl text-mr-white">{p.stat}</span>
                    <span className="text-xs text-mr-muted ml-2">{p.label}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-base mb-1.5">{p.title}</h3>
                    <p className="text-sm text-mr-muted leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── SOLUTION ─────────────────────────────────────────── */}
      <section className="py-28 px-4 relative overflow-hidden" style={{ background: '#0e1229', borderTop: '1px solid #1e2445', borderBottom: '1px solid #1e2445' }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 60% 80% at 80% 50%, rgba(234,88,12,0.06) 0%, transparent 60%)' }} />
        <div className="max-w-5xl mx-auto relative z-10">
          <FadeIn>
            <div className="flex items-center gap-3 mb-8">
              <span className="w-8 h-px bg-mr-border" />
              <span className="text-xs text-mr-muted uppercase tracking-widest">The Solution</span>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <FadeIn delay={80}>
                <h2 className="font-display font-bold text-4xl md:text-5xl leading-tight mb-6" style={{ letterSpacing: '-0.02em' }}>
                  Direct to fan.<br />
                  <span style={{ background: 'linear-gradient(135deg,#2563eb,#16a34a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    No middlemen.
                  </span>
                </h2>
              </FadeIn>
              <FadeIn delay={160}>
                <p className="text-mr-light text-lg leading-relaxed mb-8">
                  Musica Republica is a direct-to-fan platform where artists upload, sell, and grow — keeping the majority of what their work is actually worth.
                </p>
              </FadeIn>
              <FadeIn delay={240}>
                <Link
                  href="/signup/artist"
                  className="inline-flex items-center gap-2 font-semibold py-3.5 px-8 rounded-xl text-sm text-white transition-all duration-200"
                  style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 0 20px rgba(124,58,237,0.25)' }}
                >
                  Start for free
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </Link>
              </FadeIn>
            </div>

            <FadeIn delay={200} className="grid grid-cols-2 gap-4">
              {[
                { before: 'Label cut: 80%',   after: 'You keep: 80%',        color: '#7c3aed' },
                { before: 'Fan pays $10',      after: 'You get $8',           color: '#2563eb' },
                { before: 'You own: nothing',  after: 'You own the platform', color: '#16a34a' },
                { before: '$0.003 / stream',   after: 'Set your own price',   color: '#ea580c' },
              ].map((item, i) => (
                <div key={i} className="card p-4 group cursor-default" style={{ borderColor: `${item.color}22` }}>
                  <p className="text-xs line-through mb-1.5" style={{ color: '#e11d4860' }}>{item.before}</p>
                  <p className="text-sm font-semibold" style={{ color: item.color }}>{item.after}</p>
                </div>
              ))}
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────────── */}
      <section className="py-28 px-4" id="features">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <div className="flex items-center gap-3 mb-8">
              <span className="w-8 h-px bg-mr-border" />
              <span className="text-xs text-mr-muted uppercase tracking-widest">Platform Features</span>
            </div>
          </FadeIn>
          <FadeIn delay={80}>
            <h2 className="font-display font-bold text-4xl md:text-5xl mb-16" style={{ letterSpacing: '-0.02em' }}>
              Built for artists,{' '}
              <span style={{ background: 'linear-gradient(135deg,#7c3aed,#ea580c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                by design.
              </span>
            </h2>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-5">
            {FEATURES.map((f, i) => (
              <FadeIn key={f.title} delay={i * 100}>
                <div
                  className="card p-7 h-full flex flex-col gap-5 transition-all duration-300 hover:-translate-y-0.5"
                  style={{ borderColor: `${f.color}30`, boxShadow: `0 0 0 0 ${f.glow}` }}
                  onMouseEnter={e => (e.currentTarget.style.boxShadow = `0 8px 40px ${f.glow}`)}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = `0 0 0 0 ${f.glow}`)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${f.color}18`, border: `1px solid ${f.color}30`, color: f.color }}>
                      {f.icon}
                    </div>
                    <div className="text-right">
                      <span className="font-display font-bold text-2xl" style={{ color: f.color }}>{f.label}</span>
                      <p className="text-xs text-mr-muted">{f.sub}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-base mb-2">{f.title}</h3>
                    <p className="text-sm text-mr-muted leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── VISION ───────────────────────────────────────────── */}
      <section className="py-28 px-4 border-y border-mr-border relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(124,58,237,0.07) 0%, transparent 70%)' }} />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <FadeIn>
            <div className="flex items-center justify-center gap-3 mb-10">
              <span className="w-8 h-px bg-mr-border" />
              <span className="text-xs text-mr-muted uppercase tracking-widest">The Vision</span>
              <span className="w-8 h-px bg-mr-border" />
            </div>
          </FadeIn>

          {/* Logo watermark */}
          <FadeIn delay={60}>
            <div className="flex justify-center mb-8 opacity-20">
              <Image src="/logo.jpg" alt="" width={64} height={64} className="rounded-xl object-contain bg-white p-1" />
            </div>
          </FadeIn>

          <FadeIn delay={120}>
            <blockquote className="font-display font-bold text-4xl md:text-6xl leading-tight mb-8" style={{ letterSpacing: '-0.02em' }}>
              &ldquo;A global,{' '}
              <span style={{ background: 'linear-gradient(135deg,#9d5cf7,#60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                artist-owned
              </span>{' '}
              music ecosystem.&rdquo;
            </blockquote>
          </FadeIn>
          <FadeIn delay={200}>
            <p className="text-mr-muted text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              We believe the next era of music belongs to the people who make it. Not platforms, not labels — the artists. Musica Republica is the infrastructure for that future.
            </p>
          </FadeIn>

          <FadeIn delay={300}>
            <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto">
              {[
                { value: '80%',   label: 'To artists', color: '#7c3aed' },
                { value: '100%',  label: 'Royalties',  color: '#2563eb' },
                { value: 'Yours', label: 'Ownership',  color: '#ea580c' },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <p className="font-display font-bold text-3xl md:text-4xl mb-1" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-xs text-mr-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="py-28 px-4" style={{ background: '#0e1229' }}>
        <div className="max-w-3xl mx-auto text-center">
          <FadeIn>
            <h2 className="font-display font-bold text-4xl md:text-5xl mb-4" style={{ letterSpacing: '-0.02em' }}>
              Be part of what comes next.
            </h2>
          </FadeIn>
          <FadeIn delay={100}>
            <p className="text-mr-muted text-base md:text-lg mb-12 max-w-xl mx-auto leading-relaxed">
              Whether you make music, build products, or believe in a fairer creative economy — there&apos;s a place for you here.
            </p>
          </FadeIn>

          <FadeIn delay={200}>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/signup/artist"
                className="group inline-flex items-center justify-center gap-2 font-semibold py-4 px-9 rounded-xl text-sm text-white transition-all duration-200"
                style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 0 28px rgba(124,58,237,0.3)' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                </svg>
                Join as Artist
              </Link>
              <a
                href="mailto:invest@musicarepublica.com"
                className="inline-flex items-center justify-center gap-2 font-medium py-4 px-9 rounded-xl text-sm text-mr-white transition-all duration-200"
                style={{ border: '1px solid rgba(234,88,12,0.3)', background: 'rgba(234,88,12,0.06)' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(234,88,12,0.6)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(234,88,12,0.3)')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="1.75"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
                Invest / Partner
              </a>
              <a
                href="mailto:build@musicarepublica.com"
                className="inline-flex items-center justify-center gap-2 font-medium py-4 px-9 rounded-xl text-sm text-mr-white transition-all duration-200"
                style={{ border: '1px solid rgba(37,99,235,0.3)', background: 'rgba(37,99,235,0.06)' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(37,99,235,0.6)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(37,99,235,0.3)')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="1.75"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>
                Build With Us
              </a>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-mr-border py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5 mb-3">
                <Image src="/logo.jpg" alt="Musica Republica" width={32} height={32} className="rounded-lg object-contain bg-white p-0.5" />
                <span className="font-display font-bold text-sm text-mr-white">Musica Republica</span>
              </div>
              <p className="text-xs text-mr-muted leading-relaxed">The independent artist platform. Upload, sell, and own your music.</p>
            </div>
            {/* Discover */}
            <div>
              <p className="text-xs font-semibold text-mr-white uppercase tracking-wider mb-3">Discover</p>
              <div className="flex flex-col gap-2">
                <Link href="/browse"    className="text-xs text-mr-muted hover:text-mr-white transition-colors">Browse Music</Link>
                <Link href="/charts"    className="text-xs text-mr-muted hover:text-mr-white transition-colors">Charts</Link>
                <Link href="/promoters" className="text-xs text-mr-muted hover:text-mr-white transition-colors">For Promoters</Link>
              </div>
            </div>
            {/* Artists */}
            <div>
              <p className="text-xs font-semibold text-mr-white uppercase tracking-wider mb-3">Artists</p>
              <div className="flex flex-col gap-2">
                <Link href="/signup/artist"            className="text-xs text-mr-muted hover:text-mr-white transition-colors">Start Selling</Link>
                <Link href="/artist/dashboard/upload"  className="text-xs text-mr-muted hover:text-mr-white transition-colors">Upload Track</Link>
                <Link href="/artist/dashboard/referrals" className="text-xs text-mr-muted hover:text-mr-white transition-colors">Referrals</Link>
              </div>
            </div>
            {/* Legal */}
            <div>
              <p className="text-xs font-semibold text-mr-white uppercase tracking-wider mb-3">Company</p>
              <div className="flex flex-col gap-2">
                <Link href="/legal"         className="text-xs text-mr-muted hover:text-mr-white transition-colors">Terms of Service</Link>
                <Link href="/legal#privacy" className="text-xs text-mr-muted hover:text-mr-white transition-colors">Privacy Policy</Link>
                <Link href="/promoters#contact" className="text-xs text-mr-muted hover:text-mr-white transition-colors">Contact</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-mr-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-mr-muted">© {new Date().getFullYear()} Musica Republica. All rights reserved.</p>
            <p className="text-xs text-mr-muted">Artists keep 80% · 100% royalty ownership</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
