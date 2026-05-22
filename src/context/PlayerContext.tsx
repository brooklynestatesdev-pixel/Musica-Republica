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
  youtubeId?: string
}

interface PlayerContextValue {
  currentTrack: PlayerTrack | null
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  play: (track: PlayerTrack) => void
  pause: () => void
  resume: () => void
  toggle: (track?: PlayerTrack) => void
  seek: (time: number) => void
  setVolume: (vol: number) => void
  close: () => void
  syncYtState: (playing: boolean) => void
}

const noop = () => {}

const defaultContext: PlayerContextValue = {
  currentTrack: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.85,
  play: noop,
  pause: noop,
  resume: noop,
  toggle: noop,
  seek: noop,
  setVolume: noop,
  close: noop,
  syncYtState: noop,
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

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onTimeUpdate = () => setCurrentTime(audio.currentTime)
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

    if (track.youtubeId) {
      audio.pause()
      setCurrentTrack(track)
      setCurrentTime(0)
      setDuration(0)
      setIsPlaying(true)
      return
    }

    if (currentTrack?.id === track.id) {
      audio.play()
      return
    }
    setCurrentTrack(track)
    setCurrentTime(0)
    setDuration(0)
    audio.src = track.fileUrl
    audio.volume = volume
    audio.play().catch(console.error)
  }, [currentTrack, volume])

  const pause = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  const resume = useCallback(() => {
    audioRef.current?.play().catch(console.error)
  }, [])

  const toggle = useCallback((track?: PlayerTrack) => {
    if (track && track.id !== currentTrack?.id) {
      play(track)
      return
    }

    if (currentTrack?.youtubeId) {
      const w = window as any
      if (isPlaying) {
        try { w.__mrYtPlayer?.pauseVideo?.() } catch (e) {}
        setIsPlaying(false)
      } else {
        try { w.__mrYtPlayer?.playVideo?.() } catch (e) {}
        setIsPlaying(true)
      }
      return
    }

    if (isPlaying) pause()
    else resume()
  }, [isPlaying, currentTrack, play, pause, resume])

  const seek = useCallback((time: number) => {
    if (!audioRef.current) return
    audioRef.current.currentTime = time
    setCurrentTime(time)
  }, [])

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol)
    if (audioRef.current) audioRef.current.volume = vol
    const w = window as any
    try { w.__mrYtPlayer?.setVolume?.(Math.round(vol * 100)) } catch (e) {}
  }, [])

  const close = useCallback(() => {
    if (currentTrack?.youtubeId) {
      const w = window as any
      try { w.__mrYtPlayer?.pauseVideo?.() } catch (e) {}
    }
    audioRef.current?.pause()
    setCurrentTrack(null)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
  }, [currentTrack])

  const syncYtState = useCallback((playing: boolean) => {
    setIsPlaying(playing)
  }, [])

  return (
    <PlayerContext.Provider value={{ currentTrack, isPlaying, currentTime, duration, volume, play, pause, resume, toggle, seek, setVolume, close, syncYtState }}>
      <audio ref={audioRef} preload="metadata" />
      {children}
    </PlayerContext.Provider>
  )
}
