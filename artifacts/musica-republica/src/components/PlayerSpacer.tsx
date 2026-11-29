'use client'

import { usePlayer } from '@/context/PlayerContext'

export default function PlayerSpacer() {
  const { currentTrack } = usePlayer()
  if (!currentTrack) return null
  return <div style={{ height: '80px' }} aria-hidden />
}
