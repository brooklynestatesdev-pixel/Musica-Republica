'use client'

export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Image from 'next/image'
import Footer from '@/components/Footer'
import { useEffect, useRef, useState } from 'react'

/* ── Scroll-reveal hook ─────────────────────────────────── */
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
      transform: inView ? 'translateY(0)' : 'translateY(28px)',
      transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
    }}>
      {children}
    </div>
  )
}

/* ── Cinematic Background ──────────────────────────────── */
const CROWD_PATH = "M0,90 L0,62 Q12,44 24,58 Q30,26 40,50 Q46,20 56,46 Q62,30 72,54 Q78,18 88,44 Q96,34 108,56 Q112,22 124,46 Q132,30 144,56 Q150,18 162,46 Q170,32 182,56 Q188,22 200,46 Q208,34 220,56 Q226,20 238,44 Q246,30 258,56 Q264,16 276,42 Q282,28 294,54 Q302,20 314,46 Q320,34 332,56 Q340,18 352,44 Q360,28 372,54 Q380,20 392,46 Q400,34 412,56 Q416,18 428,44 Q436,28 448,54 Q456,20 468,46 Q476,32 488,56 Q494,18 506,44 Q514,28 526,54 Q534,20 546,46 Q554,34 566,56 Q572,18 584,44 Q592,28 604,54 Q610,20 622,46 Q630,34 642,56 Q648,18 660,44 Q668,28 680,54 Q688,20 700,46 Q708,34 720,56 Q726,18 738,44 Q746,28 758,54 Q764,20 776,46 Q784,34 796,56 Q800,18 812,44 Q820,28 832,54 Q840,20 852,46 Q860,34 872,56 Q878,18 890,44 Q898,28 910,54 Q918,20 930,46 Q938,34 950,56 Q956,18 968,44 Q976,28 988,54 Q996,20 1008,46 Q1016,34 1028,56 Q1034,18 1046,44 Q1054,28 1066,54 Q1072,20 1084,46 Q1092,34 1104,56 Q1108,18 1120,44 Q1128,28 1140,54 Q1148,20 1160,46 Q1168,34 1180,56 Q1186,18 1198,44 Q1206,28 1218,54 Q1226,20 1238,46 Q1246,34 1258,56 Q1264,18 1276,44 Q1284,28 1296,54 Q1304,20 1316,46 Q1324,34 1336,56 Q1342,18 1354,44 Q1362,28 1374,54 Q1382,20 1394,46 Q1402,34 1414,56 Q1422,26 1440,52 L1440,90 Z"

const BEAM_DATA = [
  { left: '12%',  angle: -18, color: 'rgba(37,99,235,0.9)',   dur: 9,  delay: 0   },
  { left: '50%',  angle:   0, color: 'rgba(124,58,237,0.8)',  dur: 12, delay: 3   },
  { left: '86%',  angle:  16, color: 'rgba(234,88,12,0.75)',  dur: 8,  delay: 1.5 },
]

const NOTE_DATA = [
  { x: '5%',  y: '16%', char: '♪', color: '#9d5cf7', dur: 9,   delay: 0   },
  { x: '91%', y: '22%', char: '♩', color: '#60a5fa', dur: 11,  delay: 1.8 },
  { x: '10%', y: '58%', char: '♫', color: '#9d5cf7', dur: 8,   delay: 0.6 },
  { x: '88%', y: '54%', char: '♪', color: '#60a5fa', dur: 10,  delay: 2.5 },
  { x: '24%', y: '75%', char: '♩', color: '#fb923c', dur: 12,  delay: 3.2 },
  { x: '73%', y: '72%', char: '♫', color: '#9d5cf7', dur: 9.5, delay: 1.2 },
  { x: '42%', y: '86%', char: '♪', color: '#60a5fa', dur: 10,  delay: 4.1 },
]

const SMOKE_DATA = [
  { left: '18%', dur: 13, delay: 0,  size: 310 },
  { left: '52%', dur: 16, delay: 5,  size: 370 },
  { left: '80%', dur: 11, delay: 9,  size: 270 },
  { left: '35%', dur: 14, delay: 11, size: 230 },
]

