'use client'

import { usePlayer } from '@/context/PlayerContext'
import Link from 'next/link'
import { useRef, useState, useEffect } from 'react'
import { formatCurrency } from '@/lib/utils'

declare global {
  interface Window {
    YT: any
    onYouTubeIframeAPIReady: () => void
    __mrYtPlayer: any
  }
}

function formatTime(s: number) {
  if (!s || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

export default function MiniPlayer() {
  const { currentTrack, isPlaying, currentTime, duration, volume, toggle, seek, setVolume, close, syncYtState } = usePlayer()
  const progressRef = useRef<HTMLDivElement>(null)
  const [showVolume, setShowVolume] = useState(false)

  // YouTube IFrame API
  const ytContainerRef = useRef<HTMLDivElement>(null)
  const ytPlayerRef = useRef<any>(null)
  const [ytApiReady, setYtApiReady] = useState(false)
  const [ytLocalTime, setYtLocalTime] = useState(0)
  const [ytLocalDuration, setYtLocalDuration] = useState(0)
  const prevYtId = useRef<string | null>(null)

  // Load YouTube IFrame API script once
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.YT?.Player) { setYtApiReady(true); return }
    const orig = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      setYtApiReady(true)
      orig?.()
    }
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const s = document.createElement('script')
      s.src = 'https://www.youtube.com/iframe_api'
      document.body.appendChild(s)
    }
  }, [])

  // Create / destroy YouTube player when track changes
  useEffect(() => {
    const ytId = currentTrack?.youtubeId
    if (!ytId) {
      if (ytPlayerRef.current) {
        try { ytPlayerRef.current.destroy() } catch (e) {}
        ytPlayerRef.current = null
        window.__mrYtPlayer = null
      }
      prevYtId.current = null
      setYtLocalTime(0)
      setYtLocalDuration(0)
      return
    }
    if (!ytApiReady) return
    if (ytId === prevYtId.current) return

    prevYtId.current = ytId
    if (ytPlayerRef.current) {
      try { ytPlayerRef.current.destroy() } catch (e) {}
      ytPlayerRef.current = null
    }
    if (!ytContainerRef.current) return

    const el = document.createElement('div')
    ytContainerRef.current.innerHTML = ''
    ytContainerRef.current.appendChild(el)

    ytPlayerRef.current = new window.YT.Player(el, {
      videoId: ytId,
      width: 2,
      height: 2,
      playerVars: { autoplay: 1, controls: 0, rel: 0, modestbranding: 1, playsinline: 1 },
      events: {
        onStateChange: (e: any) => {
          syncYtState(e.data === 1)
        },
      },
    })
    window.__mrYtPlayer = ytPlayerRef.current
  }, [currentTrack?.youtubeId, ytApiReady, syncYtState])

  // Poll YouTube playback time
  useEffect(() => {
    if (!currentTrack?.youtubeId) return
    const interval = setInterval(() => {
      if (!ytPlayerRef.current) return
      try {
        setYtLocalTime(ytPlayerRef.current.getCurrentTime?.() ?? 0)
        setYtLocalDuration(ytPlayerRef.current.getDuration?.() ?? 0)
      } catch (e) {}
    }, 500)
    return () => clearInterval(interval)
  }, [currentTrack?.youtubeId])

  if (!currentTrack) return null

  const isYT = !!currentTrack.youtubeId
  const displayTime = isYT ? ytLocalTime : currentTime
  const displayDuration = isYT ? ytLocalDuration : duration
  const progress = displayDuration > 0 ? (displayTime / displayDuration) * 100 : 0

  function handleProgressClick(e: React.MouseEvent<HTMLDivElement>) {
    const bar = progressRef.current
    if (!bar) return
    const rect = bar.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    if (isYT && ytPlayerRef.current) {
      const seekTo = Math.max(0, ratio * ytLocalDuration)
      try { ytPlayerRef.current.seekTo?.(seekTo, true) } catch (e) {}
      setYtLocalTime(seekTo)
      return
    }
    if (!duration) return
    seek(Math.max(0, Math.min(duration, ratio * duration)))
  }

  function handleProgressKeyDown(e: React.KeyboardEvent) {
    if (isYT && ytPlayerRef.current) {
      if (e.key === 'ArrowRight') {
        const t = Math.min(ytLocalDuration, ytLocalTime + 5)
        try { ytPlayerRef.current.seekTo?.(t, true) } catch (e2) {}
        setYtLocalTime(t)
      }
      if (e.key === 'ArrowLeft') {
        const t = Math.max(0, ytLocalTime - 5)
        try { ytPlayerRef.current.seekTo?.(t, true) } catch (e2) {}
        setYtLocalTime(t)
      }
      return
    }
    if (e.key === 'ArrowRight') seek(Math.min(duration, currentTime + 5))
    if (e.key === 'ArrowLeft') seek(Math.max(0, currentTime - 5))
  }

  return (
    <>
      {/* Hidden YouTube iframe container — tiny off-screen element */}
      <div
        ref={ytContainerRef}
        aria-hidden
        style={{ position: 'fixed', bottom: -4, right: -4, width: 2, height: 2, opacity: 0.01, overflow: 'hidden', pointerEvents: 'none', zIndex: -1 }}
      />

      <div
        className="fixed bottom-0 left-0 right-0 z-50 select-none"
        style={{
          background: 'rgba(7,9,26,0.97)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: '1px solid #1e2445',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.6)',
        }}
      >
        {/* Progress bar */}
        <div
          ref={progressRef}
          className="w-full h-1 cursor-pointer group relative"
          style={{ background: '#1e2445' }}
          onClick={handleProgressClick}
          onKeyDown={handleProgressKeyDown}
          role="slider"
          aria-label="Playback progress"
          aria-valuenow={displayTime}
          aria-valuemin={0}
          aria-valuemax={displayDuration}
          tabIndex={0}
        >
          <div
            className="h-full transition-all duration-100"
            style={{ width: `${progress}%`, background: isYT ? 'linear-gradient(90deg,#e91e8c,#7c3aed)' : 'linear-gradient(90deg,#1a2a6c,#7c3aed)' }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ left: `${progress}%`, marginLeft: '-6px', background: isYT ? '#e91e8c' : '#7c3aed', boxShadow: isYT ? '0 0 8px rgba(233,30,140,0.8)' : '0 0 8px rgba(124,58,237,0.8)' }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 flex items-center gap-4 h-[4.25rem]">

          {/* Track info */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0" style={{ background: '#1e2445' }}>
              {isYT ? (
                <img
                  src={`https://img.youtube.com/vi/${currentTrack.youtubeId}/mqdefault.jpg`}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover"
                />
              ) : currentTrack.coverUrl ? (
                <img src={currentTrack.coverUrl} alt={currentTrack.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-mr-purple">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                  </svg>
                </div>
              )}
            </div>
            <div className="min-w-0">
              {isYT ? (
                <a
                  href={`https://www.youtube.com/watch?v=${currentTrack.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[0.9375rem] font-semibold text-mr-white hover:text-mr-purple-lt truncate block transition-colors leading-snug"
                >
                  {currentTrack.title}
                </a>
              ) : (
                <Link href={`/track/${currentTrack.id}`} className="text-[0.9375rem] font-semibold text-mr-white hover:text-mr-purple-lt truncate block transition-colors leading-snug">
                  {currentTrack.title}
                </Link>
              )}
              {isYT ? (
                <span className="text-sm text-mr-muted truncate block leading-snug">{currentTrack.artistName}</span>
              ) : (
                <Link href={`/artist/${currentTrack.artistSlug}`} className="text-sm text-mr-muted hover:text-mr-white truncate block transition-colors leading-snug">
                  {currentTrack.artistName}
                </Link>
              )}
            </div>
            {isYT && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: 'rgba(233,30,140,0.12)', color: '#e91e8c', border: '1px solid rgba(233,30,140,0.25)' }}>
                <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V9a8.27 8.27 0 0 0 4.83 1.54V7.1a4.85 4.85 0 0 1-1.06-.41z"/></svg>
                Streaming
              </span>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="text-sm tabular-nums hidden sm:block" style={{ color: '#6b7280' }}>
              {formatTime(displayTime)} / {formatTime(displayDuration)}
            </span>

            <button
              onClick={() => toggle()}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95"
              style={{
                background: isYT ? 'linear-gradient(135deg,#e91e8c,#7c3aed)' : 'linear-gradient(135deg,#1a2a6c,#7c3aed)',
                boxShadow: isYT ? '0 0 16px rgba(233,30,140,0.4)' : '0 0 16px rgba(124,58,237,0.4)',
              }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                  <rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="white" style={{ marginLeft: 2 }}>
                  <path d="M5 3l14 9-14 9V3z" />
                </svg>
              )}
            </button>

            <div className="relative hidden md:flex items-center">
              <button
                onClick={() => setShowVolume(v => !v)}
                className="p-2 text-mr-muted hover:text-mr-white transition-colors"
                aria-label="Volume"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                  {volume === 0
                    ? <><path d="M11 5L6 9H2v6h4l5 4V5z" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" /></>
                    : volume < 0.5
                    ? <><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /></>
                    : <><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /></>
                  }
                </svg>
              </button>
              {showVolume && (
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 card p-3 shadow-xl">
                  <input
                    type="range" min="0" max="1" step="0.02" value={volume}
                    onChange={e => setVolume(parseFloat(e.target.value))}
                    className="w-20 cursor-pointer"
                    style={{ accentColor: isYT ? '#e91e8c' : '#7c3aed' }}
                  />
                </div>
              )}
            </div>

            {!isYT && currentTrack.priceCents > 0 && (
              <Link
                href={`/track/${currentTrack.id}`}
                className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#ea580c,#f59e0b)', color: '#fff' }}
              >
                {formatCurrency(currentTrack.priceCents)}
              </Link>
            )}

            <button
              onClick={close}
              className="p-2 text-mr-muted hover:text-mr-white transition-colors"
              aria-label="Close player"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
