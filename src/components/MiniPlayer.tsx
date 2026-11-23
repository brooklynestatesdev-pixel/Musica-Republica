'use client'

import { usePlayer } from '@/context/PlayerContext'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { formatCurrency } from '@/lib/utils'

function formatTime(s: number) {
  if (!s || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

export default function MiniPlayer() {
  const { currentTrack, isPlaying, currentTime, duration, volume, toggle, seek, setVolume, close, isError, errorTrackId, endedTrackId } = usePlayer()
  const progressRef = useRef<HTMLDivElement>(null)
  const [showVolume, setShowVolume] = useState(false)

  if (!currentTrack) return null

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0
  const isCurated = currentTrack.priceCents === 0 && !currentTrack.artistSlug.includes('/')
  const isEnded = endedTrackId === currentTrack.id

  function handleProgressClick(e: React.MouseEvent<HTMLDivElement>) {
    const bar = progressRef.current
    if (!bar || !duration) return
    const rect = bar.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    seek(Math.max(0, Math.min(duration, ratio * duration)))
  }

  function handleProgressKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowRight') seek(Math.min(duration, currentTime + 5))
    if (e.key === 'ArrowLeft') seek(Math.max(0, currentTime - 5))
  }

  return (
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
        aria-valuenow={currentTime}
        aria-valuemin={0}
        aria-valuemax={duration}
        tabIndex={0}
      >
        <div
          className="h-full transition-all duration-100"
          style={{ width: `${progress}%`, background: 'linear-gradient(90deg,#1a2a6c,#7c3aed)' }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ left: `${progress}%`, marginLeft: '-6px', background: '#7c3aed', boxShadow: '0 0 8px rgba(124,58,237,0.8)' }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 flex items-center gap-4 h-[4.25rem]">

        {/* Track info */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0" style={{ background: '#1e2445' }}>
            {currentTrack.coverUrl ? (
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
            {isCurated ? (
              <span className="text-[0.9375rem] font-semibold text-mr-white truncate block leading-snug">{currentTrack.title}</span>
            ) : (
              <Link href={`/track/${currentTrack.id}`} className="text-[0.9375rem] font-semibold text-mr-white hover:text-mr-purple-lt truncate block transition-colors leading-snug">
                {currentTrack.title}
              </Link>
            )}
            {isCurated ? (
              <span className="text-sm text-mr-muted truncate block leading-snug">{currentTrack.artistName}</span>
            ) : (
              <Link href={`/artist/${currentTrack.artistSlug}`} className="text-sm text-mr-muted hover:text-mr-white truncate block transition-colors leading-snug">
                {currentTrack.artistName}
              </Link>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-sm tabular-nums hidden sm:block" style={{ color: '#6b7280' }}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          {isError && errorTrackId === currentTrack?.id ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(225,29,72,0.15)', border: '1px solid rgba(225,29,72,0.3)', color: '#fb7185' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              File unavailable
            </div>
          ) : (
            <button
              onClick={() => toggle()}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 0 16px rgba(124,58,237,0.4)' }}
              aria-label={isPlaying ? 'Pause' : isEnded ? 'Replay' : 'Play'}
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
          )}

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
                  style={{ accentColor: '#7c3aed' }}
                />
              </div>
            )}
          </div>

          {!isCurated && currentTrack.priceCents > 0 && (
            <Link
              href={`/track/${currentTrack.id}`}
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg,#ea580c,#f59e0b)', color: '#fff' }}
            >
              {formatCurrency(currentTrack.priceCents, currentTrack.currency)}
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
  )
}
