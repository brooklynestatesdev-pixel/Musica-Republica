'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'

interface Notification {
  id: string
  type: string
  message: string
  relatedUrl: string
  isRead: boolean
  createdAt: string
}

export default function NotificationBell() {
  const [notifs, setNotifs] = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  async function load() {
    try {
      const res = await fetch('/api/notifications')
      if (!res.ok) return
      const data = await res.json()
      setNotifs(data.notifications || [])
      setUnread(data.unreadCount || 0)
    } catch {}
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function markAllRead() {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    })
    setNotifs(prev => prev.map(n => ({ ...n, isRead: true })))
    setUnread(0)
  }

  function toggleOpen() {
    setOpen(prev => {
      if (!prev && unread > 0) markAllRead()
      return !prev
    })
  }

  function timeAgo(date: string) {
    const diff = Date.now() - new Date(date).getTime()
    const m = Math.floor(diff / 60000)
    if (m < 1) return 'just now'
    if (m < 60) return `${m}m ago`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}h ago`
    return `${Math.floor(h / 24)}d ago`
  }

  return (
    <div ref={ref} className="relative mb-2">
      <button
        onClick={toggleOpen}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[0.9375rem] transition-colors"
        style={{ color: '#7e8fad' }}
      >
        <span className="w-4 h-4 flex-shrink-0 relative">
          <BellIcon />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full text-[9px] font-bold flex items-center justify-center"
              style={{ background: '#9d5cf7', color: '#fff' }}>
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </span>
        <span>Notifications</span>
        {unread > 0 && (
          <span className="ml-auto text-xs font-semibold px-1.5 py-0.5 rounded-full"
            style={{ background: 'rgba(157,92,247,0.15)', color: '#9d5cf7' }}>
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 w-80 z-50 rounded-xl shadow-xl overflow-hidden"
          style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-mr-border">
            <span className="font-semibold text-sm text-mr-white">Notifications</span>
            {notifs.some(n => n.isRead === false) ? null : (
              <button onClick={markAllRead} className="text-xs text-mr-muted hover:text-mr-purple-lt transition-colors">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-mr-border/50">
            {notifs.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-mr-muted">
                No notifications yet
              </div>
            ) : (
              notifs.map(n => (
                <div key={n.id}
                  className="px-4 py-3 transition-colors hover:bg-white/[0.02]"
                  style={!n.isRead ? { background: 'rgba(157,92,247,0.04)' } : undefined}>
                  <div className="flex gap-2.5">
                    {!n.isRead && (
                      <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: '#9d5cf7' }} />
                    )}
                    <div className={!n.isRead ? '' : 'pl-4'}>
                      <p className="text-sm text-mr-light leading-snug">{n.message}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-mr-muted">{timeAgo(n.createdAt)}</span>
                        {n.relatedUrl && (
                          <Link href={n.relatedUrl} onClick={() => setOpen(false)}
                            className="text-xs text-mr-purple-lt hover:underline">
                            View →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  )
}
