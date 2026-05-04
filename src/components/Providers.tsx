'use client'

import { SessionProvider } from 'next-auth/react'
import { PlayerProvider } from '@/context/PlayerContext'
import MiniPlayer from '@/components/MiniPlayer'
import PlayerSpacer from '@/components/PlayerSpacer'

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <PlayerProvider>
        {children}
        <PlayerSpacer />
        <MiniPlayer />
      </PlayerProvider>
    </SessionProvider>
  )
}
