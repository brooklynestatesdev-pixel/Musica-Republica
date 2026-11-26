import type { CartoonScene } from './visual-options'
import type { StudioSpec } from './types'

type Point = { x: number; y: number }

function path(ctx: CanvasRenderingContext2D, points: Point[], color: string, width: number, close = false) {
  ctx.beginPath()
  points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y))
  if (close) ctx.closePath()
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, stroke = '#342a3d', lineWidth = 2) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = stroke
  ctx.lineWidth = lineWidth
  ctx.stroke()
}

function drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, scene: CartoonScene, accent: string) {
  const gradient = ctx.createLinearGradient(0, 0, w * 0.2, h)
  if (scene === 'sunset') {
    gradient.addColorStop(0, '#f7b58d')
    gradient.addColorStop(.58, '#df806f')
    gradient.addColorStop(1, '#574b71')
  } else if (scene === 'city') {
    gradient.addColorStop(0, '#344d75')
    gradient.addColorStop(.58, '#676d91')
    gradient.addColorStop(1, '#d18c76')
  } else {
    gradient.addColorStop(0, '#243c56')
    gradient.addColorStop(.66, '#485a72')
    gradient.addColorStop(1, '#ad766f')
  }
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, w, h)

  if (scene === 'sunset') {
    const sunY = h * .56
    ellipse(ctx, w * .76, sunY, Math.min(w, h) * .19, Math.min(w, h) * .19, '#f6d28f', 'rgba(255,245,211,.6)', 1)
    ctx.fillStyle = '#c97970'
    ctx.fillRect(0, sunY + h * .08, w, h)
    for (let i = 0; i < 5; i++) {
      const y = sunY + h * (.11 + i * .055)
      ctx.fillStyle = i % 2 ? '#b46a70' : '#d38270'
      ctx.fillRect(0, y, w, h * .025)
    }
    ctx.fillStyle = '#4d516c'
    ctx.beginPath()
    ctx.moveTo(0, h * .78); ctx.lineTo(w * .18, h * .7); ctx.lineTo(w * .36, h * .79)
    ctx.lineTo(w * .58, h * .68); ctx.lineTo(w * .82, h * .78); ctx.lineTo(w, h * .69)
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill()
  } else if (scene === 'city') {
    const horizon = h * .69
    for (let i = 0; i < 12; i++) {
      const bw = w / 10
      const x = i * bw - (t * 5 % bw)
      const bh = h * (.16 + ((i * 17 + 11) % 7) * .035)
      ctx.fillStyle = i % 2 ? '#404c69' : '#34445f'
      ctx.fillRect(x, horizon - bh, bw + 2, h - horizon + bh)
      ctx.fillStyle = i % 3 === 0 ? '#f3c985' : '#e9a77d'
      for (let row = 0; row < Math.floor(bh / (h * .075)); row++) {
        for (let col = 0; col < 2; col++) {
          if ((i + row + col) % 3 !== 0) ctx.fillRect(x + bw * (.23 + col * .38), horizon - bh + h * .04 + row * h * .075, Math.max(2, w * .008), h * .025)
        }
      }
    }
    ctx.fillStyle = '#6c6073'
    ctx.fillRect(0, horizon, w, h - horizon)
  } else {
    ctx.fillStyle = '#d89a78'
    ctx.fillRect(0, h * .7, w, h * .3)
    ctx.fillStyle = '#30475a'
    ctx.fillRect(0, h * .78, w, h * .22)
    ctx.fillStyle = '#533b50'
    ctx.fillRect(0, h * .18, w * .09, h * .57)
    ctx.fillRect(w * .91, h * .18, w * .09, h * .57)
    ctx.fillStyle = '#f6d28f'
    for (let i = 0; i < 9; i++) {
      const x = w * (.16 + i * .085)
      ellipse(ctx, x, h * .14, Math.max(2, w * .009), Math.max(2, h * .016), '#ffe2a0', 'rgba(255,255,255,.5)', 1)
    }
    ctx.fillStyle = accent
    ctx.globalAlpha = .18
    ctx.beginPath(); ctx.moveTo(w * .18, h * .18); ctx.lineTo(w * .42, h * .18); ctx.lineTo(w * .62, h * .78); ctx.lineTo(w * .38, h * .78); ctx.fill()
    ctx.globalAlpha = 1
  }
}

