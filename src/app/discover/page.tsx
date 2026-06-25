'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import Footer from '@/components/Footer'

type Section = {
  id: string
  label: string
  description: string
  color: string
  tracks: { title: string; artist: string; genre: string; youtubeId: string }[]
}

const SECTIONS: Section[] = [
  {
    id: 'trending',
    label: 'Trending Artists',
    description: 'Independent artists making waves right now.',
    color: '#e91e8c',
    tracks: [
      { title: 'Jungle', artist: 'Tash Sultana', genre: 'Alternative / Soul', youtubeId: 'tpHvk3Crlzk' },
      { title: 'Get You', artist: 'Daniel Caesar ft. Kali Uchis', genre: 'R&B', youtubeId: 'LhfswGMILvo' },
      { title: 'Loving Is Easy', artist: 'Rex Orange County', genre: 'Indie Pop', youtubeId: 'rPFNqBRPGHk' },
      { title: 'Evergreen', artist: 'Omar Apollo', genre: 'Soul / Indie', youtubeId: 'u9V5Dl3wUNQ' },
      { title: 'Window', artist: 'Still Woozy', genre: 'Indie Pop', youtubeId: 'IVFUwpzk2-Y' },
      { title: 'Cold War', artist: 'Cautious Clay', genre: 'Indie Soul', youtubeId: 'TLDAfzFW0LE' },
    ],
  },
  {
    id: 'ai-music',
    label: 'Featured AI Songs',
    description: 'Discover the frontier of AI-assisted and AI-generated music.',
    color: '#7c3aed',
    tracks: [
      { title: 'Eternal', artist: 'Holly Herndon', genre: 'Experimental / AI', youtubeId: 'k-ksN4sy3qM' },
      { title: 'Break Free', artist: 'Taryn Southern', genre: 'AI-Produced Pop', youtubeId: 'LejnTJg173E' },
      { title: "Daddy's Car", artist: 'Flow Machines (Sony)', genre: 'AI Composition', youtubeId: 'LSHZ_b05W7o' },
      { title: 'AI Classical Suite', artist: 'AIVA', genre: 'AI Classical', youtubeId: 'cU_gpf1Bxwk' },
    ],
  },
  {
    id: 'indie',
    label: 'Indie Discoveries',
    description: 'Under-the-radar independent artists worth knowing.',
    color: '#f59e0b',
    tracks: [
      { title: 'Birthplace', artist: 'Novo Amor', genre: 'Folk / Indie', youtubeId: '7Yp0zL2Y22w' },
      { title: 'Pretty Girl', artist: 'Clairo', genre: 'Bedroom Pop', youtubeId: 'pBkHEXkG2MQ' },
      { title: 'Show Me How', artist: 'Men I Trust', genre: 'Dream Pop', youtubeId: 'K0yDMUKCAkA' },
      { title: 'I Want You Around', artist: 'Snoh Aalegra', genre: 'Neo Soul', youtubeId: 'g4bSMKRVbBg' },
      { title: 'Get It Together', artist: 'Emotional Oranges', genre: 'R&B', youtubeId: 'uXJV5o49y-g' },
    ],
  },
  {
    id: 'new',
    label: 'New This Week',
    description: 'Fresh drops from the independent music world.',
    color: '#22c55e',
    tracks: [
      { title: 'Care', artist: 'beabadoobee', genre: 'Indie', youtubeId: 'bvDRUzT5_NU' },
      { title: 'Prom Dress', artist: 'mxmtoon', genre: 'Indie Pop', youtubeId: 'yQoMCHlSHHc' },
      { title: 'Everybody Wants to Love You', artist: 'Japanese Breakfast', genre: 'Indie', youtubeId: 'Mte6JDFnFYc' },
      { title: 'Bobby', artist: 'Alex G', genre: 'Indie Rock', youtubeId: 'TT07KoW1XPY' },
    ],
  },
  {
    id: 'rising',
    label: 'Rising Artists',
    description: 'Artists on the verge of breaking through.',
    color: '#60a5fa',
    tracks: [
      { title: 'Funeral', artist: 'Phoebe Bridgers', genre: 'Folk / Indie', youtubeId: 'J7k3d1LbJqE' },
      { title: 'Pristine', artist: 'Snail Mail', genre: 'Indie Rock', youtubeId: 'bGOWgfnVhAU' },
      { title: 'Your Dog', artist: 'Soccer Mommy', genre: 'Indie Pop', youtubeId: 'zPOYz77SHFY' },
      { title: 'Human (After All)', artist: 'Samsa', genre: 'Electronic', youtubeId: 'N_BixqQr-6U' },
    ],
  },
  {
    id: 'live',
    label: 'Live Venue Spotlight',
    description: 'Intimate live performances from independent artists around the world.',
    color: '#f97316',
    tracks: [
      { title: 'Tiny Desk Concert', artist: 'Jacob Collier', genre: 'Jazz / Pop', youtubeId: 'n7Ci4sJgn_Q' },
      { title: 'Tiny Desk Concert', artist: 'Daniel Caesar', genre: 'R&B', youtubeId: 'FhUn2NLKJJo' },
      { title: 'Tiny Desk Concert', artist: 'Lianne La Havas', genre: 'Soul', youtubeId: 'm_DTnAIHCQA' },
      { title: 'Live Session', artist: 'Tash Sultana', genre: 'Alternative', youtubeId: 'hPOGO0j4CdA' },
    ],
  },
]

