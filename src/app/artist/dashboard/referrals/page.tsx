'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import Link from 'next/link'

function formatPence(p: number) {
  return `£${(p / 100).toFixed(2)}`
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const d = Math.floor(diff / 86400000)
  if (d === 0) return 'Today'
  if (d === 1) return 'Yesterday'
  if (d < 30) return `${d} days ago`
  const m = Math.floor(d / 30)
  if (m < 12) return `${m} month${m > 1 ? 's' : ''} ago`
  return `${Math.floor(m / 12)} year${Math.floor(m / 12) > 1 ? 's' : ''} ago`
}

const LEVEL_COLORS: Record<number, string> = { 1: '#9d5cf7', 2: '#60a5fa', 3: '#38bdf8' }
const LEVEL_AMOUNTS: Record<number, string> = { 1: '£15', 2: '£5', 3: '£2' }

export default function ReferralsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'history'>('overview')

  useEffect(() => {
    fetch('/api/artist/me')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="animate-pulse space-y-4">
      {[1,2,3,4].map(i => <div key={i} className="h-20 bg-mr-surface rounded-2xl border border-mr-border" />)}
    </div>
  )
  if (!data) return <p className="text-mr-muted">Failed to load.</p>

  const { artist, referrals, commissions, stats } = data

  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const referralUrl = `${origin}/ref/${artist.slug}`
  const signupUrl = `${origin}/signup/artist?ref=${artist.referralCode}`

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
          <p className="text-mr-muted text-sm">Invite artists and fans. Existing referral records are preserved.</p>
          <p className="text-sm text-amber-200 mt-3">The £15 / £5 / £2 referral amounts are proposals pending commercial approval. Recorded pending amounts are not confirmed earnings, funded rewards or automatic payouts. Fan registrations do not generate artist-acquisition rewards.</p>
        </div>
      </div>

      {/* Referral link card */}
      <div className="card p-6 mb-6" style={{ borderColor: 'rgba(124,58,237,0.25)', background: 'rgba(124,58,237,0.04)' }}>
        <h3 className="font-semibold text-[0.9375rem] mb-1 text-mr-purple-lt">Your Referral Link</h3>
        <p className="text-sm text-mr-muted mb-4 leading-relaxed">
          Share this link. Artists who join earn you <strong className="text-mr-white">£15</strong>. Their referrals earn you <strong className="text-mr-white">£5</strong>. One level deeper: <strong className="text-mr-white">£2</strong>.
        </p>
        <div className="flex gap-2 flex-wrap mb-3">
          <code className="flex-1 text-sm bg-mr-bg border border-mr-border px-3 py-2.5 rounded-lg text-mr-light break-all min-w-0 leading-relaxed">
            {referralUrl}
          </code>
          <button onClick={copyLink} className="btn-primary py-2 px-5 w-auto text-sm flex-shrink-0"
            style={copied ? { background: '#16a34a' } : undefined}>
            {copied ? '✓ Copied!' : 'Copy link'}
          </button>
        </div>
        <p className="text-xs text-mr-muted">
          Alternative link:{' '}
          <button onClick={() => { navigator.clipboard.writeText(signupUrl); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
            className="text-mr-purple-lt hover:underline font-mono">
            {signupUrl}
          </button>
        </p>
      </div>

      {/* Stats grid — 6 cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        <StatCard
          label="Total Referrals"
          value={stats.referralCount}
          color="#9d5cf7"
          icon="👥"
        />
        <StatCard
          label="New (30 days)"
          value={stats.newReferrals}
          color="#60a5fa"
          icon="🆕"
        />
        <StatCard
          label="Pending Commission"
          value={formatPence(stats.pendingCommissionsPence || 0)}
          color="#f59e0b"
          icon="⏳"
          small
        />
        <StatCard
          label="Paid Commission"
          value={formatPence(stats.paidCommissionsPence || 0)}
          color="#4ade80"
          icon="✅"
          small
        />
        <StatCard
          label="Total Earnings"
          value={formatPence(stats.totalCommissionsPence || 0)}
          color="#a78bfa"
          icon="💰"
          small
        />
        <div className="card p-4 text-center">
          <div className="text-2xl mb-2">📊</div>
          <div className="flex justify-around mt-1">
            <div>
              <p className="font-bold text-sm" style={{ color: '#9d5cf7' }}>{stats.l1Referrals}</p>
              <p className="text-xs text-mr-muted">L1</p>
            </div>
            <div>
              <p className="font-bold text-sm" style={{ color: '#60a5fa' }}>{stats.l2Referrals}</p>
              <p className="text-xs text-mr-muted">L2</p>
            </div>
            <div>
              <p className="font-bold text-sm" style={{ color: '#38bdf8' }}>{stats.l3Referrals}</p>
              <p className="text-xs text-mr-muted">L3</p>
            </div>
          </div>
          <p className="text-xs text-mr-muted mt-2">By Level</p>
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

      {/* Founding artist CTA */}
      {artist.foundingArtist && (
        <div className="card p-4 mb-6 flex items-center justify-between gap-4 flex-wrap"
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

      {/* Tabs */}
      <div className="flex gap-1 mb-5 p-1 rounded-xl" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
        {(['overview', 'history'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className="flex-1 py-2 text-sm font-medium rounded-lg transition-all capitalize"
            style={activeTab === tab
              ? { background: 'rgba(157,92,247,0.15)', color: '#c4b5fd' }
              : { color: '#7e8fad' }}>
            {tab === 'overview' ? 'Direct Referrals' : 'Commission History'}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div>
          <h2 className="font-display font-bold text-lg mb-4">
            Direct Referrals
            <span className="ml-2 text-sm font-normal text-mr-muted">(Level 1)</span>
          </h2>
          {referrals.length === 0 ? (
            <EmptyState
              icon="👥"
              title="No referrals yet"
              desc={`Share your link and earn £15 for every artist who joins: ${referralUrl}`}
            />
          ) : (
            <div className="space-y-3">
              {referrals.map((ref: any) => (
                <div key={ref.id} className="card p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-mr-bg border border-mr-border flex items-center justify-center font-bold text-sm flex-shrink-0"
                      style={{ color: '#9d5cf7' }}>
                      {ref.referredUser?.fullName?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="font-semibold text-[0.9375rem] text-mr-white leading-snug">{ref.referredUser?.fullName || 'Unknown'}</p>
                      <p className="text-sm text-mr-muted leading-snug">{ref.referredUser?.email || ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      ref.status === 'completed'
                        ? 'bg-green-900/30 text-green-400 border border-green-800/40'
                        : 'bg-mr-border/30 text-mr-muted'
                    }`}>
                      {ref.status}
                    </span>
                    <span className="text-sm text-mr-muted hidden sm:block">{timeAgo(ref.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div>
          <h2 className="font-display font-bold text-lg mb-4">
            Commission History
            <span className="ml-2 text-sm font-normal text-mr-muted">(all levels)</span>
          </h2>
          {commissions.length === 0 ? (
            <EmptyState
              icon="💸"
              title="No commissions yet"
              desc="Commissions appear here when artists sign up through your referral network."
            />
          ) : (
            <div className="space-y-2">
              {commissions.map((c: any) => (
                <div key={c.id} className="card p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ background: `${LEVEL_COLORS[c.level]}20`, color: LEVEL_COLORS[c.level], border: `1px solid ${LEVEL_COLORS[c.level]}30` }}>
                      L{c.level}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-mr-white leading-snug">
                        {c.triggeringUser?.fullName || 'Unknown artist'} joined
                      </p>
                      <p className="text-xs text-mr-muted leading-snug">{timeAgo(c.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="font-bold text-sm" style={{ color: LEVEL_COLORS[c.level] }}>
                      +{formatPence(c.amountPence)}
                    </span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      c.status === 'paid'
                        ? 'bg-green-900/30 text-green-400 border border-green-800/40'
                        : c.status === 'approved'
                        ? 'bg-blue-900/30 text-blue-400 border border-blue-800/40'
                        : 'bg-amber-900/30 text-amber-400 border border-amber-800/40'
                    }`}>
                      {c.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Summary footer */}
          {commissions.length > 0 && (
            <div className="mt-5 p-4 rounded-xl flex flex-wrap gap-4 justify-between"
              style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
              <div>
                <p className="text-xs text-mr-muted mb-0.5">Total Earned</p>
                <p className="font-bold text-lg text-mr-white">{formatPence(stats.totalCommissionsPence || 0)}</p>
              </div>
              <div>
                <p className="text-xs text-mr-muted mb-0.5">Pending</p>
                <p className="font-bold text-lg" style={{ color: '#f59e0b' }}>{formatPence(stats.pendingCommissionsPence || 0)}</p>
              </div>
              <div>
                <p className="text-xs text-mr-muted mb-0.5">Paid Out</p>
                <p className="font-bold text-lg" style={{ color: '#4ade80' }}>{formatPence(stats.paidCommissionsPence || 0)}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, color, icon, small }: {
  label: string; value: string | number; color: string; icon: string; small?: boolean
}) {
  return (
    <div className="card p-4 text-center">
      <div className="text-2xl mb-2">{icon}</div>
      <p className={`font-display font-bold mb-0.5 ${small ? 'text-xl' : 'text-3xl'}`} style={{ color }}>
        {value}
      </p>
      <p className="text-xs text-mr-muted">{label}</p>
    </div>
  )
}

function EmptyState({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="card p-10 text-center">
      <div className="text-4xl mb-3">{icon}</div>
      <p className="font-semibold text-[0.9375rem] mb-2">{title}</p>
      <p className="text-[0.9375rem] text-mr-muted leading-relaxed max-w-sm mx-auto">{desc}</p>
    </div>
  )
}
