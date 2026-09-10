'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { trackEvent } from '@/lib/analytics'

interface Props {
  artistId: string
  artistSlug: string
}

export default function FollowButton({ artistId, artistSlug }: Props) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [following, setFollowing] = useState(false)
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    fetch(`/api/follow?artistId=${artistId}`)
      .then(r => r.json())
      .then(d => {
        setFollowing(d.isFollowing ?? false)
        setCount(d.followerCount ?? 0)
        setReady(true)
      })
      .catch(() => setReady(true))
  }, [artistId])

  async function toggle() {
    if (status === 'loading') return
    if (!session) {
      router.push(`/login?callbackUrl=/artist/${artistSlug}`)
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ artistId }),
      })
      const data = await res.json()
      if (res.ok) {
        setFollowing(data.following)
        setCount(data.followerCount)
        trackEvent('artist_follow_changed', {
          action: data.following ? 'follow' : 'unfollow',
          location: 'artist_profile',
        })
      } else if (data.loginRequired) {
        router.push(`/login?callbackUrl=/artist/${artistSlug}`)
      }
    } finally {
      setLoading(false)
    }
  }

  if (!ready) {
    return (
      <div className="h-10 w-28 rounded-xl animate-pulse" style={{ background: 'rgba(157,92,247,0.12)' }} />
    )
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={toggle}
        disabled={loading}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 disabled:opacity-60"
        style={following
          ? { background: 'rgba(157,92,247,0.1)', color: '#c4b5fd', border: '1px solid rgba(157,92,247,0.3)' }
          : { background: 'rgba(157,92,247,0.85)', color: '#fff', border: '1px solid transparent', boxShadow: '0 0 14px rgba(157,92,247,0.25)' }
        }
      >
        {loading ? (
          <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : following ? (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
          </svg>
        ) : (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        )}
        {following ? 'Following' : 'Follow'}
      </button>
      {count > 0 && (
        <span className="text-sm text-mr-muted">
          {count.toLocaleString()} follower{count !== 1 ? 's' : ''}
        </span>
      )}
    </div>
  )
}
