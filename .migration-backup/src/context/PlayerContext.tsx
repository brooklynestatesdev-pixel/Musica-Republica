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
  currency?: string
  isDemo?: boolean
  previewCapSeconds?: number
  isPurchased?: boolean
  isPublicPromo?: boolean
}

interface PlayerContextValue {
  currentTrack: PlayerTrack | null
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isPreviewEnded: boolean
  previewEndedTrackId: string | null
  endedTrackId: string | null
  isError: boolean
  errorTrackId: string | null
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
  endedTrackId: null,
  isError: false,
  errorTrackId: null,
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
  const [endedTrackId, setEndedTrackId] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)
  const [errorTrackId, setErrorTrackId] = useState<string | null>(null)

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
      if (track && !track.isDemo && !track.isPurchased && !track.isPublicPromo && track.previewCapSeconds) {
        if (audio.currentTime >= track.previewCapSeconds) {
          audio.pause()
          audio.currentTime = track.previewCapSeconds
          setIsPreviewEnded(true)
          setPreviewEndedTrackId(track.id)
        }
      }
    }

    const onDurationChange = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const onEnded = () => {
      setIsPlaying(false)
      const track = currentTrackRef.current
      if (track) setEndedTrackId(track.id)
      if (track && !track.isDemo && !track.isPurchased && !track.isPublicPromo) {
        setIsPreviewEnded(true); setPreviewEndedTrackId(track.id)
      }
    }
    const onPlay = () => { setIsPlaying(true); setIsError(false) }
    const onPause = () => setIsPlaying(false)
    const onError = () => {
      const track = currentTrackRef.current
      if (track) {
        setErrorTrackId(track.id)
        setIsError(true)
      }
      setIsPlaying(false)
    }

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('durationchange', onDurationChange)
    audio.addEventListener('loadedmetadata', onDurationChange)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('error', onError)

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('durationchange', onDurationChange)
      audio.removeEventListener('loadedmetadata', onDurationChange)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('error', onError)
    }
  }, [])

  const play = useCallback((track: PlayerTrack) => {
    const audio = audioRef.current
    if (!audio) return
    if (currentTrackRef.current?.id === track.id) {
      if (isError && errorTrackId === track.id) {
        audio.pause()
        audio.removeAttribute('src')
        audio.load()
        audio.src = track.fileUrl
      }
      if (audio.ended) {
        audio.currentTime = 0
        setCurrentTime(0)
      }
      setEndedTrackId(null)
      setIsError(false)
      audio.play().catch(() => {
        setIsError(true)
        setErrorTrackId(track.id)
      })
      return
    }
    // Reset state for new track
    setIsPreviewEnded(false)
    setPreviewEndedTrackId(null)
    setEndedTrackId(null)
    setIsError(false)
    setErrorTrackId(null)
    setCurrentTrack(track)
    setCurrentTime(0)
    setDuration(0)
    audio.src = track.fileUrl
    audio.volume = volume
    audio.play().catch(() => {
      setIsError(true)
      setErrorTrackId(track.id)
    })
  }, [volume, isError, errorTrackId])

  const pause = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  const resume = useCallback(() => {
    const audio = audioRef.current
    if (audio?.ended) {
      audio.currentTime = 0
      setCurrentTime(0)
      setEndedTrackId(null)
    }
    audio?.play().catch(() => {
      const track = currentTrackRef.current
      if (track) { setIsError(true); setErrorTrackId(track.id) }
    })
  }, [])

  const toggle = useCallback((track?: PlayerTrack) => {
    if (track && (track.id !== currentTrackRef.current?.id || (isError && errorTrackId === track.id))) {
      play(track)
      return
    }
    if (isPlaying) pause()
    else resume()
  }, [isPlaying, isError, errorTrackId, play, pause, resume])

  const seek = useCallback((time: number) => {
    if (!audioRef.current) return
    audioRef.current.currentTime = time
    if (time < audioRef.current.duration) setEndedTrackId(null)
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
    setEndedTrackId(null)
    setIsError(false)
    setErrorTrackId(null)
  }, [])

  const clearPreviewEnded = useCallback(() => {
    setIsPreviewEnded(false)
    setPreviewEndedTrackId(null)
  }, [])

  return (
    <PlayerContext.Provider value={{
      currentTrack, isPlaying, currentTime, duration, volume,
      isPreviewEnded, previewEndedTrackId, endedTrackId,
      isError, errorTrackId,
      play, pause, resume, toggle, seek, setVolume, close, clearPreviewEnded,
    }}>
      <audio ref={audioRef} preload="metadata" />
      {children}
    </PlayerContext.Provider>
  )
}
