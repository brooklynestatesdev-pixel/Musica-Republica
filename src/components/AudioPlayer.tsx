'use client'

import { usePlayer, PlayerTrack } from '@/context/PlayerContext'
import { useRef } from 'react'

function formatTime(s: number) {
  if (!s || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

interface AudioPlayerProps {
  track: PlayerTrack
  large?: boolean
}

export default function AudioPlayer({ track, large = false }: AudioPlayerProps) {
  const { currentTrack, isPlaying, currentTime, duration, toggle, seek } = usePlayer()
  const progressRef = useRef<HTMLDivElement>(null)

  const isActive = currentTrack?.id === track.id
  const activeTime = isActive ? currentTime : 0
  const activeDuration = isActive ? duration : 0
  const activeProgress = activeDuration > 0 ? (activeTime / activeDuration) * 100 : 0
  const activelyPlaying = isActive && isPlaying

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

  return (
    <div className={`flex flex-col gap-3 ${large ? 'w-full' : 'w-full'}`}>
      {/* Play / pause + progress */}
      <div className="flex items-center gap-4">
        {/* Button */}
        <button
          onClick={() => toggle(track)}
          className={`flex-shrink-0 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 ${large ? 'w-14 h-14' : 'w-10 h-10'}`}
          style={{
            background: activelyPlaying
              ? 'linear-gradient(135deg,#7c3aed,#2563eb)'
              : 'linear-gradient(135deg,#1a2a6c,#7c3aed)',
            boxShadow: isActive ? '0 0 24px rgba(124,58,237,0.5)' : '0 0 12px rgba(124,58,237,0.25)',
          }}
          aria-label={activelyPlaying ? 'Pause' : 'Play'}
        >
          {activelyPlaying ? (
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
            aria-label="Progress"
            aria-valuenow={activeTime}
            aria-valuemin={0}
            aria-valuemax={activeDuration}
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
                background: 'linear-gradient(90deg,#1a2a6c,#7c3aed)',
              }}
            />
            {isActive && (
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `${activeProgress}%`, marginLeft: '-7px', background: '#7c3aed', boxShadow: '0 0 8px rgba(124,58,237,0.8)', zIndex: 2 }}
              />
            )}
          </div>

          {/* Time */}
          <div className="flex justify-between text-xs tabular-nums" style={{ color: '#6b7280' }}>
            <span>{formatTime(activeTime)}</span>
            <span>{formatTime(activeDuration)}</span>
          </div>
        </div>
      </div>

      {/* Waveform bars — animated when playing */}
      {isActive && (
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
                animationDuration: activelyPlaying ? `${0.4 + (i % 5) * 0.15}s` : undefined,
                transition: 'height 0.15s ease',
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