function CinematicBg() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">

      {/* Base gradient atmosphere */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 90% 65% at 50% -5%, rgba(124,58,237,0.28) 0%, rgba(26,42,108,0.16) 42%, transparent 72%)' }} />
      <div className="absolute top-0 left-0 w-[700px] h-[500px]" style={{ background: 'radial-gradient(ellipse at 0% 0%, rgba(37,99,235,0.14) 0%, transparent 58%)', filter: 'blur(48px)' }} />
      <div className="absolute top-0 right-0 w-[700px] h-[500px]" style={{ background: 'radial-gradient(ellipse at 100% 0%, rgba(234,88,12,0.11) 0%, transparent 58%)', filter: 'blur(48px)' }} />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[900px] h-[320px]" style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(124,58,237,0.12) 0%, transparent 65%)' }} />

      {/* Stage light beams */}
      {BEAM_DATA.map((b, i) => (
        <div key={i} className="absolute top-0" style={{
          left: b.left, width: 100, height: '80%',
          transform: `translateX(-50%) rotate(${b.angle}deg)`,
          transformOrigin: 'top center',
          background: `linear-gradient(to bottom, ${b.color} 0%, transparent 90%)`,
          opacity: 0.075, filter: 'blur(22px)',
          animation: `mr-beam-sweep ${b.dur}s ease-in-out ${b.delay}s infinite`,
        }} />
      ))}

      {/* Guitarist silhouette — left */}
      <div className="absolute left-0 bottom-0 h-full" style={{ width: 185, opacity: 0.055 }}>
        <svg width="100%" height="100%" viewBox="0 0 90 230" fill="white" preserveAspectRatio="xMidYMax meet">
          <ellipse cx="45" cy="22" rx="11" ry="12"/>
          <rect x="41" y="34" width="8" height="8" rx="2"/>
          <path d="M30 43 Q45 41 60 43 L64 105 Q45 112 26 105 Z"/>
          <path d="M60 58 Q77 68 73 90 L68 88 Q71 70 57 62 Z"/>
          <path d="M30 58 Q13 53 10 33 L14 32 Q16 51 32 55 Z"/>
          <path d="M12 72 Q1 78 0 97 Q-1 116 13 122 Q24 128 34 115 Q43 122 54 115 Q69 122 68 97 Q66 78 54 73 Q43 68 34 73 Q22 67 12 72 Z"/>
          <path d="M49 70 L13 28 L17 24 L54 66 Z"/>
          <path d="M32 108 L27 195 L35 195 L41 120 Z"/>
          <path d="M58 108 L63 195 L55 195 L49 120 Z"/>
        </svg>
      </div>

      {/* DJ silhouette — right */}
      <div className="absolute right-0 bottom-0 h-full" style={{ width: 200, opacity: 0.05 }}>
        <svg width="100%" height="100%" viewBox="0 0 110 230" fill="white" preserveAspectRatio="xMidYMax meet">
          <ellipse cx="55" cy="22" rx="13" ry="14"/>
          <path d="M42 14 Q55 3 68 14" stroke="white" strokeWidth="6" fill="none"/>
          <rect x="36" y="13" width="10" height="16" rx="5"/>
          <rect x="64" y="13" width="10" height="16" rx="5"/>
          <path d="M38 38 Q55 36 72 38 L76 105 Q55 112 34 105 Z"/>
          <path d="M38 52 Q20 62 19 82 L25 81 Q26 64 40 57 Z"/>
          <path d="M72 52 Q90 62 91 82 L85 81 Q84 64 70 57 Z"/>
          <ellipse cx="55" cy="150" rx="50" ry="20"/>
          <circle cx="37" cy="145" r="25"/>
          <circle cx="37" cy="145" r="17" fill="#07091a"/>
          <circle cx="37" cy="145" r="5"/>
          <circle cx="37" cy="145" r="2.5" fill="#07091a"/>
          <rect x="67" y="130" width="32" height="20" rx="3"/>
          <path d="M44 107 L40 195 L49 195 L53 117 Z"/>
          <path d="M66 107 L70 195 L61 195 L57 117 Z"/>
        </svg>
      </div>

      {/* Concert crowd silhouette — bottom */}
      <div className="absolute inset-x-0 bottom-0" style={{ height: 90, opacity: 0.09 }}>
        <svg width="100%" height="100%" viewBox="0 0 1440 90" preserveAspectRatio="none" fill="white">
          <path d={CROWD_PATH}/>
        </svg>
      </div>

      {/* Vinyl record — right, slowly spinning */}
      <div className="absolute -right-28 top-1/2 -translate-y-1/2" style={{ opacity: 0.048, animation: 'mr-vinyl-spin 80s linear infinite' }}>
        <svg width="370" height="370" viewBox="0 0 370 370" fill="none">
          <circle cx="185" cy="185" r="183" stroke="white" strokeWidth="1.5"/>
          <circle cx="185" cy="185" r="166" stroke="white" strokeWidth="0.5"/>
          <circle cx="185" cy="185" r="148" stroke="white" strokeWidth="0.8"/>
          <circle cx="185" cy="185" r="126" stroke="white" strokeWidth="0.5"/>
          <circle cx="185" cy="185" r="102" stroke="white" strokeWidth="0.8"/>
          <circle cx="185" cy="185" r="78"  stroke="white" strokeWidth="0.5"/>
          <circle cx="185" cy="185" r="54"  stroke="white" strokeWidth="1"/>
          <circle cx="185" cy="185" r="32"  stroke="white" strokeWidth="0.5"/>
          <circle cx="185" cy="185" r="16"  fill="white"   fillOpacity="0.4"/>
          <circle cx="185" cy="185" r="7"   fill="white"/>
        </svg>
      </div>

      {/* Floating music notes */}
      {NOTE_DATA.map((n, i) => (
        <div key={i} className="absolute select-none"
          style={{ left: n.x, top: n.y, fontSize: 20, color: n.color, opacity: 0,
            filter: 'blur(0.3px)', animation: `mr-note-float ${n.dur}s ease-out ${n.delay}s infinite`,
            fontFamily: 'serif' }}>
          {n.char}
        </div>
      ))}

      {/* Smoke / fog layers */}
      <div className="absolute inset-x-0 bottom-0" style={{ height: '55%' }}>
        {SMOKE_DATA.map((s, i) => (
          <div key={i} className="absolute bottom-0 rounded-full" style={{
            left: s.left, width: s.size, height: s.size, marginLeft: -s.size / 2,
            background: `radial-gradient(circle, rgba(${i % 2 === 0 ? '124,58,237' : '37,99,235'},0.14) 0%, rgba(26,42,108,0.06) 40%, transparent 70%)`,
            filter: 'blur(36px)',
            animation: `mr-smoke-rise ${s.dur}s ease-in-out ${s.delay}s infinite`,
          }} />
        ))}
      </div>

      {/* Ambient neon hazes */}
      <div className="absolute bottom-1/3 left-1/4 w-[520px] h-[250px] rounded-full"
        style={{ background: 'radial-gradient(ellipse, rgba(124,58,237,0.1) 0%, transparent 70%)', filter: 'blur(64px)', animation: 'mr-haze-breathe 9s ease-in-out infinite' }}/>
      <div className="absolute bottom-1/3 right-1/4 w-[420px] h-[200px] rounded-full"
        style={{ background: 'radial-gradient(ellipse, rgba(37,99,235,0.08) 0%, transparent 70%)', filter: 'blur(64px)', animation: 'mr-haze-breathe 12s ease-in-out 5s infinite' }}/>

      {/* Grid */}
      <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px)', backgroundSize: '64px 64px' }} />
    </div>
  )
}

