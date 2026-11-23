'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function AdminPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'overview' | 'artists' | 'fans' | 'tracks' | 'sales' | 'referrals'>('overview')
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin')
      .then(r => r.json())
      .then(d => {
        if (d.error) setError(d.error)
        else setData(d)
        setLoading(false)
      })
      .catch(() => { setError('Failed to load'); setLoading(false) })
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-mr-bg">
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-4 animate-pulse">
        {[1,2,3].map(i => <div key={i} className="h-28 bg-mr-surface rounded-2xl border border-mr-border" />)}
      </div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-mr-bg">
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <p className="text-mr-red-lt">{error}</p>
        <p className="text-mr-muted text-sm mt-2">Make sure your account has role='admin' in the database.</p>
      </div>
    </div>
  )

  const { stats, users, artists, tracks, purchases, referrals } = data

  const tabs = [
    { key: 'overview', label: 'Overview', count: null },
    { key: 'artists', label: 'Artists', count: stats.totalArtists },
    { key: 'fans', label: 'Fans', count: stats.totalFans },
    { key: 'tracks', label: 'Tracks', count: stats.totalTracks },
    { key: 'sales', label: 'Sales', count: stats.totalSales },
    { key: 'referrals', label: 'Referrals', count: stats.totalReferrals },
  ] as const

  return (
    <div className="min-h-screen bg-mr-bg pb-24">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

        <div className="page-header">
          <div className="flex items-center gap-3 mb-1">
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold" style={{ background: 'rgba(225,29,72,0.15)', color: '#fb7185', border: '1px solid rgba(225,29,72,0.3)' }}>ADMIN</span>
            <h1 className="section-title">Control Panel</h1>
          </div>
          <p className="text-mr-muted text-sm">Platform overview and management.</p>
          <Link href="/admin/payments" className="inline-block mt-3 text-mr-purple-lt underline">Manage Tide checkouts and verify payments →</Link>
          <Link href="/admin/memberships" className="block mt-3 text-mr-purple-lt underline">Memberships, referral credits and commercial approvals →</Link>
          <Link href="/admin/support" className="block mt-3 text-mr-purple-lt underline">Read saved support and privacy requests →</Link>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 p-1 rounded-xl mb-8 overflow-x-auto" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as any)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0"
              style={tab === t.key ? { background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', color: 'white' } : { color: '#6b7280' }}
            >
              {t.label}
              {t.count !== null && (
                <span className="text-xs px-1.5 py-0.5 rounded-full" style={tab === t.key ? { background: 'rgba(255,255,255,0.2)', color: 'white' } : { background: '#1e2445', color: '#9ca3af' }}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="space-y-8">
            {/* KPI cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Historical USD Revenue', value: formatCurrency(stats.totalRevenue), sub: 'GBP totals are in Tide payments', color: '#ea580c' },
                { label: 'USD Platform Revenue', value: formatCurrency(stats.platformRevenue), sub: '20% commission · USD only', color: '#7c3aed' },
                { label: 'Total Users', value: stats.totalUsers, sub: `${stats.totalArtists} artists · ${stats.totalFans} fans`, color: '#2563eb' },
                { label: 'Total Sales', value: stats.totalSales, sub: 'Completed purchases', color: '#16a34a' },
              ].map(k => (
                <div key={k.label} className="card p-5">
                  <p className="text-sm text-mr-muted mb-1.5 font-medium">{k.label}</p>
                  <p className="font-display font-bold text-2xl" style={{ color: k.color }}>{k.value}</p>
                  <p className="text-sm text-mr-muted mt-1">{k.sub}</p>
                </div>
              ))}
            </div>

            {/* Recent activity */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h2 className="font-semibold mb-3 text-sm text-mr-light uppercase tracking-wider">Recent Sales</h2>
                <div className="space-y-2">
                  {purchases.filter((p: any) => p.status === 'completed').slice(0, 8).map((p: any) => (
                    <div key={p.id} className="card p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm text-mr-white truncate">{p.buyerEmail}</p>
                        <p className="text-sm text-mr-muted">{formatDate(p.createdAt)}</p>
                      </div>
                      <span className="font-semibold text-sm flex-shrink-0" style={{ color: '#ea580c' }}>{formatCurrency(p.amountCents, p.currency)}</span>
                    </div>
                  ))}
                  {purchases.filter((p: any) => p.status === 'completed').length === 0 && <p className="text-sm text-mr-muted card p-4 text-center">No sales yet.</p>}
                </div>
              </div>
              <div>
                <h2 className="font-semibold mb-3 text-sm text-mr-light uppercase tracking-wider">Recent Signups</h2>
                <div className="space-y-2">
                  {users.slice(0, 8).map((u: any) => (
                    <div key={u.id} className="card p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm text-mr-white truncate">{u.fullName}</p>
                        <p className="text-sm text-mr-muted">{u.email}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${u.role === 'artist' ? 'badge-purple' : u.role === 'admin' ? 'badge' : 'badge-blue'}`}
                        style={u.role === 'admin' ? { background: 'rgba(225,29,72,0.15)', color: '#fb7185' } : {}}>
                        {u.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'artists' && (
          <div className="space-y-2">
            {artists.map((a: any) => (
              <div key={a.id} className="card p-4 flex items-center gap-4">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-mr-navy to-mr-purple flex items-center justify-center text-white text-sm font-bold flex-shrink-0">{a.artistName[0]}</div>
                <div className="flex-1 min-w-0">
                  <Link href={`/artist/${a.slug}`} className="font-semibold text-[0.9375rem] text-mr-white hover:text-mr-purple-lt transition-colors leading-snug">{a.artistName}</Link>
                  <p className="text-sm text-mr-muted leading-snug">{a.genre || 'No genre'} · Joined {formatDate(a.createdAt)}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[0.9375rem] font-semibold leading-snug" style={{ color: '#ea580c' }}>{formatCurrency(a.totalEarnings)}</p>
                  <p className="text-sm text-mr-muted leading-snug">earned</p>
                </div>
              </div>
            ))}
            {artists.length === 0 && <p className="card p-8 text-center text-mr-muted text-sm">No artists yet.</p>}
          </div>
        )}

        {tab === 'fans' && (
          <div className="space-y-2">
            {users.filter((u: any) => u.role === 'fan').map((u: any) => (
              <div key={u.id} className="card p-4 flex items-center gap-4">
                <div className="w-9 h-9 rounded-full bg-mr-surface border border-mr-border flex items-center justify-center text-mr-blue font-bold text-sm flex-shrink-0">{u.fullName[0]}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[0.9375rem] text-mr-white leading-snug">{u.fullName}</p>
                  <p className="text-sm text-mr-muted leading-snug">{u.email}</p>
                </div>
                <p className="text-sm text-mr-muted flex-shrink-0">{formatDate(u.createdAt)}</p>
              </div>
            ))}
            {users.filter((u: any) => u.role === 'fan').length === 0 && <p className="card p-8 text-center text-mr-muted text-sm">No fans yet.</p>}
          </div>
        )}

        {tab === 'tracks' && (
          <div className="space-y-2">
            {tracks.map((t: any) => (
              <div key={t.id} className="card p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-mr-border overflow-hidden flex-shrink-0">
                  {t.coverUrl ? <img src={t.coverUrl} alt={t.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xs text-mr-muted">♪</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/track/${t.id}`} className="font-semibold text-[0.9375rem] text-mr-white hover:text-mr-purple-lt transition-colors truncate block leading-snug">{t.title}</Link>
                  <p className="text-sm text-mr-muted leading-snug">{t.genre} · {formatDate(t.createdAt)}</p>
                </div>
                <div className="hidden sm:flex items-center gap-4 text-right flex-shrink-0 text-sm text-mr-muted">
                  <span>{t.salesCount} sales</span>
                  <span>{t.playCount} plays</span>
                </div>
                <div className="text-right flex-shrink-0 flex flex-col items-end gap-1.5">
                  <p className="text-[0.9375rem] font-semibold leading-snug" style={{ color: '#ea580c' }}>{formatCurrency(t.priceCents, t.currency)}</p>
                  <div className="flex gap-1.5 items-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${t.isPublished ? 'text-green-400' : 'text-mr-muted'}`} style={{ background: t.isPublished ? 'rgba(34,197,94,0.12)' : 'rgba(255,255,255,0.05)' }}>{t.isPublished ? 'Live' : 'Draft'}</span>
                    <button
                      onClick={async () => {
                        await fetch('/api/admin', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trackId: t.id, isDemo: !t.isDemo }) })
                        window.location.reload()
                      }}
                      className="text-xs px-2 py-0.5 rounded-full font-semibold cursor-pointer border transition-all"
                      style={t.isDemo
                        ? { background: 'rgba(245,158,11,0.15)', color: '#f59e0b', borderColor: 'rgba(245,158,11,0.3)' }
                        : { background: 'rgba(255,255,255,0.04)', color: '#6b7280', borderColor: 'rgba(255,255,255,0.08)' }
                      }
                      title={t.isDemo ? 'Click to mark as real artist track' : 'Click to mark as demo'}
                    >
                      {t.isDemo ? 'Demo' : 'Real'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {tracks.length === 0 && <p className="card p-8 text-center text-mr-muted text-sm">No tracks yet.</p>}
          </div>
        )}

        {tab === 'sales' && (
          <div className="space-y-2">
            {purchases.map((p: any) => (
              <div key={p.id} className="card p-4 flex items-center gap-4">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${p.status === 'completed' ? 'bg-mr-green' : 'bg-mr-orange'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-mr-white truncate">{p.buyerEmail}</p>
                  <p className="text-sm text-mr-muted leading-snug">{formatDate(p.createdAt)}</p>
                </div>
                <span className={`badge flex-shrink-0 ${p.status === 'completed' ? 'badge-green' : 'badge-gold'}`}>{p.status}</span>
                <p className="text-[0.9375rem] font-semibold flex-shrink-0" style={{ color: '#ea580c' }}>{formatCurrency(p.amountCents, p.currency)}</p>
              </div>
            ))}
            {purchases.length === 0 && <p className="card p-8 text-center text-mr-muted text-sm">No sales yet.</p>}
          </div>
        )}

        {tab === 'referrals' && (
          <div className="space-y-2">
            {referrals.map((r: any) => (
              <div key={r.id} className="card p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-mr-white font-mono leading-snug">{r.referralCode}</p>
                  <p className="text-sm text-mr-muted leading-snug">{formatDate(r.createdAt)}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${r.status === 'completed' ? 'badge-green' : 'badge'}`} style={r.status !== 'completed' ? { background: '#1e2445', color: '#6b7280' } : {}}>
                  {r.status}
                </span>
              </div>
            ))}
            {referrals.length === 0 && <p className="card p-8 text-center text-mr-muted text-sm">No referrals yet.</p>}
          </div>
        )}
      </main>
    </div>
  )
}