function drawMusician(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, t: number, energy: number, variant: number) {
  const bob = Math.sin(t * 3.3 + variant * 1.7) * .025 + energy * .018
  const sway = Math.sin(t * 2.2 + variant) * .08
  const skin = variant ? '#9b5d4e' : '#f1bd8a'
  const jacket = variant ? '#e6a05d' : '#4c91a0'
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)
  ctx.translate(0, bob * 250)
  const step = Math.sin(t * 4 + variant) * .13
  path(ctx, [{ x: -30, y: 94 }, { x: -35 + step * 28, y: 150 }, { x: -48 + step * 42, y: 193 }], '#392e45', 18)
  path(ctx, [{ x: 30, y: 94 }, { x: 37 - step * 25, y: 151 }, { x: 52 - step * 36, y: 193 }], '#392e45', 18)
  path(ctx, [{ x: -55 + step * 42, y: 194 }, { x: -27 + step * 42, y: 194 }], '#f2d1a5', 11)
  path(ctx, [{ x: 44 - step * 36, y: 194 }, { x: 72 - step * 36, y: 194 }], '#f2d1a5', 11)
  ctx.save(); ctx.rotate(sway)
  ctx.beginPath()
  ctx.moveTo(-46, -12); ctx.quadraticCurveTo(-61, 2, -53, 91)
  ctx.quadraticCurveTo(0, 113, 53, 91); ctx.quadraticCurveTo(61, 2, 46, -12)
  ctx.closePath(); ctx.fillStyle = jacket; ctx.fill(); ctx.strokeStyle = '#342a3d'; ctx.lineWidth = 5; ctx.stroke()
  path(ctx, [{ x: 0, y: -3 }, { x: 0, y: 87 }], '#f5d19d', 4)
  ellipse(ctx, -14, 27, 3, 3, '#f5d19d', '#f5d19d', 1)
  ellipse(ctx, 14, 27, 3, 3, '#f5d19d', '#f5d19d', 1)
  ellipse(ctx, 0, -57, 42, 46, skin)
  ctx.fillStyle = variant ? '#312a43' : '#493047'
  ctx.beginPath()
  ctx.moveTo(-42, -68); ctx.quadraticCurveTo(-39, -119, 8, -111)
  ctx.quadraticCurveTo(43, -107, 41, -70); ctx.lineTo(18, -82)
  ctx.quadraticCurveTo(-5, -61, -42, -68); ctx.fill()
  ellipse(ctx, -14, -57, 4, 5, '#302941', '#302941', 1)
  ellipse(ctx, 14, -57, 4, 5, '#302941', '#302941', 1)
  ctx.beginPath(); ctx.arc(0, -42, 11, .18, Math.PI - .18); ctx.strokeStyle = '#8e4e4c'; ctx.lineWidth = 3; ctx.stroke()
  ellipse(ctx, -25, -42, 6, 3, '#e9937b', '#e9937b', 1)
  ellipse(ctx, 25, -42, 6, 3, '#e9937b', '#e9937b', 1)
  ctx.restore()

  ctx.save(); ctx.translate(0, 47); ctx.rotate(-.28 + Math.sin(t * 2.5 + variant) * .08)
  path(ctx, [{ x: -45, y: 5 }, { x: -81, y: -32 }, { x: -72, y: -64 }], '#d7a36d', 10)
  ctx.beginPath(); ctx.ellipse(-14, 13, 38, 27, -.2, 0, Math.PI * 2); ctx.fillStyle = '#e5a75f'; ctx.fill(); ctx.strokeStyle = '#342a3d'; ctx.lineWidth = 4; ctx.stroke()
  ellipse(ctx, -10, 12, 10, 10, '#433b50', '#342a3d', 2)
  ctx.fillStyle = '#f0d3a2'; ctx.fillRect(-78, -73, 10, 52); ctx.strokeStyle = '#342a3d'; ctx.lineWidth = 3; ctx.strokeRect(-78, -73, 10, 52)
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-8 + i * 3, -55); ctx.lineTo(-14 + i * 3, 39); ctx.strokeStyle = 'rgba(255,245,220,.8)'; ctx.lineWidth = 1; ctx.stroke()
  }
  ellipse(ctx, -71, -69, 5, 4, '#e5a75f', '#342a3d', 2)
  ctx.restore()
  const strum = Math.sin(t * 8 + variant) * 14
  path(ctx, [{ x: 40, y: 7 }, { x: 26, y: 38 + strum * .3 }, { x: -8, y: 52 + strum }], skin, 13)
  ellipse(ctx, -8, 52 + strum, 8, 8, skin)
  path(ctx, [{ x: -43, y: 12 }, { x: -63, y: -5 }, { x: -74, y: -35 }], skin, 13)
  ellipse(ctx, -74, -35, 8, 8, skin)
  ctx.restore()
}

/** Deterministic, flat-illustrated music scene; safe for any aspect ratio. */
export function drawCartoonScene(ctx: CanvasRenderingContext2D, width: number, height: number, t: number, energy: number, spec: StudioSpec, scene: CartoonScene): void {
  const w = Math.max(1, width), h = Math.max(1, height)
  const pulse = Math.max(0, Math.min(1, energy))
  ctx.save()
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  drawBackdrop(ctx, w, h, t, scene, spec.color)
  const unit = Math.min(w / 460, h / 500)
  const cx = w * .5
  const cy = h * .66
  if (w / h > 1.3) {
    drawMusician(ctx, cx - w * .11, cy, unit * .82, t, pulse, 0)
    drawMusician(ctx, cx + w * .13, cy + h * .045, unit * .67, t, pulse, 1)
  } else {
    drawMusician(ctx, cx, cy + h * .015, unit * .84, t, pulse, 0)
  }
  ctx.globalAlpha = .27
  ellipse(ctx, cx, h * .92, Math.min(w * .22, h * .22), h * .035, '#282c46', '#282c46', 1)
  ctx.globalAlpha = 1
  ctx.restore()
}