/* ── Data ──────────────────────────────────────────────── */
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
  { stat: '$0.003', label: 'Per stream',        title: 'Streaming pays almost nothing',     desc: 'You need over 300,000 streams to earn minimum wage for a single month.', color: '#e11d48' },
  { stat: '100M+',  label: 'Songs competing',   title: 'Artists get lost in the noise',     desc: 'Mega-platforms prioritize the already-famous. Independent artists fight algorithms for scraps.', color: '#ea580c' },
  { stat: '0%',     label: 'Artist platform ownership', title: 'No ownership in the system', desc: 'Artists create all the value. Labels, shareholders, and middlemen capture the wealth.', color: '#7c3aed' },
]

const FAN_BENEFITS = [
  { title: 'Exclusive Livestreams',   desc: 'Private streams only for supporters',    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="7" width="15" height="12" rx="2"/><path d="M17 11l5-3v10l-5-3"/></svg>,          color: '#7c3aed' },
  { title: 'Early Song Previews',     desc: '48-hour early access to new tracks',     icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>, color: '#2563eb' },
  { title: 'Gig Priority Alerts',     desc: 'First to know about upcoming shows',     icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/></svg>,   color: '#16a34a' },
  { title: 'Supporter Badge',         desc: 'Visible badge on your fan profile',      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>, color: '#ea580c' },
  { title: 'Behind the Scenes',       desc: 'Exclusive studio & creative content',    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,  color: '#9d5cf7' },
  { title: 'Merch Discounts',         desc: 'Up to 20% off official artist merch',    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>, color: '#f59e0b' },
  { title: 'Ticket Priority',         desc: 'Priority booking before general sale',   icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z"/></svg>, color: '#e11d48' },
  { title: 'Direct Messages',         desc: 'Send messages directly to the artist',   icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,                                                              color: '#2563eb' },
]

const TIERS = [
  {
    name: 'Supporter', price: 3, color: '#2563eb',
    glowBase: 'rgba(37,99,235,0.18)', glowHover: 'rgba(37,99,235,0.42)',
    bgTint: 'rgba(37,99,235,0.04)',
    popular: false,
    cta: 'Become a Supporter',
    desc: 'Start your fan journey',
    features: ['Name in credits', 'Supporter badge', 'Monthly fan newsletter', 'Exclusive supporter posts', 'Early track access'],
  },
  {
    name: 'Super Fan', price: 7, color: '#7c3aed',
    glowBase: 'rgba(124,58,237,0.35)', glowHover: 'rgba(124,58,237,0.65)',
    bgTint: 'rgba(124,58,237,0.08)',
    popular: true,
    cta: 'Join Super Fan',
    desc: 'The full fan experience',
    features: ['Everything in Supporter', '48h early track previews', 'Exclusive livestream access', 'Gig priority notifications', 'Behind-the-scenes content'],
  },
  {
    name: 'VIP Supporter', price: 15, color: '#ea580c',
    glowBase: 'rgba(234,88,12,0.18)', glowHover: 'rgba(234,88,12,0.42)',
    bgTint: 'rgba(234,88,12,0.04)',
    popular: false,
    cta: 'Join VIP Community',
    desc: 'Ultimate artist access',
    features: ['Everything in Super Fan', '20% merch discount', 'Direct artist messaging', 'VIP profile badge', 'Ticket priority access', 'Annual supporter credit'],
  },
]

const MERCH = [
  {
    title: 'T-Shirts', desc: 'Classic & graphic tees',
    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/></svg>,
  },
  {
    title: 'Hoodies', desc: 'Premium heavyweight',
    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25"><path d="M3 7c1.5-2 4-3 5-3l1 3c.5 1 1.5 1 2 0l1-3c1 0 3.5 1 5 3l2 5h-3v8H6v-8H3l2-5z"/></svg>,
  },
  {
    title: 'Posters', desc: 'High-quality art prints',
    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
  },
  {
    title: 'Hats', desc: 'Snapbacks & beanies',
    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25"><path d="M12 2C6.5 2 2 6 2 11h20C22 6 17.5 2 12 2z"/><path d="M2 11h20v2H2z"/><path d="M2 13h3v4H2z"/></svg>,
  },
  {
    title: 'Stickers', desc: 'Vinyl die-cut stickers',
    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  },
]

/* ── Tier Card component ────────────────────────────────── */
function TierCard({ tier, onSelect }: { tier: typeof TIERS[0]; onSelect: () => void }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className="relative flex flex-col h-full rounded-2xl transition-all duration-300 cursor-default"
      style={{
        background: hovered
          ? `linear-gradient(160deg, ${tier.bgTint} 0%, rgba(14,18,41,0.95) 60%)`
          : `linear-gradient(160deg, ${tier.bgTint} 0%, #0e1229 100%)`,
        border: `1px solid ${hovered || tier.popular ? tier.color : `${tier.color}30`}`,
        boxShadow: hovered
          ? `0 0 0 1px ${tier.color}40, 0 20px 60px ${tier.glowHover}, 0 8px 24px rgba(0,0,0,0.4)`
          : tier.popular
          ? `0 0 0 1px ${tier.color}60, 0 12px 48px ${tier.glowBase}`
          : `0 4px 20px rgba(0,0,0,0.2)`,
        transform: hovered ? 'translateY(-6px) scale(1.015)' : tier.popular ? 'translateY(-2px)' : 'translateY(0)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Popular badge */}
      {tier.popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
          <span className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white shadow-lg"
            style={{ background: 'linear-gradient(135deg,#5b21b6,#7c3aed,#6d28d9)', boxShadow: '0 4px 16px rgba(124,58,237,0.5)' }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            Most Popular
          </span>
        </div>
      )}

      <div className="p-7 flex flex-col gap-6 flex-1">
        {/* Header */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-[0.12em]" style={{ color: tier.color }}>
              {tier.name}
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: `${tier.color}14`, color: tier.color, border: `1px solid ${tier.color}25` }}>
              {tier.desc}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-bold text-5xl text-white" style={{ letterSpacing: '-0.02em' }}>
              ${tier.price}
            </span>
            <div className="flex flex-col">
              <span className="text-mr-muted text-sm leading-tight">/month</span>
              <span className="text-xs text-mr-muted leading-tight">per artist</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px" style={{ background: `linear-gradient(90deg, ${tier.color}30, transparent)` }} />

        {/* Features */}
        <ul className="flex flex-col gap-3 flex-1">
          {tier.features.map(feat => (
            <li key={feat} className="flex items-start gap-3 text-sm text-mr-light">
              <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: `${tier.color}18`, border: `1px solid ${tier.color}30` }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={tier.color} strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              {feat}
            </li>
          ))}
        </ul>

        {/* CTA */}
        <button
          type="button"
          onClick={onSelect}
          className="w-full py-3.5 rounded-xl text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2"
          style={{
            background: tier.popular
              ? `linear-gradient(135deg, #1a2a6c, ${tier.color})`
              : hovered
              ? `linear-gradient(135deg, rgba(26,42,108,0.6), ${tier.color}90)`
              : 'transparent',
            border: `1.5px solid ${hovered || tier.popular ? tier.color : `${tier.color}50`}`,
            color: tier.popular || hovered ? '#fff' : tier.color,
            boxShadow: tier.popular ? `0 4px 20px ${tier.glowBase}` : 'none',
          }}
        >
          {tier.cta}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>
      </div>
    </div>
  )
}

