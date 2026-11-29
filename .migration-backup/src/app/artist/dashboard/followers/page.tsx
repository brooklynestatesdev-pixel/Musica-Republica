'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}d ago`
  return `${Math.floor(d / 30)}mo ago`
}

export default function FollowersPage() {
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
      {[1,2,3,4].map(i => <div key={i} className="h-20 bg-mr-surface rounded-2xl border border-mr-border" />)}
    </div>
  )
  if (!data) return <p className="text-mr-muted">Failed to load.</p>

  const { followers = [], stats } = data
  const followerCount = stats?.followerCount ?? 0
  const newFollowers = stats?.newFollowers ?? 0

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl mb-6 px-6 pt-8 pb-7"
        style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
        <div className="relative z-10">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-mr-white mb-0.5">Followers</h1>
          <p className="text-mr-muted text-sm">Fans who follow your music and receive your updates.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        <div className="card p-5 text-center">
          <p className="font-display font-bold text-3xl mb-1" style={{ color: '#9d5cf7' }}>{followerCount.toLocaleString()}</p>
          <p className="text-xs text-mr-muted">Total Followers</p>
        </div>
        <div className="card p-5 text-center">
          <p className="font-display font-bold text-3xl mb-1" style={{ color: '#60a5fa' }}>{newFollowers}</p>
          <p className="text-xs text-mr-muted">New (30 days)</p>
        </div>
        <div className="card p-5 text-center col-span-2 md:col-span-1">
          <p className="font-display font-bold text-3xl mb-1" style={{ color: '#4ade80' }}>
            {followerCount > 0 ? (
              <>{Math.round((newFollowers / followerCount) * 100)}<span className="text-xl">%</span></>
            ) : '—'}
          </p>
          <p className="text-xs text-mr-muted">Growth Rate</p>
        </div>
      </div>

      <div>
        <h2 className="font-display font-bold text-lg mb-4">
          Recent Followers
          {followers.length > 0 && (
            <span className="ml-2 text-sm font-normal text-mr-muted">({followers.length} shown)</span>
          )}
        </h2>

        {followers.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-4xl mb-3">👥</div>
            <p className="font-semibold text-[0.9375rem] mb-2">No followers yet</p>
            <p className="text-[0.9375rem] text-mr-muted leading-relaxed max-w-sm mx-auto">
              Share your profile and upload great music — fans will start following you.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {followers.map((f: any) => (
              <div key={f.id} className="card p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-mr-bg border border-mr-border flex items-center justify-center font-bold text-sm flex-shrink-0"
                    style={{ color: '#9d5cf7' }}>
                    {f.fullName?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-[0.9375rem] text-mr-white leading-snug">{f.fullName || 'Anonymous'}</p>
                    <p className="text-sm text-mr-muted leading-snug">{f.email || ''}</p>
                  </div>
                </div>
                <span className="text-sm text-mr-muted flex-shrink-0">{timeAgo(f.followedAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
