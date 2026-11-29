'use client'

// AUDIT: P18 audio preview system
// 1. preview_url column: Added via migration (P18). When null, fileUrl is used as preview with time cap.
// 2. previewUrl is passed via PlayerTrack.fileUrl (same file, time cap enforced in PlayerContext).
// 3. HTML5 <audio> is in PlayerContext with preload="metadata" — durations load correctly.
// 4. CORS: audio served from /uploads/ (same origin) — no CORS issues.
// 5. preload="metadata" IS present in PlayerContext audio element — prevents 0:00 display.
// 6. Preview is a time-capped slice of the full file (enforced in PlayerContext timeupdate handler).

import { usePlayer, PlayerTrack } from '@/context/PlayerContext'
import { useRef } from 'react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

function formatTime(s: number) {
  if (!s || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

interface AudioPlayerProps {
  track: PlayerTrack
  large?: boolean
  fullPlayback?: boolean
}

export default function AudioPlayer({ track, large = false, fullPlayback = false }: AudioPlayerProps) {
  const {
    currentTrack, isPlaying, currentTime, duration,
    toggle, play, seek, isPreviewEnded, previewEndedTrackId, endedTrackId, clearPreviewEnded,
    isError, errorTrackId,
  } = usePlayer()
  const progressRef = useRef<HTMLDivElement>(null)

  const isActive = currentTrack?.id === track.id
  const hasError = isError && errorTrackId === track.id
  const activeTime = isActive ? currentTime : 0
  const capSeconds = track.previewCapSeconds
  const activeDuration = isActive
    ? (capSeconds && !track.isDemo && !track.isPurchased && !track.isPublicPromo ? Math.min(duration, capSeconds) : duration)
    : 0
  const activeProgress = activeDuration > 0 ? (activeTime / activeDuration) * 100 : 0
  const activelyPlaying = isActive && isPlaying
  const previewEnded = isPreviewEnded && previewEndedTrackId === track.id
  const fullTrackEnded = fullPlayback && endedTrackId === track.id
  const playbackEnded = previewEnded || fullTrackEnded

  function handleProgressClick(e: React.MouseEvent<HTMLDivElement>) {
    const bar = progressRef.current
    if (!bar) return
    const rect = bar.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    if (isActive && activeDuration) {
      seek(Math.max(0, Math.min(activeDuration, ratio * activeDuration)))
    } else {
      toggle(track)
    }
  }

  function handleReplay() {
    clearPreviewEnded()
    if (fullPlayback) {
      play(track)
      return
    }
    seek(0)
    toggle(track)
  }

  if (hasError) {
    return (
      <div className="flex flex-wrap items-center gap-3 py-3" role="alert">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(225,29,72,0.12)', border: '1px solid rgba(225,29,72,0.25)' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fb7185" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: '#fb7185' }}>Audio unavailable</p>
          <p className="text-xs mt-0.5" style={{ color: 'rgba(251,113,133,0.8)' }}>The audio could not start. Check your connection and try again.</p>
        </div>
        <button type="button" onClick={() => toggle(track)} className="btn-secondary ml-auto w-auto px-4 py-2 text-sm">Try again</button>
      </div>
    )
  }

  return (
    <div
      className={`flex flex-col gap-3 ${large ? 'w-full' : 'w-full'}`}
      aria-label={`${fullPlayback ? 'Full-track player' : 'Preview player'} for ${track.title}`}
    >
      {/* Play / pause + progress */}
      <div className="flex items-center gap-4">
        {/* Button */}
        <button
          onClick={() => playbackEnded ? handleReplay() : toggle(track)}
          className={`flex-shrink-0 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 ${large ? 'w-14 h-14' : 'w-10 h-10'}`}
          style={{
            background: activelyPlaying
              ? 'linear-gradient(135deg,#7c3aed,#2563eb)'
              : previewEnded
              ? 'linear-gradient(135deg,#374151,#4b5563)'
              : 'linear-gradient(135deg,#1a2a6c,#7c3aed)',
            boxShadow: isActive && !previewEnded ? '0 0 24px rgba(124,58,237,0.5)' : '0 0 12px rgba(124,58,237,0.25)',
          }}
          aria-label={activelyPlaying ? (fullPlayback ? `Pause ${track.title}` : 'Pause preview') : playbackEnded ? (fullPlayback ? `Replay ${track.title}` : 'Replay preview') : (fullPlayback ? `Play ${track.title}` : 'Play preview')}
        >
          {playbackEnded ? (
            // Replay icon
            <svg width={large ? 18 : 14} height={large ? 18 : 14} viewBox="0 0 24 24" fill="white">
              <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
            </svg>
          ) : activelyPlaying ? (
            <svg width={large ? 18 : 14} height={large ? 18 : 14} viewBox="0 0 24 24" fill="white">
              <rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg width={large ? 18 : 14} height={large ? 18 : 14} viewBox="0 0 24 24" fill="white" style={{ marginLeft: 2 }}>
              <path d="M5 3l14 9-14 9V3z" />
            </svg>
          )}
        </button>

        {/* Progress bar */}
        <div className="flex-1 flex flex-col gap-1.5">
          <div
            ref={progressRef}
            className="relative h-1.5 rounded-full cursor-pointer group"
            style={{ background: '#1e2445' }}
            onClick={handleProgressClick}
            role="slider"
            aria-label={fullPlayback ? 'Track progress' : 'Preview progress'}
            aria-valuenow={Math.round(activeTime)}
            aria-valuemin={0}
            aria-valuemax={Math.round(activeDuration)}
            tabIndex={0}
            onKeyDown={e => {
              if (!isActive) return
              if (e.key === 'ArrowRight') seek(Math.min(activeDuration, activeTime + 5))
              if (e.key === 'ArrowLeft') seek(Math.max(0, activeTime - 5))
            }}
          >
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${activeProgress}%`,
                background: playbackEnded
                  ? '#6b7280'
                  : 'linear-gradient(90deg,#1a2a6c,#7c3aed)',
              }}
            />
            {isActive && !playbackEnded && (
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `${activeProgress}%`, marginLeft: '-7px', background: '#7c3aed', boxShadow: '0 0 8px rgba(124,58,237,0.8)', zIndex: 2 }}
              />
            )}
          </div>

          {/* Time */}
          <div className="flex justify-between text-xs tabular-nums" style={{ color: '#6b7280' }}>
            <span>{formatTime(activeTime)}</span>
            <span>
              {activeDuration > 0
                ? formatTime(activeDuration)
                : capSeconds && !track.isDemo && !track.isPurchased && !track.isPublicPromo
                ? `${capSeconds}s preview`
                : '--:--'}
            </span>
          </div>
        </div>
      </div>

      {/* Waveform bars — animated when playing */}
      {isActive && !previewEnded && (
        <div className="flex items-end gap-0.5 h-5">
          {Array.from({ length: 28 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-sm"
              style={{
                background: activelyPlaying ? 'linear-gradient(to top,#1a2a6c,#7c3aed)' : '#1e2445',
                height: activelyPlaying
                  ? `${20 + Math.sin(i * 0.8 + Date.now() / 200) * 14}%`
                  : `${30 + Math.sin(i * 0.5) * 20}%`,
                transition: 'height 0.15s ease',
              }}
            />
          ))}
        </div>
      )}

      {/* Preview ended — Purchase CTA */}
      {previewEnded && !fullPlayback && (
        <div
          className="mt-1 rounded-xl p-4 flex flex-col gap-3"
          style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(26,42,108,0.18))',
            border: '1px solid rgba(124,58,237,0.3)',
          }}
        >
          <p className="text-sm font-semibold text-mr-white m-0">
            You&apos;ve heard the preview.
          </p>
          <div className="flex gap-2 flex-wrap">
            <Link
              href={`/track/${track.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold text-white transition-all hover:scale-105"
              style={{
                background: 'linear-gradient(135deg,#7c3aed,#2563eb)',
                boxShadow: '0 4px 16px rgba(124,58,237,0.4)',
                textDecoration: 'none',
              }}
            >
              View Track Details
              {track.priceCents > 0 && (
                <span style={{ opacity: 0.85 }}>— {formatCurrency(track.priceCents, track.currency)}</span>
              )}
            </Link>
            <button
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:scale-105"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: 'rgba(255,255,255,0.7)',
                cursor: 'pointer',
              }}
            >
              Replay Preview
            </button>
          </div>
        </div>
      )}
      {fullTrackEnded && <p className="text-sm text-mr-muted" role="status">Track finished. Replay to listen again.</p>}
    </div>
  )
}
