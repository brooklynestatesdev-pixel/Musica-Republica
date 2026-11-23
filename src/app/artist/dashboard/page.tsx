'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useSession } from 'next-auth/react'
import CoverImage from '@/components/CoverImage'

export default function DashboardPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch('/api/artist/me')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="animate-pulse space-y-4">
      {[1,2,3].map(i => <div key={i} className="h-24 bg-mr-surface rounded-2xl border border-mr-border" />)}
    </div>
  )
  if (!data) return <p className="text-mr-muted">Failed to load data.</p>

  const { artist, tracks, stats } = data
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const referralUrl = `${origin}/signup/artist?ref=${artist.referralCode}`

  function copyLink() {
    navigator.clipboard.writeText(referralUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      {/* ── Founding Artist Status Banner ── */}
      {artist.foundingArtist && (
        <div className="rounded-2xl mb-6 px-5 py-4 flex items-center justify-between gap-4 flex-wrap"
          style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.10) 0%, rgba(233,30,140,0.08) 100%)',
            border: '1px solid rgba(245,158,11,0.30)',
          }}>
          <div className="flex items-center gap-3 min-w-0">
            <span style={{ fontSize: 28, flexShrink: 0 }}>🏅</span>
            <div className="min-w-0">
              <p className="font-bold text-[0.9375rem] leading-snug" style={{ color: '#f59e0b' }}>
                Founding Artist #{artist.foundingArtistNumber}
              </p>
              <p className="text-sm text-mr-muted leading-snug">
                {artist.foundingArtistStatus === 'approved'
                  ? 'Your Founding Artist status has been approved.'
                  : artist.foundingArtistStatus === 'rejected'
                  ? 'Your application was not approved this time.'
                  : 'Your Founding Artist application is under review.'}
              </p>
            </div>
          </div>
          <span className="flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider" style={{
            background: artist.foundingArtistStatus === 'approved'
              ? 'rgba(34,197,94,0.15)' : artist.foundingArtistStatus === 'rejected'
              ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
            color: artist.foundingArtistStatus === 'approved'
              ? '#4ade80' : artist.foundingArtistStatus === 'rejected'
              ? '#f87171' : '#fbbf24',
            border: `1px solid ${artist.foundingArtistStatus === 'approved'
              ? 'rgba(34,197,94,0.3)' : artist.foundingArtistStatus === 'rejected'
              ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.3)'}`,
          }}>
            {artist.foundingArtistStatus === 'approved'
              ? '✓ Approved' : artist.foundingArtistStatus === 'rejected'
              ? '✗ Not Approved' : '⏳ Pending Review'}
          </span>
        </div>
      )}

      {/* ── Cinematic dashboard header ── */}
      <div className="relative overflow-hidden rounded-2xl mb-6 px-6 pt-8 pb-7"
        style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
        {/* Studio mixing desk: the creator's workspace */}
        <div className="absolute inset-0 pointer-events-none select-none rounded-2xl overflow-hidden" aria-hidden>
          <img
            src="/cinematic/studio-desk.jpg"
            alt=""
            aria-hidden
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.10, objectPosition: 'center 40%' }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(7,9,26,0.78) 0%, rgba(7,9,26,0.42) 50%, rgba(7,9,26,0.70) 100%)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 80% at 0% 50%, rgba(124,58,237,0.07) 0%, transparent 60%)' }} />
        </div>
        <div className="relative z-10">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-mr-white mb-0.5">Dashboard</h1>
          <p className="text-mr-muted text-sm">Welcome back, <span className="text-mr-white font-medium">{artist.artistName}</span></p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Earnings', value: formatCurrency(stats.totalEarnings), sub: '80% revenue share', color: '#ea580c' },
          { label: 'Tracks', value: stats.trackCount, sub: 'Published', color: '#7c3aed' },
          { label: 'Total Plays', value: stats.totalPlays.toLocaleString(), sub: 'All time', color: '#2563eb' },
          { label: 'Total Sales', value: stats.totalSales.toLocaleString(), sub: 'Completed orders', color: '#16a34a' },
        ].map(s => (
          <div key={s.label} className="card p-5 hover:border-mr-purple/20 transition-all">
            <p className="text-sm text-mr-muted mb-2 font-medium">{s.label}</p>
            <p className="font-display font-bold text-2xl" style={{ color: s.color }}>{s.value}</p>
            <p className="text-sm text-mr-muted mt-1.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Followers card */}
      <div className="card p-5 mb-8" style={{ border: '1px solid rgba(96,165,250,0.2)', background: 'rgba(96,165,250,0.03)' }}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" className="flex-shrink-0">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              <h3 className="font-semibold text-[0.9375rem]" style={{ color: '#60a5fa' }}>Your Followers</h3>
            </div>
            <p className="text-sm text-mr-muted mb-3 leading-relaxed">
              Fans who follow you receive in-app notifications when you upload music or post announcements.
            </p>
            <div className="flex gap-4">
              <div>
                <p className="font-display font-bold text-2xl" style={{ color: '#60a5fa' }}>{(stats.followerCount ?? 0).toLocaleString()}</p>
                <p className="text-xs text-mr-muted">Total</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl" style={{ color: '#4ade80' }}>{stats.newFollowers ?? 0}</p>
                <p className="text-xs text-mr-muted">New (30d)</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 flex-shrink-0">
            <Link href="/artist/dashboard/followers" className="btn-secondary py-2 px-4 w-auto text-sm text-center">View followers</Link>
            <Link href="/artist/dashboard/announcements" className="py-2 px-4 rounded-lg text-sm font-medium text-center transition-all"
              style={{ background: 'rgba(96,165,250,0.1)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.2)' }}>
              Post announcement
            </Link>
          </div>
        </div>
      </div>

      <div className="card p-5 mb-8 space-y-3">
        <p className="font-semibold">Tide music sales (GBP): {formatCurrency(stats.totalEarningsGbp || 0, 'GBP')} earned</p>
        <p className="text-sm text-mr-muted">GBP sales are separate from historical USD earnings. Only payments verified by the team count as sales.</p>
        <Link href="/artist/dashboard/pricing" className="inline-block text-mr-purple-lt underline">Manage track prices in GBP →</Link>
      </div>
      {/* Referral card */}
      <div className="card p-5 mb-8" style={{ border: '1px solid rgba(124,58,237,0.2)', background: 'rgba(124,58,237,0.04)' }}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-mr-purple-lt flex-shrink-0">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
              </svg>
              <h3 className="font-semibold text-[0.9375rem] text-mr-purple-lt">Your Referral Link</h3>
            </div>
            <p className="text-sm text-mr-muted mb-3 leading-relaxed">Invite artists to join. You earn credit for every signup and future platform rewards.</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-sm px-3 py-2 rounded-lg break-all min-w-0 text-mr-light leading-relaxed" style={{ background: '#07091a', border: '1px solid #1e2445' }}>
                {referralUrl}
              </code>
              <button onClick={copyLink} className={`flex-shrink-0 text-sm font-medium py-2 px-4 rounded-lg transition-all ${copied ? 'text-mr-green-lt' : 'text-mr-white'}`}
                style={{ background: copied ? 'rgba(22,163,74,0.15)' : 'rgba(124,58,237,0.15)', border: '1px solid', borderColor: copied ? 'rgba(22,163,74,0.3)' : 'rgba(124,58,237,0.3)' }}>
                {copied ? '✓ Copied!' : 'Copy'}
              </button>
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="font-display font-bold text-2xl text-mr-purple-lt">{stats.referralCount}</p>
            <p className="text-sm text-mr-muted">referral{stats.referralCount !== 1 ? 's' : ''}</p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <Link href="/artist/dashboard/upload" className="card p-4 flex items-center gap-3 hover:border-mr-purple/30 hover:-translate-y-0.5 transition-all group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-mr-purple-lt">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </div>
          <div>
            <p className="font-medium text-[0.9375rem] text-mr-white leading-snug">Upload Track</p>
            <p className="text-sm text-mr-muted leading-snug">Add new music</p>
          </div>
        </Link>
        <Link href={`/artist/${artist.slug}`} className="card p-4 flex items-center gap-3 hover:border-mr-blue/30 hover:-translate-y-0.5 transition-all group" target="_blank">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.2)' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-mr-blue-lt">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
          </div>
          <div>
            <p className="font-medium text-[0.9375rem] text-mr-white leading-snug">View Profile</p>
            <p className="text-sm text-mr-muted leading-snug">Public artist page</p>
          </div>
        </Link>
      </div>

      {/* Tracks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg">Your Tracks</h2>
          <Link href="/artist/dashboard/upload" className="btn-primary py-2 px-4 w-auto text-sm inline-flex items-center gap-1.5">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Upload
          </Link>
        </div>

        {tracks.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.15)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mr-purple/50">
                <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
              </svg>
            </div>
            <p className="text-mr-white font-medium mb-1">No tracks yet</p>
            <p className="text-mr-muted text-[0.9375rem] mb-6 leading-relaxed">Upload your first track and start earning 80% of every sale.</p>
            <Link href="/artist/dashboard/upload" className="btn-primary w-auto px-6 inline-flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Upload your first track
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {tracks.map((track: any) => (
              <div key={track.id} className="card p-4 flex items-center gap-4 hover:border-mr-purple/20 transition-all">
                <div
                  className="w-11 h-11 rounded-xl overflow-hidden flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.55),rgba(124,58,237,0.28))' }}
                >
                  <CoverImage src={track.coverUrl} alt={track.title} rounded="rounded-xl" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[0.9375rem] truncate text-mr-white leading-snug">{track.title}</p>
                  <p className="text-sm text-mr-muted leading-snug">{track.genre || 'No genre'} · {formatDate(track.createdAt)}</p>
                </div>
                <div className="text-right flex-shrink-0 hidden sm:block">
                  <p className="text-sm font-semibold" style={{ color: '#ea580c' }}>{formatCurrency(track.priceCents, track.currency)}</p>
                  <p className="text-sm text-mr-muted">{track.salesCount} sold · {track.playCount} historical playback/page requests</p>
                </div>
                <Link href={`/track/${track.id}`} className="text-mr-muted hover:text-mr-white transition-colors flex-shrink-0 p-1" title="View track page">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                  </svg>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
