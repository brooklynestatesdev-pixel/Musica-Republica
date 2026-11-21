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

  const { tracks, stats } = data

  const topTracks = [...tracks].sort((a: any, b: any) => b.salesCount - a.salesCount).slice(0, 5)

  return (
    <div>
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl mb-6 px-6 pt-8 pb-7"
        style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
        <div className="absolute inset-0 pointer-events-none select-none rounded-2xl overflow-hidden" aria-hidden>
          <img src="/cinematic/studio-desk.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.08, objectPosition: 'center 50%' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(7,9,26,0.82) 0%, rgba(7,9,26,0.50) 100%)' }} />
        </div>
        <div className="relative z-10">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-mr-white mb-0.5">Earnings</h1>
          <p className="text-mr-muted text-sm">Your revenue overview and sales breakdown.</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <div className="card p-6 md:col-span-1" style={{ border: '1px solid rgba(234,88,12,0.2)', background: 'rgba(234,88,12,0.04)' }}>
          <p className="text-sm text-mr-muted mb-2 font-medium">Verified Tide Earnings (80%)</p>
          <p className="font-display font-bold text-4xl" style={{ color: '#ea580c' }}>{formatCurrency(stats.totalEarningsGbp || 0, 'GBP')}</p>
          <p className="text-sm text-mr-muted mt-2">Historical USD earnings: {formatCurrency(stats.totalEarnings)} · Platform fee: 20%</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-mr-muted mb-2 font-medium">Total Sales</p>
          <p className="font-display font-bold text-3xl text-mr-white">{stats.totalSales}</p>
          <p className="text-sm text-mr-muted mt-2">Across all tracks</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-mr-muted mb-2 font-medium">Total Plays</p>
          <p className="font-display font-bold text-3xl text-mr-white">{stats.totalPlays.toLocaleString()}</p>
          <p className="text-sm text-mr-muted mt-2">Across all tracks</p>
        </div>
      </div>

      {/* Top tracks */}
      <div className="mb-10">
        <h2 className="font-display font-bold text-xl mb-4">Top Performing Tracks</h2>
        {topTracks.length === 0 ? (
          <div className="card p-8 text-center text-mr-muted">No tracks yet.</div>
        ) : (
          <div className="space-y-2">
            {topTracks.map((track: any, i: number) => (
              <div key={track.id} className="card p-4 flex items-center gap-4">
                <span className="font-display font-bold text-2xl w-8 text-center flex-shrink-0" style={{ color: i < 3 ? '#7c3aed' : '#374151' }}>#{i + 1}</span>
                <div className="w-11 h-11 rounded-lg bg-mr-bg overflow-hidden flex-shrink-0">
                  {track.coverUrl ? (
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-mr-purple/30 text-sm">♪</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[0.9375rem] truncate text-mr-white leading-snug">{track.title}</p>
                  <p className="text-sm text-mr-muted leading-snug">{track.genre} · {formatDate(track.createdAt)}</p>
                </div>
                <div className="text-right flex-shrink-0 space-y-0.5">
                  <p className="text-[0.9375rem] font-semibold" style={{ color: '#ea580c' }}>{formatCurrency(track.verifiedGbpEarnings || 0, 'GBP')}</p>
                  <p className="text-sm text-mr-muted">{track.salesCount} sales</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payouts */}
      <div className="card p-6" style={{ border: '1px solid rgba(124,58,237,0.15)' }}>
        <h3 className="font-semibold text-[0.9375rem] mb-2">Payouts</h3>
        <p className="text-[0.9375rem] text-mr-muted leading-relaxed">
          Tide payments are verified manually by the team before sales and GBP earnings are credited. Artist payouts are arranged separately; confirming a payment does not transfer money to your bank account. Historical USD earnings are shown separately. Contact support about outstanding balances.
        </p>
      </div>
    </div>
  )
}
