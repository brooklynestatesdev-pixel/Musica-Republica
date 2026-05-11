'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { formatDate } from '@/lib/utils'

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

  const { artist, referrals, stats } = data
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
          <p className="text-mr-muted text-sm">Grow the community and earn rewards.</p>
        </div>
      </div>

      {/* Referral link card */}
      <div className="card p-6 mb-6" style={{ borderColor: 'rgba(234,88,12,0.2)', background: 'rgba(234,88,12,0.04)' }}>
        <h3 className="font-semibold text-[0.9375rem] mb-1" style={{ color: '#ea580c' }}>Your referral link</h3>
        <p className="text-[0.9375rem] text-mr-muted mb-4 leading-relaxed">Share this link with fellow artists. When they sign up and start selling, you both get credit.</p>
        <div className="flex gap-2 flex-wrap">
          <code className="flex-1 text-sm bg-mr-bg border border-mr-border px-3 py-2.5 rounded-lg text-mr-light break-all min-w-0 leading-relaxed">
            {referralUrl}
          </code>
          <button onClick={copyLink} className={`btn-primary py-2 px-5 w-auto text-sm flex-shrink-0`}
            style={copied ? { background: '#16a34a' } : undefined}>
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="card p-5 text-center">
          <p className="font-display font-bold text-3xl" style={{ color: '#ea580c' }}>{stats.referralCount}</p>
          <p className="text-sm text-mr-muted mt-1.5">Completed referrals</p>
        </div>
        <div className="card p-5 text-center">
          <p className="font-display font-bold text-3xl text-mr-white">{referrals.length}</p>
          <p className="text-sm text-mr-muted mt-1.5">Total signups</p>
        </div>
      </div>

      {/* Referral list */}
      <div>
        <h2 className="font-display font-bold text-xl mb-4">Referred Artists</h2>
        {referrals.length === 0 ? (
          <div className="card p-10 text-center">
            <div className="text-4xl mb-3">👥</div>
            <p className="font-semibold text-[0.9375rem] mb-2">No referrals yet</p>
            <p className="text-[0.9375rem] text-mr-muted leading-relaxed">Share your referral link to bring other artists to Musica Republica.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {referrals.map((ref: any) => (
              <div key={ref.id} className="card p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-mr-bg border border-mr-border flex items-center justify-center font-bold text-sm flex-shrink-0" style={{ color: '#ea580c' }}>
                    {ref.referredUser?.fullName?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-[0.9375rem] text-mr-white leading-snug">{ref.referredUser?.fullName || 'Unknown'}</p>
                    <p className="text-sm text-mr-muted leading-snug">{ref.referredUser?.email || ''}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`badge ${ref.status === 'completed' ? 'badge-green' : 'badge bg-mr-border text-mr-muted'}`}>
                    {ref.status}
                  </span>
                  <span className="text-sm text-mr-muted">{formatDate(ref.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
