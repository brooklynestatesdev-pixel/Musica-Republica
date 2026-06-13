'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const d = Math.floor(diff / 86400000)
  if (d === 0) return 'Today'
  if (d === 1) return 'Yesterday'
  if (d < 30) return `${d} days ago`
  const mo = Math.floor(d / 30)
  if (mo < 12) return `${mo} month${mo > 1 ? 's' : ''} ago`
  return `${Math.floor(mo / 12)} year${Math.floor(mo / 12) > 1 ? 's' : ''} ago`
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState('')
  const [followerCount, setFollowerCount] = useState(0)

  useEffect(() => {
    Promise.all([
      fetch('/api/announcements').then(r => r.json()),
      fetch('/api/artist/me').then(r => r.json()),
    ]).then(([ann, me]) => {
      setAnnouncements(Array.isArray(ann) ? ann : [])
      setFollowerCount(me?.stats?.followerCount ?? 0)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  async function post() {
    if (!content.trim()) return
    setPosting(true)
    setError('')
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed to post'); return }
      setAnnouncements(prev => [data.announcement, ...prev])
      setContent('')
    } catch {
      setError('Failed to post announcement')
    } finally {
      setPosting(false)
    }
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl mb-6 px-6 pt-8 pb-7"
        style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
        <div className="relative z-10">
          <h1 className="font-display font-bold text-2xl md:text-3xl text-mr-white mb-0.5">Announcements</h1>
          <p className="text-mr-muted text-sm">Post updates to your {followerCount.toLocaleString()} follower{followerCount !== 1 ? 's' : ''}. They receive an in-app notification instantly.</p>
        </div>
      </div>

      <div className="card p-5 mb-6" style={{ borderColor: 'rgba(157,92,247,0.2)', background: 'rgba(157,92,247,0.03)' }}>
        <label className="text-sm font-medium text-mr-white block mb-2">New announcement</label>
        <textarea
          className="mr-input mb-3"
          rows={3}
          maxLength={500}
          placeholder="Share news, upcoming releases, tour dates, or anything you want your fans to know…"
          value={content}
          onChange={e => setContent(e.target.value)}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-mr-muted">{content.length}/500</span>
          <div className="flex items-center gap-3">
            {followerCount > 0 && (
              <span className="text-xs text-mr-muted">
                Will notify {followerCount.toLocaleString()} follower{followerCount !== 1 ? 's' : ''}
              </span>
            )}
            <button
              onClick={post}
              disabled={posting || !content.trim()}
              className="btn-primary py-2 px-5 w-auto text-sm"
            >
              {posting ? 'Posting…' : 'Post announcement'}
            </button>
          </div>
        </div>
        {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
      </div>

      <div>
        <h2 className="font-display font-bold text-lg mb-4">Past Announcements</h2>
        {loading ? (
          <div className="animate-pulse space-y-3">
            {[1,2].map(i => <div key={i} className="h-20 bg-mr-surface rounded-2xl border border-mr-border" />)}
          </div>
        ) : announcements.length === 0 ? (
          <div className="card p-10 text-center">
            <div className="text-4xl mb-3">📢</div>
            <p className="font-semibold text-[0.9375rem] mb-2">No announcements yet</p>
            <p className="text-sm text-mr-muted">Your past announcements will appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {announcements.map((a: any) => (
              <div key={a.id} className="card p-4">
                <p className="text-[0.9375rem] text-mr-light leading-relaxed mb-2">{a.content}</p>
                <p className="text-xs text-mr-muted">{timeAgo(a.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
