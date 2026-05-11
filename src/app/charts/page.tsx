'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import PlayButton from '@/components/PlayButton'
import CoverImage from '@/components/CoverImage'
import AvatarImage from '@/components/AvatarImage'

export default function ChartsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'top' | 'new' | 'artists'>('top')

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-mr-bg pb-24">

      {/* ── Cinematic header banner ── */}
      <section className="relative overflow-hidden pt-16 pb-14 px-4">
        {/* Concert crowd: fan energy, top performers */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <img
            src="/cinematic/concert-crowd-raised.jpg"
            alt=""
            aria-hidden
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.10, objectPosition: 'center 30%' }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(7,9,26,0.68) 0%, rgba(7,9,26,0.32) 40%, rgba(7,9,26,0.92) 100%)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 70%, rgba(124,58,237,0.07) 0%, transparent 65%)' }} />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-4" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', color: '#9d5cf7' }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4"/></svg>
            Updated Live
          </div>
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-3" style={{ letterSpacing: '-0.03em' }}>
            <span style={{ background: 'linear-gradient(135deg,#f0f4ff,#9d5cf7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Charts
            </span>
          </h1>
          <p className="text-mr-muted text-sm max-w-lg mx-auto">Top-selling tracks, trending artists, and the latest releases from the Musica Republica community.</p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl mb-8 w-fit" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
          {([['top', 'Top Selling'], ['new', 'New Releases'], ['artists', 'Top Artists']] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={tab === key ? { background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', color: 'white' } : { color: '#6b7280' }}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card p-4 flex gap-4 animate-pulse">
                <div className="w-10 h-10 bg-mr-border rounded-lg flex-shrink-0" />
                <div className="w-12 h-12 bg-mr-border rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-mr-border rounded w-1/2" />
                  <div className="h-3 bg-mr-border rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : !data || (tab === 'top' && data.topTracks.length === 0) ? (
          <div className="card p-16 text-center">
            <div className="text-5xl mb-4">🎵</div>
            <p className="text-mr-muted">No tracks in the charts yet. Be the first to upload!</p>
            <Link href="/signup/artist" className="btn-primary w-auto px-8 mt-6 inline-block">Start Selling</Link>
          </div>
        ) : (
          <>
            {tab === 'top' && (
              <div className="space-y-2">
                {data.topTracks.map((track: any, i: number) => (
                  <ChartRow key={track.id} track={track} rank={i + 1} showSales />
                ))}
              </div>
            )}
            {tab === 'new' && (
              <div className="space-y-2">
                {data.topNew.map((track: any, i: number) => (
                  <ChartRow key={track.id} track={track} rank={i + 1} showNew />
                ))}
              </div>
            )}
            {tab === 'artists' && (
              <div className="space-y-3">
                {data.topArtists.map((artist: any, i: number) => (
                  <Link key={artist.id} href={`/artist/${artist.slug}`} className="card p-4 sm:p-5 flex items-center gap-4 hover:border-mr-purple/30 transition-all block">
                    <span className="font-display font-bold text-2xl w-10 text-center flex-shrink-0" style={{ color: i < 3 ? '#7c3aed' : '#6b7280' }}>
                      {i + 1}
                    </span>
                    <div className="w-12 h-12 rounded-full flex-shrink-0 overflow-hidden" style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)' }}>
                      <AvatarImage src={artist.avatarUrl} alt={artist.artistName} initials={artist.artistName} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[0.9375rem] text-mr-white truncate leading-snug">{artist.artistName}</p>
                      <p className="text-sm text-mr-muted leading-snug">{artist.genre || 'Independent'} · {artist.trackCount} track{artist.trackCount !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-[0.9375rem] font-semibold leading-snug" style={{ color: '#ea580c' }}>{formatCurrency(artist.totalEarnings)}</p>
                      <p className="text-sm text-mr-muted leading-snug">{artist.totalSales} sales</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}

        {/* CTA */}
        <div className="relative mt-16 rounded-2xl p-8 text-center overflow-hidden" style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.3),rgba(124,58,237,0.2))', border: '1px solid rgba(124,58,237,0.2)' }}>
          {/* Stage lights behind CTA */}
          <div className="absolute inset-0 pointer-events-none select-none rounded-2xl overflow-hidden" aria-hidden>
            <img src="/cinematic/stage-lights-bokeh.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.07, objectPosition: 'center' }} />
            <div className="absolute inset-0 rounded-2xl" style={{ background: 'rgba(7,9,26,0.55)' }} />
          </div>
          <div className="relative z-10">
            <h2 className="font-display font-bold text-xl mb-2">Want to be on the charts?</h2>
            <p className="text-mr-muted text-sm mb-6">Join Musica Republica as an independent artist and start selling your music today.</p>
            <Link href="/signup/artist" className="btn-primary w-auto px-8 inline-flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Join as Artist
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

function ChartRow({ track, rank, showSales, showNew }: { track: any; rank: number; showSales?: boolean; showNew?: boolean }) {
  const playerTrack = {
    id: track.id,
    title: track.title,
    artistName: track.artist.artistName,
    artistSlug: track.artist.slug,
    coverUrl: track.coverUrl || '',
    fileUrl: track.fileUrl,
    priceCents: track.priceCents,
  }

  return (
    <div className="card p-4 flex items-center gap-4 hover:border-mr-purple/20 transition-all">
      <span className="font-display font-bold text-xl w-9 text-center flex-shrink-0 tabular-nums" style={{ color: rank <= 3 ? '#7c3aed' : '#6b7280' }}>
        {rank}
      </span>
      <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0" style={{ background: '#1e2445' }}>
        <CoverImage src={track.coverUrl} alt={track.title} rounded="rounded-xl" />
      </div>
      <div className="flex-1 min-w-0">
        <Link href={`/track/${track.id}`} className="font-semibold text-[0.9375rem] text-mr-white hover:text-mr-purple-lt transition-colors truncate block leading-snug">{track.title}</Link>
        <Link href={`/artist/${track.artist.slug}`} className="text-sm text-mr-muted hover:text-mr-white transition-colors truncate block leading-snug">{track.artist.artistName}</Link>
      </div>
      <div className="hidden sm:flex items-center gap-4 text-right flex-shrink-0">
        {showSales && <div><p className="text-sm text-mr-muted leading-snug">Sales</p><p className="text-[0.9375rem] font-semibold text-mr-white">{track.salesCount}</p></div>}
        {showNew && <div><p className="text-sm text-mr-muted leading-snug">Plays</p><p className="text-[0.9375rem] font-semibold text-mr-white">{track.playCount}</p></div>}
        <div><p className="text-sm font-semibold" style={{ color: '#ea580c' }}>{formatCurrency(track.priceCents)}</p></div>
      </div>
      <PlayButton track={playerTrack} size="sm" />
    </div>
  )
}
