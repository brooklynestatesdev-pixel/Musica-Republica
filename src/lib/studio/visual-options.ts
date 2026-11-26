import { cartoonDirectionError, cartoonPlanError, type CartoonDirection, type CartoonPlan } from './cartoon-direction'

export type StudioVisualMode = 'motion' | 'cartoon' | 'lyrics'
export type CartoonScene = 'stage' | 'city' | 'sunset' | 'forest' | 'beach'
export type StudioVisualOptions = {
  mode: StudioVisualMode
  cartoonScene: CartoonScene
  cartoonDirection?: CartoonDirection
  cartoonPlan?: CartoonPlan
  lyrics: string
}
export type StudioArtwork = {
  image: HTMLCanvasElement
  width: number
  height: number
  name: string
}
export const DEFAULT_VISUAL_OPTIONS: StudioVisualOptions = { mode: 'motion', cartoonScene: 'stage', lyrics: '' }
export const MAX_LYRIC_CHARACTERS = 2000
export const MAX_LYRIC_LINES = 24

export function lyricLines(text: string): string[] {
  return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
}

export function visualOptionsError(options: StudioVisualOptions): string {
  if (!options || !['motion', 'cartoon', 'lyrics'].includes(options.mode)) return 'Choose a supported video style.'
  if (!['stage', 'city', 'sunset', 'forest', 'beach'].includes(options.cartoonScene)) return 'Choose a supported cartoon scene.'
  if (options.mode === 'motion') return ''
  if (options.mode === 'cartoon' && options.cartoonDirection && cartoonDirectionError(options.cartoonDirection)) return cartoonDirectionError(options.cartoonDirection)
  if (options.mode === 'cartoon' && options.cartoonPlan && cartoonPlanError(options.cartoonPlan)) return cartoonPlanError(options.cartoonPlan)
  if (typeof options.lyrics !== 'string' || options.lyrics.length > MAX_LYRIC_CHARACTERS) return 'Lyrics must be 2,000 characters or fewer.'
  const lines = lyricLines(options.lyrics)
  if (options.mode === 'lyrics' && !lines.length) return 'Add your lyrics, with one line per screen, before creating a lyric video.'
  if (lines.length > MAX_LYRIC_LINES) return 'Use at most 24 non-empty lyric lines for this short clip.'
  if (lines.some(line => Array.from(line).length > 120)) return 'Keep each lyric line to 120 characters or fewer; use a new line for the rest.'
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(options.lyrics)) return 'Remove control characters from your lyrics.'
  return ''
}

// Times are relative to the chosen clip, not the original song. This is equal
// line timing, not transcription, beat detection, or word-level karaoke.
export function lyricAtTime(text: string, time: number, duration: number): { text: string; index: number; progress: number } | null {
  const lines = lyricLines(text)
  if (!lines.length || !Number.isFinite(duration) || duration <= 0) return null
  const position = Math.max(0, Math.min(0.999999, time / duration)) * lines.length
  const index = Math.floor(position)
  return { text: lines[index], index, progress: position - index }
}
