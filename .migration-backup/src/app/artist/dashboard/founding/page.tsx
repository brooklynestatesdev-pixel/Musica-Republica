'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import Link from 'next/link'

function formatPence(p: number) {
  return `£${(p / 100).toFixed(2)}`
}
function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function FoundingArtistPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/artist/me')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="animate-pulse space-y-4">
      {[1,2,3].map(i => <div key={i} className="h-28 rounded-2xl border border-mr-border" style={{background:'#0e1229'}} />)}
    </div>
  )
  if (!data) return <p className="text-mr-muted">Failed to load data.</p>

  const { artist, commissions, stats } = data

  if (!artist.verifiedFoundingNumber) {
    return (
      <div className="card p-12 text-center max-w-lg">
        <div className="text-5xl mb-4">⭐</div>
        <h1 className="font-display font-bold text-2xl text-mr-white mb-3">Founding Artist Programme</h1>
        <p className="text-mr-muted leading-relaxed mb-6">Founding Artist membership is £25 GBP once, with no founder renewal fee. Normal membership is €10 monthly after a seven-day trial. A historical registration badge is not proof of payment; existing access and records are preserved.</p>
        <Link href="/artist/payment" className="btn-primary w-auto px-6 inline-flex">Explore Founding Artist membership</Link>
      </div>
    )
  }

  const checks = [
    { label: 'Artist name', done: !!artist.artistName },
    { label: 'Bio written', done: !!artist.bio && artist.bio.length > 20 },
    { label: 'Genre selected', done: !!artist.genre },
    { label: 'Profile photo', done: !!artist.avatarUrl },
    { label: 'Social link added', done: !!(artist.socialInstagram || artist.socialFacebook || artist.socialTwitter || artist.socialTiktok) },
    { label: 'Platform link added', done: !!(artist.youtubeUrl || artist.spotifyUrl || artist.appleMusicUrl) },
  ]
  const completePct = Math.round((checks.filter(c => c.done).length / checks.length) * 100)

  const BENEFITS = [
    { icon: '🏅', title: 'Founding Artist Badge', desc: 'Permanent gold badge displayed on your public profile forever.' },
    { icon: '🔝', title: 'Priority Placement', desc: 'Your profile appears first in artist listings, search results, and directories.' },
    { icon: '🌟', title: 'Showcase Feature', desc: 'Featured in the Founding Artists showcase section on the platform.' },
    { icon: '⚡', title: 'Early Access Features', desc: 'First access to beta features before general release.' },
    { icon: '💸', title: 'Referral Commissions', desc: 'Only approved rewards from qualifying verified payments become available. Pending historical proposals are not spendable earnings.' },
    { icon: '♾️', title: 'Lifetime Recognition', desc: 'Your founding status and number are permanent — never removed.' },
  ]

  return (
    <div>
      {/* Hero badge */}
      <div className="relative overflow-hidden rounded-2xl mb-6 px-6 py-8"
        style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(124,58,237,0.08) 100%)', border: '1px solid rgba(245,158,11,0.3)' }}>
        <div className="flex items-center gap-5 flex-wrap">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#92400e,#d97706)', boxShadow: '0 8px 32px rgba(245,158,11,0.35)' }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="#fef3c7">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-display font-bold text-2xl md:text-3xl" style={{ color: '#f59e0b' }}>Founding Artist</h1>
              <span className="text-sm font-bold px-3 py-1 rounded-full" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
                #{String(artist.foundingArtistNumber).padStart(3, '0')}
              </span>
            </div>
            <p className="text-mr-muted text-sm">Member since {formatDate(artist.createdAt)} · Permanent status</p>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Direct Referrals', value: stats.l1Referrals, sub: 'Historical Level 1 records', color: '#7c3aed' },
          { label: 'L2 Referrals', value: stats.l2Referrals, sub: 'Historical Level 2 records', color: '#2563eb' },
          { label: 'L3 Referrals', value: stats.l3Referrals, sub: 'Historical Level 3 records', color: '#0891b2' },
          { label: 'Total Commissions', value: formatPence(stats.totalCommissionsPence), sub: 'Lifetime earned', color: '#f59e0b' },
        ].map(s => (
          <div key={s.label} className="card p-5">
            <p className="text-sm text-mr-muted mb-2 font-medium">{s.label}</p>
            <p className="font-display font-bold text-2xl" style={{ color: s.color }}>{s.value}</p>
            <p className="text-sm text-mr-muted mt-1.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Commission summary */}
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        <div className="card p-5" style={{ border: '1px solid rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.03)' }}>
          <p className="text-sm text-mr-muted mb-2">Pending Commissions</p>
          <p className="font-display font-bold text-3xl" style={{ color: '#f59e0b' }}>{formatPence(stats.pendingCommissionsPence)}</p>
          <p className="text-sm text-mr-muted mt-1">Awaiting approval & payout</p>
        </div>
        <div className="card p-5" style={{ border: '1px solid rgba(34,197,94,0.2)', background: 'rgba(34,197,94,0.03)' }}>
          <p className="text-sm text-mr-muted mb-2">Paid Commissions</p>
          <p className="font-display font-bold text-3xl" style={{ color: '#4ade80' }}>{formatPence(stats.paidCommissionsPence)}</p>
          <p className="text-sm text-mr-muted mt-1">Already transferred to you</p>
        </div>
      </div>

      {/* Commission history */}
      <div className="card p-5 mb-8">
        <h2 className="font-semibold text-[0.9375rem] text-mr-white mb-4">Commission History</h2>
        {commissions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-mr-muted mb-2">No commissions yet.</p>
            <p className="text-sm text-mr-muted">Share your referral link to start earning when artists join.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid #1e2445' }}>
                  {['Date', 'Artist', 'Level', 'Amount', 'Status'].map(h => (
                    <th key={h} className="text-left py-2 pr-4 font-medium text-mr-muted">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {commissions.map((c: any) => (
                  <tr key={c.id} style={{ borderBottom: '1px solid rgba(30,36,69,0.5)' }}>
                    <td className="py-2.5 pr-4 text-mr-muted">{formatDate(c.createdAt)}</td>
                    <td className="py-2.5 pr-4 text-mr-white">{c.triggeringUser?.fullName || '—'}</td>
                    <td className="py-2.5 pr-4">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ background: c.level === 1 ? 'rgba(124,58,237,0.15)' : c.level === 2 ? 'rgba(37,99,235,0.15)' : 'rgba(8,145,178,0.15)',
                          color: c.level === 1 ? '#9d5cf7' : c.level === 2 ? '#60a5fa' : '#38bdf8' }}>
                        Level {c.level}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 font-semibold" style={{ color: '#f59e0b' }}>{formatPence(c.amountPence)}</td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ background: c.status === 'paid' ? 'rgba(34,197,94,0.15)' : c.status === 'approved' ? 'rgba(245,158,11,0.15)' : 'rgba(156,163,175,0.15)',
                          color: c.status === 'paid' ? '#4ade80' : c.status === 'approved' ? '#fbbf24' : '#9ca3af' }}>
                        {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Profile completeness */}
      <div className="card p-5 mb-8" style={{ border: '1px solid rgba(124,58,237,0.15)' }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-[0.9375rem] text-mr-white">Profile Completeness</h2>
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg" style={{ color: completePct === 100 ? '#4ade80' : '#f59e0b' }}>{completePct}%</span>
            <Link href="/artist/dashboard/profile" className="text-sm text-mr-purple-lt hover:underline">Edit →</Link>
          </div>
        </div>
        <div className="w-full rounded-full h-2 mb-4" style={{ background: '#1e2445' }}>
          <div className="h-2 rounded-full transition-all" style={{ width: `${completePct}%`, background: completePct === 100 ? '#16a34a' : '#7c3aed' }} />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {checks.map(c => (
            <div key={c.label} className="flex items-center gap-2 text-sm">
              <span style={{ color: c.done ? '#4ade80' : '#374151' }}>{c.done ? '✓' : '○'}</span>
              <span style={{ color: c.done ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)' }}>{c.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Benefits */}
      <div className="card p-5">
        <h2 className="font-semibold text-[0.9375rem] text-mr-white mb-4">Your Founding Artist Benefits</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {BENEFITS.map(b => (
            <div key={b.title} className="flex gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span className="text-2xl flex-shrink-0">{b.icon}</span>
              <div>
                <p className="font-medium text-sm text-mr-white mb-0.5">{b.title}</p>
                <p className="text-sm text-mr-muted leading-snug">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