/* ── Membership Modal ───────────────────────────────────── */
function MembershipModal({
  tier, email, onEmailChange, done, onSubmit, onClose,
}: {
  tier: typeof TIERS[0]; email: string; onEmailChange: (v: string) => void;
  done: boolean; onSubmit: (e: React.FormEvent) => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(7,9,26,0.85)', backdropFilter: 'blur(8px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="relative w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(160deg,#0e1229 0%,#0c1035 100%)',
          border: `1px solid ${tier.color}50`,
          boxShadow: `0 0 0 1px ${tier.color}20, 0 32px 80px rgba(0,0,0,0.6), 0 8px 32px ${tier.glowBase}`,
        }}>
        {/* Top accent bar */}
        <div className="h-1 w-full" style={{ background: `linear-gradient(90deg,${tier.color},${tier.popular ? '#5b21b6' : tier.color}80)` }} />

        <div className="p-8">
          {/* Close button */}
          <button type="button" onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-lg text-mr-muted hover:text-white transition-colors"
            style={{ background: 'rgba(255,255,255,0.05)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>

          {done ? (
            /* Success state */
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
                style={{ background: `${tier.color}18`, border: `2px solid ${tier.color}40` }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={tier.color} strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <h3 className="font-display font-bold text-2xl mb-2">You&apos;re on the list!</h3>
              <p className="text-mr-muted text-sm leading-relaxed mb-6">
                We&apos;ll notify you the moment <strong style={{ color: tier.color }}>{tier.name}</strong> memberships go live. You&apos;ll be among the first to support artists directly.
              </p>
              <div className="flex gap-3">
                <Link href="/signup/fan" className="flex-1 py-3 rounded-xl text-sm font-semibold text-white text-center transition-all"
                  style={{ background: `linear-gradient(135deg,#1a2a6c,${tier.color})`, boxShadow: `0 4px 16px ${tier.glowBase}` }}>
                  Create Fan Account
                </Link>
                <button type="button" onClick={onClose}
                  className="flex-1 py-3 rounded-xl text-sm font-medium text-mr-muted transition-all hover:text-white"
                  style={{ border: '1px solid #1e2445' }}>
                  Close
                </button>
              </div>
            </div>
          ) : (
            /* Signup form state */
            <>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${tier.color}18`, border: `1px solid ${tier.color}30` }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={tier.color} strokeWidth="1.75"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: tier.color }}>{tier.name}</p>
                  <p className="text-xs text-mr-muted">${tier.price}/month · {tier.desc}</p>
                </div>
              </div>

              <h3 className="font-display font-bold text-2xl mb-2">{tier.cta}</h3>
              <p className="text-mr-muted text-sm leading-relaxed mb-7">
                Fan memberships are launching soon. Drop your email to get early access and be the first to support artists directly.
              </p>

              <form onSubmit={onSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="mr-label">Your email address</label>
                  <input
                    className="mr-input"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => onEmailChange(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary"
                  style={{ background: `linear-gradient(135deg,#1a2a6c,${tier.color})`, boxShadow: `0 4px 20px ${tier.glowBase}` }}>
                  Get Early Access
                </button>
              </form>

              <div className="mt-5 flex items-center justify-center gap-4">
                <span className="text-xs text-mr-muted">Already have a fan account?</span>
                <Link href="/login" className="text-xs font-medium hover:underline" style={{ color: tier.color }}>Sign in →</Link>
              </div>

              {/* Feature preview */}
              <div className="mt-6 pt-6 border-t border-mr-border">
                <p className="text-xs text-mr-muted mb-3 uppercase tracking-widest">What&apos;s included</p>
                <div className="grid grid-cols-2 gap-2">
                  {tier.features.slice(0, 4).map(f => (
                    <div key={f} className="flex items-center gap-1.5 text-xs text-mr-muted">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={tier.color} strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const [activeTier, setActiveTier] = useState<typeof TIERS[0] | null>(null)
  const [modalEmail, setModalEmail] = useState('')
  const [modalDone, setModalDone] = useState(false)

  function handleTierSubmit(e: React.FormEvent) {
    e.preventDefault()
    setModalDone(true)
  }

  function closeModal() {
    setActiveTier(null)
    setModalEmail('')
    setModalDone(false)
  }

  return (
    <div className="min-h-screen bg-mr-bg overflow-x-hidden">

      {/* ── HERO ───────────────────────────────────────────── */}
      <section className="relative min-h-[94vh] flex flex-col items-center justify-center px-4 pt-20 pb-28 text-center overflow-hidden">

        {/* ── Cinematic atmosphere ── */}
        <CinematicBg />

        {/* ── Waveform visualiser ── */}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-[2px] overflow-hidden pointer-events-none" style={{ height: 80, opacity: 0.1, paddingBottom: 0 }}>
          {Array.from({ length: 80 }).map((_, i) => {
            const h = Math.round(18 + Math.abs(Math.sin(i * 0.42 + 0.5) * 78))
            const dur = 0.65 + (i % 8) * 0.11
            const delay = (i * 0.048) % 1.6
            return (
              <div key={i} style={{
                width: 2.5, flexShrink: 0, height: `${h}%`,
                background: i % 3 === 0 ? 'linear-gradient(to top,#7c3aed,#9d5cf7)' : i % 3 === 1 ? 'linear-gradient(to top,#2563eb,#60a5fa)' : 'linear-gradient(to top,#5b21b6,#7c3aed)',
                borderRadius: '2px 2px 0 0', transformOrigin: 'bottom',
                animation: `mr-wave-bar ${dur}s ease-in-out ${delay}s infinite`,
              }} />
            )
          })}
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto">

          {/* ── Cinematic hero logo emblem ── */}
          <div className="flex justify-center mb-12" style={{ animation: 'mr-float 6s ease-in-out infinite' }}>
            <div className="relative flex items-center justify-center">

              {/* Outer spinning orbit ring with accent dots */}
              <svg className="absolute" width="316" height="316"
                style={{ animation: 'mr-vinyl-spin 24s linear infinite', opacity: 0.28 }}>
                <defs>
                  <linearGradient id="orbitGrad" x1="0" y1="0" x2="316" y2="316" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#7c3aed"/>
                    <stop offset="50%" stopColor="#2563eb"/>
                    <stop offset="100%" stopColor="#9d5cf7"/>
                  </linearGradient>
                </defs>
                <circle cx="158" cy="158" r="156" stroke="url(#orbitGrad)" strokeWidth="1" fill="none"/>
                <circle cx="158" cy="2"   r="3.5" fill="#9d5cf7"/>
                <circle cx="314" cy="158" r="2.5" fill="#60a5fa"/>
                <circle cx="158" cy="314" r="3.5" fill="#9d5cf7"/>
                <circle cx="2"   cy="158" r="2.5" fill="#60a5fa"/>
              </svg>

              {/* Counter-rotating inner orbit ring */}
              <svg className="absolute" width="268" height="268"
                style={{ animation: 'mr-vinyl-spin 38s linear infinite reverse', opacity: 0.18 }}>
                <circle cx="134" cy="134" r="132" stroke="#9d5cf7" strokeWidth="0.6"
                  fill="none" strokeDasharray="10 6"/>
              </svg>

              {/* Third subtle ring */}
              <svg className="absolute" width="222" height="222"
                style={{ animation: 'mr-vinyl-spin 55s linear infinite', opacity: 0.1 }}>
                <circle cx="111" cy="111" r="109" stroke="#60a5fa" strokeWidth="0.4" fill="none"/>
              </svg>

              {/* Glow layer 1 — outermost */}
              <div className="absolute rounded-3xl pointer-events-none" style={{
                inset: -48,
                background: 'linear-gradient(135deg,rgba(26,42,108,0.85),rgba(124,58,237,0.7))',
                filter: 'blur(56px)',
                animation: 'mr-glow-pulse 4.5s ease-in-out infinite',
              }}/>

              {/* Glow layer 2 — middle */}
              <div className="absolute rounded-3xl pointer-events-none" style={{
                inset: -22,
                background: 'linear-gradient(135deg,rgba(124,58,237,0.6),rgba(37,99,235,0.45))',
                filter: 'blur(26px)',
                animation: 'mr-glow-pulse 4.5s ease-in-out 1s infinite',
              }}/>

              {/* Glow layer 3 — tight */}
              <div className="absolute rounded-3xl pointer-events-none" style={{
                inset: -8,
                background: 'rgba(124,58,237,0.3)',
                filter: 'blur(12px)',
                animation: 'mr-glow-pulse 4.5s ease-in-out 2s infinite',
              }}/>

              {/* Light flare points — static, pulsing */}
              {[
                { top: -6,  left: '50%', tx: 'translateX(-50%)', color: '#9d5cf7', shadow: 'rgba(157,92,247,0.8)', d: 0 },
                { bottom: -6, left: '50%', tx: 'translateX(-50%)', color: '#60a5fa', shadow: 'rgba(96,165,250,0.8)', d: 0.8 },
                { left: -6, top: '50%', tx: 'translateY(-50%)', color: '#7c3aed', shadow: 'rgba(124,58,237,0.8)', d: 1.6 },
                { right: -6, top: '50%', tx: 'translateY(-50%)', color: '#2563eb', shadow: 'rgba(37,99,235,0.8)', d: 2.4 },
              ].map((f, i) => (
                <div key={i} className="absolute w-2 h-2 rounded-full pointer-events-none" style={{
                  top: f.top, bottom: (f as any).bottom, left: f.left, right: (f as any).right,
                  transform: f.tx,
                  background: f.color,
                  boxShadow: `0 0 14px 5px ${f.shadow}, 0 0 28px 8px ${f.shadow}55`,
                  animation: `mr-glow-pulse ${3.8 + i * 0.4}s ease-in-out ${f.d}s infinite`,
                }} />
              ))}

              {/* Logo image */}
              <Image
                src="/logo.jpg"
                alt="Musica Republica"
                width={232}
                height={232}
                priority
                className="relative rounded-3xl object-contain bg-white"
                style={{
                  padding: '14px',
                  boxShadow: '0 20px 110px rgba(124,58,237,0.7), 0 6px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(124,58,237,0.2)',
                }}
              />
            </div>
          </div>

          {/* Early access badge */}
          <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full text-xs tracking-widest uppercase font-medium"
            style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.25)', color: '#9d5cf7' }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#9d5cf7' }} />
            Early Access — Limited Spots
          </div>

          {/* H1 */}
          <h1 className="font-display font-bold text-5xl sm:text-6xl md:text-8xl leading-[1.04] mb-6" style={{ letterSpacing: '-0.02em' }}>
            Artists earn only{' '}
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

          {/* Key brand tags */}
          <div className="flex flex-wrap justify-center gap-2.5 mb-8">
            {[
              { text: 'Direct to fan',          color: '#60a5fa', bg: 'rgba(37,99,235,0.1)',   border: 'rgba(37,99,235,0.22)'  },
              { text: 'No middlemen',            color: '#4ade80', bg: 'rgba(22,163,74,0.1)',   border: 'rgba(22,163,74,0.22)'  },
              { text: 'Built for artists',       color: '#9d5cf7', bg: 'rgba(124,58,237,0.1)',  border: 'rgba(124,58,237,0.22)' },
              { text: 'Artist-owned movement',   color: '#fb923c', bg: 'rgba(234,88,12,0.1)',   border: 'rgba(234,88,12,0.22)'  },
            ].map(tag => (
              <span key={tag.text} className="px-4 py-1.5 rounded-full text-xs font-medium"
                style={{ background: tag.bg, border: `1px solid ${tag.border}`, color: tag.color }}>
                {tag.text}
              </span>
            ))}
          </div>

          <p className="text-mr-light text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
            We&apos;re building a platform where artists keep up to{' '}
            <span className="text-white font-semibold">80% of their income</span>{' '}
            and <span className="text-white font-semibold">own part of the system</span>.
            Patreon + Bandcamp + Artist Community — built for the creator economy.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup/artist"
              className="group inline-flex items-center justify-center gap-2 font-semibold py-4 px-10 rounded-xl text-base text-white transition-all duration-200"
              style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 0 40px rgba(124,58,237,0.4)' }}>
              Join Early
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="transition-transform group-hover:translate-x-0.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
            <Link href="/browse"
              className="inline-flex items-center justify-center gap-2 font-medium py-4 px-10 rounded-xl text-base text-mr-white transition-all duration-200"
              style={{ border: '1px solid #1e2445' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#1e2445')}>
              Browse Artists
            </Link>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5" style={{ color: '#6b7280' }}>
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="w-px h-8" style={{ background: 'linear-gradient(to bottom,#6b7280,transparent)' }} />
        </div>
      </section>

      {/* ── PROBLEM ─────────────────────────────────────────── */}
      <section className="py-28 px-4 border-t border-mr-border relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 50% 60% at 90% 50%, rgba(225,29,72,0.04) 0%, transparent 60%)' }} />
        <div className="max-w-5xl mx-auto relative z-10">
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
                <div className="card p-7 h-full flex flex-col gap-4" style={{ borderColor: `${p.color}22` }}>
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${p.color}18`, border: `1px solid ${p.color}30` }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={p.color} strokeWidth="1.5">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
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
        {/* Stage performers backstage: artist on stage, crowd beneath */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <img src="/cinematic/stage-performers.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.09, objectPosition: '60% center' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(14,18,41,0.90) 0%, rgba(14,18,41,0.55) 55%, rgba(14,18,41,0.85) 100%)' }} />
        </div>
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 60% 80% at 80% 50%, rgba(234,88,12,0.05) 0%, transparent 60%)' }} />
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
                <Link href="/signup/artist"
                  className="inline-flex items-center gap-2 font-semibold py-3.5 px-8 rounded-xl text-sm text-white transition-all duration-200"
                  style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 0 20px rgba(124,58,237,0.25)' }}>
                  Start for free
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </Link>
              </FadeIn>
            </div>
            <FadeIn delay={200} className="grid grid-cols-2 gap-4">
              {[
                { before: 'Label cut: 80%',  after: 'You keep: 80%',        color: '#7c3aed' },
                { before: 'Fan pays $10',     after: 'You get $8',           color: '#2563eb' },
                { before: 'You own: nothing', after: 'You own the platform', color: '#16a34a' },
                { before: '$0.003 / stream',  after: 'Set your own price',   color: '#ea580c' },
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
                <div className="card p-7 h-full flex flex-col gap-5 transition-all duration-300 hover:-translate-y-0.5"
                  style={{ borderColor: `${f.color}30` }}
                  onMouseEnter={e => (e.currentTarget.style.boxShadow = `0 8px 40px ${f.glow}`)}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}>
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

      {/* ── SUPPORT LOCAL ARTISTS ─────────────────────────────── */}
      <section className="py-28 px-4 border-t border-mr-border relative overflow-hidden">
        {/* Concert crowd with heart hands + MR logo: fan-artist emotion, community */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <img src="/cinematic/concert-crowd-heart.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.08, objectPosition: 'center 30%' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(7,9,26,0.82) 0%, rgba(7,9,26,0.45) 40%, rgba(7,9,26,0.88) 100%)' }} />
        </div>
        {/* Cinematic bg: warm blue stage light */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 55% 70% at 15% 50%, rgba(37,99,235,0.07) 0%, transparent 65%)' }} />
        {/* Vinyl ring watermark */}
        <div className="absolute -right-32 top-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none opacity-[0.025]"
          style={{ border: '2px solid rgba(255,255,255,0.6)', boxShadow: '0 0 0 30px rgba(255,255,255,0.015), 0 0 0 60px rgba(255,255,255,0.01), 0 0 0 90px rgba(255,255,255,0.008)' }} />

        <div className="max-w-5xl mx-auto relative z-10">
          <FadeIn>
            <div className="flex items-center gap-3 mb-8">
              <span className="w-8 h-px bg-mr-border" />
              <span className="text-xs text-mr-muted uppercase tracking-widest">For Local Artists</span>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <FadeIn delay={80}>
                <h2 className="font-display font-bold text-4xl md:text-5xl leading-tight mb-6" style={{ letterSpacing: '-0.02em' }}>
                  Not every artist<br />wants fame.{' '}
                  <span style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Some want community.
                  </span>
                </h2>
              </FadeIn>
              <FadeIn delay={160}>
                <p className="text-mr-light text-lg leading-relaxed mb-5">
                  Not every artist wants fame. Some simply want to create music, perform locally, and build a loyal fan community.
                </p>
              </FadeIn>
              <FadeIn delay={220}>
                <p className="text-mr-muted text-base leading-relaxed mb-8">
                  Your hometown audience is your most loyal audience. Musica Republica helps you find them, grow with them, and earn from them directly — no algorithm gatekeeping required.
                </p>
              </FadeIn>
              <FadeIn delay={300}>
                <div className="p-5 rounded-2xl" style={{ background: 'rgba(37,99,235,0.07)', border: '1px solid rgba(37,99,235,0.15)' }}>
                  <p className="text-sm text-mr-light italic leading-relaxed">
                    &ldquo;Built for bedroom producers and local legends alike — every artist deserves a sustainable creative life.&rdquo;
                  </p>
                </div>
              </FadeIn>
            </div>

            <FadeIn delay={180} className="grid grid-cols-2 gap-4">
              {[
                { color: '#2563eb', title: 'Local Gig Promotion',   desc: 'Promote your shows to fans in your city and beyond',
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg> },
                { color: '#7c3aed', title: 'Direct Track Sales',    desc: 'Sell music to fans who genuinely care about your sound',
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> },
                { color: '#16a34a', title: 'Fan Loyalty Programs',  desc: 'Build a community that grows with you over time',
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
                { color: '#ea580c', title: 'Global Discovery',      desc: 'Local roots, worldwide reach — your music travels',
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> },
              ].map((item, i) => (
                <div key={i} className="card p-5 flex flex-col gap-3 hover:-translate-y-0.5 transition-transform duration-200"
                  style={{ borderColor: `${item.color}22` }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${item.color}15`, border: `1px solid ${item.color}28`, color: item.color }}>
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">{item.title}</h4>
                    <p className="text-xs text-mr-muted leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── FAN MEMBERSHIP BENEFITS ────────────────────────────── */}
      <section className="py-28 px-4 relative overflow-hidden" style={{ background: '#0e1229', borderTop: '1px solid #1e2445', borderBottom: '1px solid #1e2445' }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 110%, rgba(124,58,237,0.1) 0%, transparent 55%)' }} />

        <div className="max-w-5xl mx-auto relative z-10">
          <FadeIn>
            <div className="flex items-center gap-3 mb-8">
              <span className="w-8 h-px bg-mr-border" />
              <span className="text-xs text-mr-muted uppercase tracking-widest">Fan Membership Benefits</span>
            </div>
          </FadeIn>
          <div className="md:flex md:items-end md:justify-between gap-8 mb-16">
            <FadeIn delay={80}>
              <h2 className="font-display font-bold text-4xl md:text-5xl mb-4 md:mb-0" style={{ letterSpacing: '-0.02em' }}>
                Be more than<br />a listener.
              </h2>
            </FadeIn>
            <FadeIn delay={140}>
              <p className="text-mr-muted text-base md:text-lg max-w-sm leading-relaxed">
                Fan memberships give you a direct connection to artists — and give artists sustainable income to keep creating.
              </p>
            </FadeIn>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {FAN_BENEFITS.map((b, i) => (
              <FadeIn key={b.title} delay={i * 60}>
                <div className="card p-5 flex flex-col gap-3 h-full hover:-translate-y-0.5 transition-transform duration-200"
                  style={{ borderColor: `${b.color}18` }}
                  onMouseEnter={e => (e.currentTarget.style.boxShadow = `0 8px 32px ${b.color}18`)}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${b.color}15`, border: `1px solid ${b.color}25`, color: b.color }}>
                    {b.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1 text-mr-white">{b.title}</h4>
                    <p className="text-xs text-mr-muted leading-relaxed">{b.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── MEMBERSHIP TIERS ──────────────────────────────────── */}
      <section className="py-28 px-4 relative overflow-hidden">
        {/* Subtle spotlight from above */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.09) 0%, transparent 70%)' }} />

        <div className="max-w-5xl mx-auto relative z-10">
          <FadeIn>
            <div className="flex items-center gap-3 mb-8">
              <span className="w-8 h-px bg-mr-border" />
              <span className="text-xs text-mr-muted uppercase tracking-widest">Support Artists</span>
            </div>
          </FadeIn>
          <FadeIn delay={80}>
            <h2 className="font-display font-bold text-4xl md:text-5xl mb-3" style={{ letterSpacing: '-0.02em' }}>
              Choose how you support.
            </h2>
          </FadeIn>
          <FadeIn delay={120}>
            <p className="text-mr-muted text-base md:text-lg mb-16 max-w-xl leading-relaxed">
              Every dollar goes directly to the artist. No platform cuts on fan support. Choose a tier that feels right.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-6 items-stretch">
            {TIERS.map((tier, i) => (
              <FadeIn key={tier.name} delay={i * 100}>
                <TierCard tier={tier} onSelect={() => setActiveTier(tier)} />
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={400}>
            <p className="text-center text-xs text-mr-muted mt-10">
              Monthly support goes directly to the artist.{' '}
              <Link href="/signup/fan" className="text-mr-purple-lt hover:underline">Create a free fan account</Link>{' '}
              to get started.
            </p>
          </FadeIn>
        </div>
      </section>

      {/* ── MERCHANDISE ──────────────────────────────────────── */}
      <section className="py-28 px-4 border-t border-mr-border relative overflow-hidden">
        {/* Vinyl rings */}
        <div className="absolute -left-24 bottom-0 w-[400px] h-[400px] rounded-full pointer-events-none opacity-[0.03]"
          style={{ border: '2px solid white', boxShadow: '0 0 0 25px rgba(255,255,255,0.01), 0 0 0 50px rgba(255,255,255,0.008)' }} />

        <div className="max-w-5xl mx-auto relative z-10">
          <div className="flex items-start justify-between gap-6 flex-wrap mb-16">
            <div>
              <FadeIn>
                <div className="flex items-center gap-3 mb-8">
                  <span className="w-8 h-px bg-mr-border" />
                  <span className="text-xs text-mr-muted uppercase tracking-widest">Artist Merchandise</span>
                </div>
              </FadeIn>
              <FadeIn delay={80}>
                <h2 className="font-display font-bold text-4xl md:text-5xl" style={{ letterSpacing: '-0.02em' }}>
                  Artist merch,{' '}
                  <span style={{ background: 'linear-gradient(135deg,#7c3aed,#2563eb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    coming soon.
                  </span>
                </h2>
              </FadeIn>
              <FadeIn delay={140}>
                <p className="text-mr-muted text-base mt-4 max-w-lg leading-relaxed">
                  Sell branded merchandise directly through your artist page. No inventory, no shipping logistics — powered by print-on-demand.
                </p>
              </FadeIn>
            </div>
            <FadeIn delay={100}>
              <span className="mt-2 px-4 py-2 rounded-full text-xs font-semibold border border-mr-border text-mr-muted flex-shrink-0">
                🔜 Coming Soon
              </span>
            </FadeIn>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {MERCH.map((item, i) => (
              <FadeIn key={item.title} delay={i * 80}>
                <div className="card p-6 flex flex-col items-center gap-3 text-center group hover:-translate-y-1 transition-transform duration-200 relative overflow-hidden">
                  {/* Coming soon overlay */}
                  <div className="absolute inset-0 flex items-end justify-center pb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    style={{ background: 'linear-gradient(to top, rgba(14,18,41,0.95) 30%, transparent)' }}>
                    <span className="text-xs text-mr-purple-lt font-medium">Coming soon</span>
                  </div>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-mr-muted"
                    style={{ background: 'rgba(30,36,69,0.5)', border: '1px solid rgba(30,36,69,0.8)' }}>
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-mr-white mb-0.5">{item.title}</h4>
                    <p className="text-xs text-mr-muted">{item.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={500}>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-6">
              <p className="text-xs text-mr-muted">Powered by</p>
              <div className="flex items-center gap-5">
                {['Printful', 'Printify'].map(name => (
                  <span key={name} className="px-4 py-2 rounded-lg text-xs font-semibold text-mr-muted"
                    style={{ background: 'rgba(30,36,69,0.5)', border: '1px solid rgba(30,36,69,0.8)' }}>
                    {name}
                  </span>
                ))}
              </div>
              <p className="text-xs text-mr-muted">No inventory. No upfront cost.</p>
            </div>
          </FadeIn>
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
          <FadeIn delay={60}>
            <div className="flex justify-center mb-8 opacity-[0.18]">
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
              <Link href="/signup/artist"
                className="group inline-flex items-center justify-center gap-2 font-semibold py-4 px-9 rounded-xl text-sm text-white transition-all duration-200"
                style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 0 28px rgba(124,58,237,0.3)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
                Join as Artist
              </Link>
              <a href="mailto:invest@musicarepublica.com"
                className="inline-flex items-center justify-center gap-2 font-medium py-4 px-9 rounded-xl text-sm text-mr-white transition-all duration-200"
                style={{ border: '1px solid rgba(234,88,12,0.3)', background: 'rgba(234,88,12,0.06)' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(234,88,12,0.6)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(234,88,12,0.3)')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="1.75"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                Invest / Partner
              </a>
              <a href="mailto:build@musicarepublica.com"
                className="inline-flex items-center justify-center gap-2 font-medium py-4 px-9 rounded-xl text-sm text-mr-white transition-all duration-200"
                style={{ border: '1px solid rgba(37,99,235,0.3)', background: 'rgba(37,99,235,0.06)' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(37,99,235,0.6)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(37,99,235,0.3)')}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="1.75"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                Build With Us
              </a>
            </div>
          </FadeIn>
        </div>
      </section>

      <Footer />

      {/* ── Membership Modal ─────────────────────────────────── */}
      {activeTier && (
        <MembershipModal
          tier={activeTier}
          email={modalEmail}
          onEmailChange={setModalEmail}
          done={modalDone}
          onSubmit={handleTierSubmit}
          onClose={closeModal}
        />
      )}
    </div>
  )
}
