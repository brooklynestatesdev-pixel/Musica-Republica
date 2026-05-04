'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useSession } from 'next-auth/react'

export default function DashboardPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/artist/me')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="animate-pulse space-y-4">{[1,2,3].map(i => <div key={i} className="h-24 bg-pm-card rounded-2xl border border-pm-border" />)}</div>
  if (!data) return <p className="text-pm-muted">Failed to load data.</p>

  const { artist, tracks, stats } = data
  const referralUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/signup/artist?ref=${artist.referralCode}`

  return (
    <div>
      <div className="page-header">
        <h1 className="section-title">Dashboard</h1>
        <p className="text-pm-muted mt-1 text-sm">Welcome back, {artist.artistName}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Total Earnings', value: formatCurrency(stats.totalEarnings), accent: true },
          { label: 'Tracks', value: stats.trackCount },
          { label: 'Total Plays', value: stats.totalPlays.toLocaleString() },
          { label: 'Total Sales', value: stats.totalSales.toLocaleString() },
        ].map(s => (
          <div key={s.label} className={`card p-5 ${s.accent ? 'border-pm-gold/30 bg-pm-gold/5' : ''}`}>
            <p className="text-xs text-pm-muted mb-1">{s.label}</p>
            <p className={`font-display font-bold text-2xl ${s.accent ? 'text-pm-gold' : ''}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Referral card */}
      <div className="card p-6 mb-10 border-pm-gold/20">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h3 className="font-semibold mb-1">Your Referral Link</h3>
            <p className="text-sm text-pm-muted mb-3">Share this link to invite other artists. You earn credit for every signup.</p>
            <div className="flex items-center gap-2">
              <code className="text-xs bg-pm-dark border border-pm-border px-3 py-2 rounded-lg text-pm-light break-all">{referralUrl}</code>
              <button
                onClick={() => navigator.clipboard.writeText(referralUrl)}
                className="flex-shrink-0 btn-secondary py-2 px-3 w-auto text-xs"
              >
                Copy
              </button>
            </div>
          </div>
          <div className="badge-gold px-4 py-2 text-sm font-semibold">
            {stats.referralCount} referral{stats.referralCount !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Tracks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg">Your Tracks</h2>
          <Link href="/artist/dashboard/upload" className="btn-primary py-2 px-4 w-auto text-xs">+ Upload</Link>
        </div>

        {tracks.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-pm-muted mb-4">No tracks yet.</p>
            <Link href="/artist/dashboard/upload" className="btn-primary w-auto px-6">Upload your first track</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {tracks.map((track: any) => (
              <div key={track.id} className="card p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-pm-dark overflow-hidden flex-shrink-0">
                  {track.coverUrl ? (
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-pm-gold/30">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{track.title}</p>
                  <p className="text-xs text-pm-muted">{track.genre} · {formatDate(track.createdAt)}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-semibold text-pm-gold">{formatCurrency(track.priceCents)}</p>
                  <p className="text-xs text-pm-muted">{track.salesCount} sold · {track.playCount} plays</p>
                </div>
                <Link href={`/track/${track.id}`} className="text-pm-muted hover:text-white transition-colors flex-shrink-0">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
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
