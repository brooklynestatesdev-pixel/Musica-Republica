'use client'

export const dynamic = 'force-dynamic'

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

  if (loading) return <div className="animate-pulse space-y-4">{[1,2,3].map(i => <div key={i} className="h-20 bg-mr-surface rounded-2xl border border-mr-border" />)}</div>
  if (!data) return <p className="text-mr-muted">Failed to load data.</p>

  const { artist, tracks, stats } = data

  const topTracks = [...tracks].sort((a: any, b: any) => b.salesCount - a.salesCount).slice(0, 5)

  return (
    <div>
      <div className="page-header">
        <h1 className="section-title">Earnings</h1>
        <p className="text-pm-muted mt-1 text-sm">Your revenue overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <div className="card p-6 md:col-span-1" style={{ border: '1px solid rgba(234,88,12,0.2)', background: 'rgba(234,88,12,0.04)' }}>
          <p className="text-xs text-mr-muted mb-2">Total Earnings (80%)</p>
          <p className="font-display font-bold text-4xl" style={{ color: '#ea580c' }}>{formatCurrency(stats.totalEarnings)}</p>
          <p className="text-xs text-mr-muted mt-2">Platform fee: 20%</p>
        </div>
        <div className="card p-6">
          <p className="text-xs text-mr-muted mb-2">Total Sales</p>
          <p className="font-display font-bold text-3xl text-mr-white">{stats.totalSales}</p>
          <p className="text-xs text-mr-muted mt-2">Across all tracks</p>
        </div>
        <div className="card p-6">
          <p className="text-xs text-mr-muted mb-2">Total Plays</p>
          <p className="font-display font-bold text-3xl text-mr-white">{stats.totalPlays.toLocaleString()}</p>
          <p className="text-xs text-mr-muted mt-2">Across all tracks</p>
        </div>
      </div>

      <div className="mb-10">
        <h2 className="font-display font-bold text-lg mb-4">Top Performing Tracks</h2>
        {topTracks.length === 0 ? (
          <div className="card p-8 text-center text-mr-muted text-sm">No tracks yet.</div>
        ) : (
          <div className="space-y-2">
            {topTracks.map((track: any, i: number) => (
              <div key={track.id} className="card p-4 flex items-center gap-4">
                <span className="font-display font-bold text-2xl w-8 text-center flex-shrink-0" style={{ color: i < 3 ? '#7c3aed' : '#374151' }}>#{i + 1}</span>
                <div className="w-10 h-10 rounded-lg bg-mr-bg overflow-hidden flex-shrink-0">
                  {track.coverUrl ? (
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-mr-purple/30 text-xs">♪</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate text-mr-white">{track.title}</p>
                  <p className="text-xs text-mr-muted">{track.genre} · {formatDate(track.createdAt)}</p>
                </div>
                <div className="text-right flex-shrink-0 space-y-0.5">
                  <p className="text-sm font-semibold" style={{ color: '#ea580c' }}>{formatCurrency(Math.floor(track.priceCents * track.salesCount * 0.8))}</p>
                  <p className="text-xs text-mr-muted">{track.salesCount} sales</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-6" style={{ border: '1px solid rgba(124,58,237,0.15)' }}>
        <h3 className="font-semibold mb-2">Payouts</h3>
        <p className="text-sm text-mr-muted">
          Earnings are processed through Stripe. Once Stripe is connected, payouts are sent automatically to your bank account. Contact support to set up your payout method.
        </p>
      </div>
    </div>
  )
}
