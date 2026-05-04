'use client'

import { useEffect, useState } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function EarningsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/artist/me')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="animate-pulse space-y-4">{[1,2,3].map(i => <div key={i} className="h-20 bg-pm-card rounded-2xl border border-pm-border" />)}</div>
  if (!data) return <p className="text-pm-muted">Failed to load data.</p>

  const { artist, tracks, stats } = data

  const topTracks = [...tracks].sort((a: any, b: any) => b.salesCount - a.salesCount).slice(0, 5)

  return (
    <div>
      <div className="page-header">
        <h1 className="section-title">Earnings</h1>
        <p className="text-pm-muted mt-1 text-sm">Your revenue overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <div className="card p-6 border-pm-gold/30 bg-pm-gold/5 md:col-span-1">
          <p className="text-xs text-pm-gold/70 mb-2">Total Earnings (90%)</p>
          <p className="font-display font-bold text-4xl text-pm-gold">{formatCurrency(stats.totalEarnings)}</p>
          <p className="text-xs text-pm-muted mt-2">Platform fee: 10%</p>
        </div>
        <div className="card p-6">
          <p className="text-xs text-pm-muted mb-2">Total Sales</p>
          <p className="font-display font-bold text-3xl">{stats.totalSales}</p>
          <p className="text-xs text-pm-muted mt-2">Across all tracks</p>
        </div>
        <div className="card p-6">
          <p className="text-xs text-pm-muted mb-2">Total Plays</p>
          <p className="font-display font-bold text-3xl">{stats.totalPlays.toLocaleString()}</p>
          <p className="text-xs text-pm-muted mt-2">Across all tracks</p>
        </div>
      </div>

      <div className="mb-10">
        <h2 className="font-display font-bold text-lg mb-4">Top Performing Tracks</h2>
        {topTracks.length === 0 ? (
          <div className="card p-8 text-center text-pm-muted text-sm">No tracks yet.</div>
        ) : (
          <div className="space-y-3">
            {topTracks.map((track: any, i: number) => (
              <div key={track.id} className="card p-4 flex items-center gap-4">
                <span className="font-display font-bold text-2xl text-pm-gold/30 w-8 text-center flex-shrink-0">#{i + 1}</span>
                <div className="w-10 h-10 rounded-lg bg-pm-dark overflow-hidden flex-shrink-0">
                  {track.coverUrl ? (
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-pm-gold/30 text-xs">♪</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{track.title}</p>
                  <p className="text-xs text-pm-muted">{track.genre} · {formatDate(track.createdAt)}</p>
                </div>
                <div className="text-right flex-shrink-0 space-y-0.5">
                  <p className="text-sm font-semibold text-pm-gold">{formatCurrency(Math.floor(track.priceCents * track.salesCount * 0.9))}</p>
                  <p className="text-xs text-pm-muted">{track.salesCount} sales · {track.priceCents / 100} per unit</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-6 border-pm-gold/20">
        <h3 className="font-semibold mb-2">Payouts</h3>
        <p className="text-sm text-pm-muted">
          Earnings are paid via Stripe. Connect your bank account in the Stripe dashboard to receive payouts. Contact support to initiate a payout.
        </p>
      </div>
    </div>
  )
}
