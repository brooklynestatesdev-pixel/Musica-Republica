'use client'

import { createContext, useContext, useRef, useState, useEffect, useCallback } from 'react'

export interface PlayerTrack {
  id: string
  title: string
  artistName: string
  artistSlug: string
  coverUrl: string
  fileUrl: string
  priceCents: number
  isDemo?: boolean
  previewCapSeconds?: number
  isPurchased?: boolean
}

interface PlayerContextValue {
  currentTrack: PlayerTrack | null
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isPreviewEnded: boolean
  previewEndedTrackId: string | null
  play: (track: PlayerTrack) => void
  pause: () => void
  resume: () => void
  toggle: (track?: PlayerTrack) => void
  seek: (time: number) => void
  setVolume: (vol: number) => void
  close: () => void
  clearPreviewEnded: () => void
}

const noop = () => {}

const defaultContext: PlayerContextValue = {
  currentTrack: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.85,
  isPreviewEnded: false,
  previewEndedTrackId: null,
  play: noop,
  pause: noop,
  resume: noop,
  toggle: noop,
  seek: noop,
  setVolume: noop,
  close: noop,
  clearPreviewEnded: noop,
}

const PlayerContext = createContext<PlayerContextValue>(defaultContext)

export function usePlayer() {
  return useContext(PlayerContext)
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [currentTrack, setCurrentTrack] = useState<PlayerTrack | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.85)
  const [isPreviewEnded, setIsPreviewEnded] = useState(false)
  const [previewEndedTrackId, setPreviewEndedTrackId] = useState<string | null>(null)

  // Ref to avoid stale closures in event handlers
  const currentTrackRef = useRef<PlayerTrack | null>(null)
  useEffect(() => {
    currentTrackRef.current = currentTrack
  }, [currentTrack])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onTimeUpdate = () => {
      if (!audio) return
      setCurrentTime(audio.currentTime)

      // Preview cap enforcement — applies to non-demo, non-purchased tracks
      const track = currentTrackRef.current
      if (track && !track.isDemo && !track.isPurchased && track.previewCapSeconds) {
        if (audio.currentTime >= track.previewCapSeconds) {
          audio.pause()
          audio.currentTime = track.previewCapSeconds
          setIsPreviewEnded(true)
          setPreviewEndedTrackId(track.id)
        }
      }
    }

    const onDurationChange = () => setDuration(audio.duration || 0)
    const onEnded = () => setIsPlaying(false)
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('durationchange', onDurationChange)
    audio.addEventListener('loadedmetadata', onDurationChange)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('durationchange', onDurationChange)
      audio.removeEventListener('loadedmetadata', onDurationChange)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
    }
  }, [])

  const play = useCallback((track: PlayerTrack) => {
    const audio = audioRef.current
    if (!audio) return
    if (currentTrackRef.current?.id === track.id) {
      audio.play().catch(console.error)
      return
    }
    // Reset preview state for new track
    setIsPreviewEnded(false)
    setPreviewEndedTrackId(null)
    setCurrentTrack(track)
    setCurrentTime(0)
    setDuration(0)
    audio.src = track.fileUrl
    audio.volume = volume
    audio.play().catch(console.error)
  }, [volume])

  const pause = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  const resume = useCallback(() => {
    audioRef.current?.play().catch(console.error)
  }, [])

  const toggle = useCallback((track?: PlayerTrack) => {
    if (track && track.id !== currentTrackRef.current?.id) {
      play(track)
      return
    }
    if (isPlaying) pause()
    else resume()
  }, [isPlaying, play, pause, resume])

  const seek = useCallback((time: number) => {
    if (!audioRef.current) return
    audioRef.current.currentTime = time
    setCurrentTime(time)
  }, [])

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol)
    if (audioRef.current) audioRef.current.volume = vol
  }, [])

  const close = useCallback(() => {
    audioRef.current?.pause()
    setCurrentTrack(null)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
    setIsPreviewEnded(false)
    setPreviewEndedTrackId(null)
  }, [])

  const clearPreviewEnded = useCallback(() => {
    setIsPreviewEnded(false)
    setPreviewEndedTrackId(null)
  }, [])

  return (
    <PlayerContext.Provider value={{
      currentTrack, isPlaying, currentTime, duration, volume,
      isPreviewEnded, previewEndedTrackId,
      play, pause, resume, toggle, seek, setVolume, close, clearPreviewEnded,
    }}>
      <audio ref={audioRef} preload="metadata" />
      {children}
    </PlayerContext.Provider>
  )
}
