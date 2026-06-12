'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'

function formatPence(p: number) {
  return `£${(p / 100).toFixed(2)}`
}

export default function ReferralsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch('/api/artist/me')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="animate-pulse space-y-4">{[1,2,3].map(i => <div key={i} className="h-20 bg-mr-surface rounded-2xl border border-mr-border" />)}</div>
  if (!data) return <p className="text-mr-muted">Failed to load.</p>

  const { artist, referrals, commissions, stats } = data
  const referralUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/signup/artist?ref=${artist.referralCode}`

  function copyLink() {
    navigator.clipboard.writeText(referralUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl mb-6 px-6 pt-8 pb-7"
        style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
        <div className="relative z-10">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-mr-white mb-0.5">Referrals</h1>
          <p className="text-mr-muted text-sm">Invite artists and earn commissions across 3 levels.</p>
        </div>
      </div>

      {/* Referral link */}
      <div className="card p-6 mb-6" style={{ borderColor: 'rgba(124,58,237,0.25)', background: 'rgba(124,58,237,0.04)' }}>
        <h3 className="font-semibold text-[0.9375rem] mb-1 text-mr-purple-lt">Your Referral Link</h3>
        <p className="text-[0.9375rem] text-mr-muted mb-4 leading-relaxed">
          Share this link with artists. When they join, you earn <strong className="text-mr-white">£15</strong>. When artists they refer join, you earn <strong className="text-mr-white">£5</strong>. One level deeper: <strong className="text-mr-white">£2</strong>.
        </p>
        <div className="flex gap-2 flex-wrap">
          <code className="flex-1 text-sm bg-mr-bg border border-mr-border px-3 py-2.5 rounded-lg text-mr-light break-all min-w-0 leading-relaxed">
            {referralUrl}
          </code>
          <button onClick={copyLink} className="btn-primary py-2 px-5 w-auto text-sm flex-shrink-0"
            style={copied ? { background: '#16a34a' } : undefined}>
            {copied ? '✓ Copied!' : 'Copy link'}
          </button>
        </div>
      </div>

      {/* Commission structure */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { level: 'Level 1', amount: '£15', desc: 'Direct referral', color: '#9d5cf7', icon: '🤝' },
          { level: 'Level 2', amount: '£5', desc: 'Their referrals', color: '#60a5fa', icon: '🔗' },
          { level: 'Level 3', amount: '£2', desc: 'One more hop', color: '#38bdf8', icon: '✨' },
        ].map(c => (
          <div key={c.level} className="card p-4 text-center">
            <div className="text-2xl mb-2">{c.icon}</div>
            <p className="font-bold text-xl mb-0.5" style={{ color: c.color }}>{c.amount}</p>
            <p className="text-xs font-semibold text-mr-muted">{c.level}</p>
            <p className="text-xs text-mr-muted mt-0.5">{c.desc}</p>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'L1 Referrals', value: stats.l1Referrals, color: '#9d5cf7' },
          { label: 'L2 Referrals', value: stats.l2Referrals, color: '#60a5fa' },
          { label: 'L3 Referrals', value: stats.l3Referrals, color: '#38bdf8' },
          { label: 'Total Commissions', value: formatPence(stats.totalCommissionsPence || 0), color: '#f59e0b' },
        ].map(s => (
          <div key={s.label} className="card p-5 text-center">
            <p className="font-display font-bold text-2xl" style={{ color: s.color }}>{s.value}</p>
            <p className="text-sm text-mr-muted mt-1.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Commission status */}
      {(stats.totalCommissionsPence || 0) > 0 && (
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <div className="card p-5" style={{ borderColor: 'rgba(245,158,11,0.2)' }}>
            <p className="text-sm text-mr-muted mb-1">Pending</p>
            <p className="font-bold text-2xl" style={{ color: '#f59e0b' }}>{formatPence(stats.pendingCommissionsPence || 0)}</p>
            <p className="text-xs text-mr-muted mt-1">Awaiting approval</p>
          </div>
          <div className="card p-5" style={{ borderColor: 'rgba(34,197,94,0.2)' }}>
            <p className="text-sm text-mr-muted mb-1">Paid Out</p>
            <p className="font-bold text-2xl" style={{ color: '#4ade80' }}>{formatPence(stats.paidCommissionsPence || 0)}</p>
            <p className="text-xs text-mr-muted mt-1">Transferred to you</p>
          </div>
        </div>
      )}

      {/* Founding artist CTA */}
      {artist.foundingArtist && (
        <div className="card p-4 mb-8 flex items-center justify-between gap-4 flex-wrap"
          style={{ borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.04)' }}>
          <div className="flex items-center gap-3">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#f59e0b"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <div>
              <p className="font-semibold text-sm" style={{ color: '#f59e0b' }}>Founding Artist #{String(artist.foundingArtistNumber).padStart(3, '0')}</p>
              <p className="text-xs text-mr-muted">Full commission history in your Founding Artist Dashboard</p>
            </div>
          </div>
          <Link href="/artist/dashboard/founding" className="text-sm font-semibold px-4 py-2 rounded-lg transition-all"
            style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.25)' }}>
            View Dashboard →
          </Link>
        </div>
      )}

      {/* Referred artists list */}
      <div>
        <h2 className="font-display font-bold text-xl mb-4">Direct Referrals (Level 1)</h2>
        {referrals.length === 0 ? (
          <div className="card p-10 text-center">
            <div className="text-4xl mb-3">👥</div>
            <p className="font-semibold text-[0.9375rem] mb-2">No referrals yet</p>
            <p className="text-[0.9375rem] text-mr-muted leading-relaxed">Share your referral link and earn £15 for every artist who joins through you.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {referrals.map((ref: any) => (
              <div key={ref.id} className="card p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-mr-bg border border-mr-border flex items-center justify-center font-bold text-sm flex-shrink-0 text-mr-purple-lt">
                    {ref.referredUser?.fullName?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-[0.9375rem] text-mr-white leading-snug">{ref.referredUser?.fullName || 'Unknown'}</p>
                    <p className="text-sm text-mr-muted leading-snug">{ref.referredUser?.email || ''}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${ref.status === 'completed' ? 'bg-green-900/30 text-green-400 border border-green-800/40' : 'bg-mr-border/30 text-mr-muted'}`}>
                    {ref.status}
                  </span>
                  <span className="text-sm text-mr-muted hidden sm:block">{formatDate(ref.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
