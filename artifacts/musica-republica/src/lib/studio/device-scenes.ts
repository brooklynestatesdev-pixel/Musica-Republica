import { drawStudioFrame } from './scenes'
import { drawCartoonScene } from './cartoon-scene'
import { drawCartoonSequence } from './cartoon-sequence'
import { DEFAULT_VISUAL_OPTIONS, lyricAtTime, type StudioArtwork, type StudioVisualOptions } from './visual-options'
import type { StudioSpec } from './types'

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const rows: string[] = []
  let row = ''
  for (const word of text.split(/\s+/)) {
    const candidate = row ? `${row} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth) { row = candidate; continue }
    if (row) { rows.push(row); row = '' }
    // Never crop a long unbroken word, URL or non-space-separated script.
    for (const character of word) {
      if (row && ctx.measureText(row + character).width > maxWidth) { rows.push(row); row = '' }
      row += character
    }
  }
  if (row) rows.push(row)
  return rows
}

function drawLyrics(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, duration: number, options: StudioVisualOptions, accent: string) {
  const line = lyricAtTime(options.lyrics, time, duration)
  if (!line) return
  const maxWidth = w * 0.8, maxHeight = h * 0.24
  const minFont = Math.max(8, Math.min(w, h) * 0.02)
  let font = Math.min(64, w * 0.075, h * 0.1)
  let rows: string[] = []
  do {
    ctx.font = `bold ${font}px sans-serif`
    rows = wrapText(ctx, line.text, maxWidth)
    if (rows.length * font * 1.25 <= maxHeight || font <= minFont) break
    font = Math.max(minFont, font - 1)
  } while (true)
  const padding = Math.min(w, h) * 0.025
  const rowHeight = font * 1.25, height = rows.length * rowHeight
  const center = h * (options.mode === 'cartoon' ? 0.79 : 0.64)
  const entrance = Math.min(1, line.progress / 0.12)
  const y = center - height / 2 + (1 - entrance) * h * 0.018
  ctx.save()
  ctx.globalAlpha = 0.5 + entrance * 0.5
  ctx.fillStyle = 'rgba(7,9,26,0.82)'
  ctx.beginPath()
  ctx.roundRect(w * 0.075, y - padding, w * 0.85, height + padding * 2, Math.min(w, h) * 0.018)
  ctx.fill()
  ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff8ef'
  rows.forEach((row, index) => ctx.fillText(row, w / 2, y + index * rowHeight, maxWidth))
  ctx.fillStyle = accent
  ctx.fillRect(w * 0.25, y + height + padding * 0.56, w * 0.5 * line.progress, Math.max(1, h * 0.003))
  ctx.restore()
}

export function drawDeviceFrame(
  ctx: CanvasRenderingContext2D, width: number, height: number, time: number,
  energy: number, spec: StudioSpec, title: string, artist: string,
  visuals: StudioVisualOptions = DEFAULT_VISUAL_OPTIONS, artwork?: StudioArtwork, duration = 15,
) {
  if (visuals.mode === 'motion') {
    drawStudioFrame(ctx, width, height, time, energy, spec, title, artist)
    return
  }
  const w = width, h = height, pulse = Math.max(0, Math.min(1, energy))
  ctx.save()
  try {
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
    ctx.textBaseline = 'alphabetic'
    if (visuals.mode === 'cartoon') {
      if (visuals.cartoonPlan) drawCartoonSequence(ctx, w, h, time, pulse, spec, visuals.cartoonPlan, duration)
      else drawCartoonScene(ctx, w, h, time, pulse, spec, visuals.cartoonScene, visuals.cartoonDirection)
    } else {
      const bg = ctx.createLinearGradient(0, 0, w, h)
      bg.addColorStop(0, '#161126'); bg.addColorStop(1, spec.color)
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h)
      if (artwork && artwork.image.width > 0 && artwork.image.height > 0) {
        const zoom = 1.06 + 0.025 * Math.sin(time * 0.3)
        const scale = Math.max(w / artwork.width, h / artwork.height) * zoom
        const iw = artwork.width * scale, ih = artwork.height * scale
        ctx.drawImage(artwork.image, (w - iw) / 2 + Math.sin(time * 0.2) * (iw - w) * 0.18, (h - ih) / 2, iw, ih)
      }
      ctx.fillStyle = 'rgba(7,9,26,0.36)'; ctx.fillRect(0, 0, w, h)
      // A restrained audio-responsive border keeps artwork recognisable.
      ctx.strokeStyle = spec.color; ctx.lineWidth = Math.max(2, Math.min(w, h) * (0.004 + pulse * 0.006))
      ctx.strokeRect(w * 0.035, h * 0.035, w * 0.93, h * 0.93)
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
    const shade = ctx.createLinearGradient(0, 0, 0, h * 0.27)
    shade.addColorStop(0, 'rgba(7,9,26,0.85)'); shade.addColorStop(1, 'rgba(7,9,26,0)')
    ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h * 0.27)
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#ffffff'
    ctx.font = `bold ${Math.min(w * 0.055, 52)}px sans-serif`
    ctx.fillText(title, w / 2, h * 0.12, w * 0.9)
    ctx.font = `${Math.min(w * 0.032, 26)}px sans-serif`
    ctx.fillText(artist, w / 2, h * 0.18, w * 0.9)
    drawLyrics(ctx, w, h, time, duration, visuals, spec.color)
    ctx.fillStyle = '#e9dfef'; ctx.font = `${Math.min(w * 0.022, 18)}px sans-serif`
    ctx.fillText('MUSICA REPUBLICA', w / 2, h * 0.94, w * 0.9)
  } finally { ctx.restore() }
}