function EmbedCard({ track, accentColor }: { track: Section['tracks'][0]; accentColor: string }) {
  const [active, setActive] = useState(false)

  return (
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 16,
      overflow: 'hidden',
      transition: 'border-color 0.2s',
    }}>
      {active ? (
        <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, background: '#000' }}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${track.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
            title={`${track.title} — ${track.artist}`}
          />
        </div>
      ) : (
        <button
          onClick={() => setActive(true)}
          style={{
            display: 'block', width: '100%',
            position: 'relative', paddingBottom: '56.25%',
            background: `linear-gradient(135deg, rgba(10,5,20,0.9) 0%, rgba(20,10,40,0.9) 100%)`,
            border: 'none', cursor: 'pointer',
          }}
          aria-label={`Play ${track.title} by ${track.artist}`}
        >
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: accentColor,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 24px ${accentColor}60`,
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                <polygon points="5,3 19,12 5,21" />
              </svg>
            </div>
            <div style={{ textAlign: 'center', padding: '0 16px' }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 4 }}>{track.title}</p>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{track.artist}</p>
            </div>
          </div>
        </button>
      )}

      <div style={{ padding: '14px 16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</p>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.artist}</p>
        <span style={{ background: `${accentColor}18`, color: accentColor, fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 100 }}>
          {track.genre}
        </span>
      </div>
    </div>
  )
}

export default function DiscoverPage() {
  const [activeSection, setActiveSection] = useState('trending')
  const current = SECTIONS.find(s => s.id === activeSection) ?? SECTIONS[0]

  return (
    <div className="min-h-screen" style={{ background: '#07091a', color: '#fff' }}>

      {/* ── Header ── */}
      <section style={{
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #0a0510 0%, #1a0533 60%, #0a0510 100%)',
        padding: '80px 24px 60px',
      }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 700, height: 400, background: 'radial-gradient(ellipse, rgba(233,30,140,0.10) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 800, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(233,30,140,0.12)', border: '1px solid rgba(233,30,140,0.35)', borderRadius: 100, padding: '6px 18px', marginBottom: 24 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#e91e8c' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#e91e8c', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Curated Discovery</span>
          </div>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 62px)', fontWeight: 900, letterSpacing: '-0.025em', marginBottom: 16 }}>
            Discover Independent Music
          </h1>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, maxWidth: 560, marginBottom: 8 }}>
            Curated selections across every corner of independent music — trending, emerging, AI-generated, and live.
          </p>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.35)', lineHeight: 1.5, maxWidth: 560, marginBottom: 0, fontStyle: 'italic' }}>
            The Artist&apos;s Digital Headquarters — where real music meets real fans.
          </p>
        </div>
      </section>

      {/* ── Tab Navigation ── */}
      <div style={{ position: 'sticky', top: 64, zIndex: 40, background: 'rgba(7,9,26,0.95)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', overflowX: 'auto' }}>
          <div style={{ display: 'flex', gap: 4, padding: '12px 0', minWidth: 'max-content' }}>
            {SECTIONS.map(s => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                style={{
                  height: 38, padding: '0 18px', borderRadius: 100, fontSize: 14, fontWeight: 600,
                  border: 'none', cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap',
                  background: activeSection === s.id ? s.color : 'transparent',
                  color: activeSection === s.id ? '#fff' : 'rgba(255,255,255,0.55)',
                  boxShadow: activeSection === s.id ? `0 2px 12px ${s.color}50` : 'none',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Section Content ── */}
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px 80px' }}>
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>{current.label}</h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.55)' }}>{current.description}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {current.tracks.map((track, i) => (
            <EmbedCard key={i} track={track} accentColor={current.color} />
          ))}
        </div>

        <div style={{ marginTop: 40, padding: '20px 24px', borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>About This Section</p>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', lineHeight: 1.7, marginBottom: 12 }}>
            These are <strong style={{ color: 'rgba(255,255,255,0.6)' }}>curated external showcases</strong> — not platform uploads.<br />
            Videos are sourced from YouTube and feature independent artists from around the world. This is an editorial showcase, <em>not</em> demo music.
          </p>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', margin: 0 }}>
            Are you an independent artist?{' '}
            <Link href="/artist-apply" style={{ color: 'rgba(124,58,237,0.7)', textDecoration: 'underline' }}>Apply to be featured on Musica Republica →</Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  )
}
