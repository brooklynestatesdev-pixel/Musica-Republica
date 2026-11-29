'use client'

import { SessionProvider } from 'next-auth/react'
import { PlayerProvider } from '@/context/PlayerContext'
import dynamic from 'next/dynamic'

const MiniPlayer = dynamic(() => import('@/components/MiniPlayer'), { ssr: false })
const PlayerSpacer = dynamic(() => import('@/components/PlayerSpacer'), { ssr: false })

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
