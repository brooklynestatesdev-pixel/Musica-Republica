'use client'

import { usePlayer, PlayerTrack } from '@/context/PlayerContext'

interface PlayButtonProps {
  track: PlayerTrack
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export default function PlayButton({ track, size = 'md', className = '' }: PlayButtonProps) {
  const { currentTrack, isPlaying, toggle } = usePlayer()
  const isActive = currentTrack?.id === track.id
  const isCurrentlyPlaying = isActive && isPlaying

  const sizes = { sm: 'w-8 h-8', md: 'w-11 h-11', lg: 'w-14 h-14' }
  const iconSizes = { sm: 10, md: 14, lg: 18 }

  return (
    <button
      onClick={e => { e.preventDefault(); e.stopPropagation(); toggle(track) }}
      className={`rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 flex-shrink-0 ${sizes[size]} ${className}`}
      style={{
        background: isCurrentlyPlaying
          ? 'linear-gradient(135deg,#7c3aed,#2563eb)'
          : 'linear-gradient(135deg,#1a2a6c,#7c3aed)',
        boxShadow: isActive ? '0 0 20px rgba(124,58,237,0.5)' : '0 0 10px rgba(124,58,237,0.2)',
      }}
      aria-label={isCurrentlyPlaying ? 'Pause' : 'Play'}
    >
      {isCurrentlyPlaying ? (
        <svg width={iconSizes[size]} height={iconSizes[size]} viewBox="0 0 24 24" fill="white">
          <rect x="6" y="4" width="4" height="16" rx="1" />
          <rect x="14" y="4" width="4" height="16" rx="1" />
        </svg>
      ) : (
        <svg width={iconSizes[size]} height={iconSizes[size]} viewBox="0 0 24 24" fill="white" style={{ marginLeft: '10%' }}>
          <path d="M5 3l14 9-14 9V3z" />
        </svg>
      )}
    </button>
  )
}
