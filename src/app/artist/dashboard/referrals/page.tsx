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

  if (loading) return <div className="animate-pulse space-y-4">{[1,2,3].map(i => <div key={i} className="h-20 bg-pm-card rounded-2xl border border-pm-border" />)}</div>
  if (!data) return <p className="text-pm-muted">Failed to load.</p>

  const { artist, referrals, stats } = data
  const referralUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/signup/artist?ref=${artist.referralCode}`

  function copyLink() {
    navigator.clipboard.writeText(referralUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="section-title">Referrals</h1>
        <p className="text-pm-muted mt-1 text-sm">Grow the community and earn rewards.</p>
      </div>

      {/* Referral link card */}
      <div className="card p-6 mb-6 border-pm-gold/20 bg-pm-gold/5">
        <h3 className="font-semibold mb-1 text-pm-gold">Your referral link</h3>
        <p className="text-sm text-pm-muted mb-4">Share this link with fellow artists. When they sign up and start selling, you both get credit.</p>
        <div className="flex gap-2 flex-wrap">
          <code className="flex-1 text-xs bg-pm-dark border border-pm-border px-3 py-2.5 rounded-lg text-pm-light break-all min-w-0">
            {referralUrl}
          </code>
          <button onClick={copyLink} className={`btn-primary py-2 px-4 w-auto text-xs flex-shrink-0 ${copied ? 'bg-green-500' : ''}`}>
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="card p-5 text-center">
          <p className="text-3xl font-display font-bold text-pm-gold">{stats.referralCount}</p>
          <p className="text-xs text-pm-muted mt-1">Completed referrals</p>
        </div>
        <div className="card p-5 text-center">
          <p className="text-3xl font-display font-bold">{referrals.length}</p>
          <p className="text-xs text-pm-muted mt-1">Total signups</p>
        </div>
      </div>

      {/* Referral list */}
      <div>
        <h2 className="font-display font-bold text-lg mb-4">Referred Artists</h2>
        {referrals.length === 0 ? (
          <div className="card p-10 text-center">
            <div className="text-4xl mb-3">👥</div>
            <p className="font-medium mb-2">No referrals yet</p>
            <p className="text-sm text-pm-muted">Share your referral link to bring other artists to Musica Republica.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {referrals.map((ref: any) => (
              <div key={ref.id} className="card p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-pm-dark border border-pm-border flex items-center justify-center text-pm-gold font-bold text-sm flex-shrink-0">
                    {ref.referredUser?.fullName?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{ref.referredUser?.fullName || 'Unknown'}</p>
                    <p className="text-xs text-pm-muted">{ref.referredUser?.email || ''}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`badge ${ref.status === 'completed' ? 'badge-green' : 'badge bg-pm-border text-pm-muted'}`}>
                    {ref.status}
                  </span>
                  <span className="text-xs text-pm-muted">{formatDate(ref.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
