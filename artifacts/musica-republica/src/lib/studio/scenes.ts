import type { StudioSpec } from './types'

// Common, time-driven scene code for browser preview and native Skia rendering.
// No network media, wall-clock randomness, ctx.filter, or user-controlled HTML.
export function drawStudioFrame(
  ctx: CanvasRenderingContext2D, width: number, height: number, t: number,
  energy: number, spec: StudioSpec, title: string, artist: string,
) {
  const w = width, h = height, mid = w / 2, horizon = h * 0.52
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#07091a'); bg.addColorStop(1, spec.scene === 'road' ? '#401b42' : '#15102f')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h)
  const pulse = Math.max(0, Math.min(1, energy))
  const accent = spec.color
  if (spec.scene === 'city') {
    for (let i = 0; i < 28; i++) {
      const bw = w / 18, x = (i * bw - t * 14 + w * 4) % (w + bw) - bw
      const bh = h * (0.12 + ((i * 37 + spec.seed) % 80) / 230)
      ctx.fillStyle = i % 2 ? '#13152e' : '#1c193d'
      ctx.fillRect(x, horizon - bh, bw - 3, bh + h)
      ctx.fillStyle = accent; ctx.globalAlpha = 0.3 + pulse * 0.6
      for (let y = horizon - bh + 10; y < horizon; y += 18) {
        for (let j = 5; j < bw - 5; j += 12) {
          if ((Math.floor(y) + j + i) % 3) ctx.fillRect(x + j, y, 4, 7)
        }
      }
      ctx.globalAlpha = 1
    }
  } else if (spec.scene === 'road') {
    const radius = Math.min(w, h) * (0.16 + pulse * 0.025)
    const sun = ctx.createLinearGradient(0, horizon - radius * 2, 0, horizon)
    sun.addColorStop(0, '#ffcf70'); sun.addColorStop(1, accent)
    ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(mid, horizon - radius, radius, 0, Math.PI * 2); ctx.fill()
  }
  ctx.strokeStyle = accent; ctx.globalAlpha = 0.2 + pulse * 0.4; ctx.lineWidth = 1.5
  if (spec.scene !== 'rings') {
    for (let i = -12; i <= 12; i++) {
      ctx.beginPath(); ctx.moveTo(mid, horizon); ctx.lineTo(mid + i * w / 7, h); ctx.stroke()
    }
    for (let i = 0; i < 12; i++) {
      const y = horizon + ((i * h * 0.045 + t * 55) % (h - horizon))
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
    }
  }
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 100; i++) {
    const x = ((i * 179 + spec.seed) % 997) / 997 * w
    const y = (((i * 347 + spec.seed) % 991) / 991 * h - t * (10 + i % 30) + h * 20) % h
    const size = 2 + i % 3 + pulse * 3
    ctx.globalAlpha = 0.15 + pulse * 0.35
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill()
  }
  if (spec.scene === 'rings') {
    for (let i = 0; i < 8; i++) {
      ctx.globalAlpha = 0.7 - i * 0.07; ctx.lineWidth = 2 + pulse * 3
      ctx.beginPath(); ctx.arc(mid, h * 0.48, Math.min(w, h) * (0.1 + i * 0.035) + pulse * 22, 0, Math.PI * 2); ctx.stroke()
    }
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
  const shade = ctx.createLinearGradient(0, 0, 0, h * 0.3)
  shade.addColorStop(0, '#07091ae0'); shade.addColorStop(1, '#07091a00')
  ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h * 0.3)
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'
  ctx.font = `bold ${Math.min(w * 0.055, 52)}px sans-serif`
  ctx.fillText(title, mid, h * 0.12, w - 48)
  ctx.font = `${Math.min(w * 0.032, 26)}px sans-serif`
  ctx.fillText(artist, mid, h * 0.18, w - 48)
  ctx.fillStyle = '#d4d0e8'; ctx.font = `${Math.min(w * 0.022, 18)}px sans-serif`
  ctx.fillText('MUSICA REPUBLICA', mid, h * 0.94, w - 48)
}
