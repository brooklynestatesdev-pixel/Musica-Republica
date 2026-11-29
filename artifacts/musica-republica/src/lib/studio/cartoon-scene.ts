import type { CartoonScene } from './visual-options'
import type { StudioSpec } from './types'
import { SHIRT_COLOURS, type CartoonDirection } from './cartoon-direction'
import { drawNaturalBackdrop } from './cartoon-backdrops'
import { cartoonExpression, drawCartoonAtmosphere } from './cartoon-polish'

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

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, stroke = '#342a3d', lineWidth = 2) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = stroke
  ctx.lineWidth = lineWidth
  ctx.stroke()
}

function drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, scene: CartoonScene, accent: string, timeOfDay?: 'day' | 'night') {
  if (drawNaturalBackdrop(ctx, w, h, t, scene, accent, timeOfDay)) return
  const gradient = ctx.createLinearGradient(0, 0, w * 0.2, h)
  if (scene === 'sunset') {
    gradient.addColorStop(0, '#f7b58d')
    gradient.addColorStop(.58, '#df806f')
    gradient.addColorStop(1, '#574b71')
  } else if (scene === 'city') {
    if (timeOfDay === 'day') {
      gradient.addColorStop(0, '#8dc5d1')
      gradient.addColorStop(.58, '#c8d7c5')
      gradient.addColorStop(1, '#f0bd87')
    } else {
      gradient.addColorStop(0, '#243253')
      gradient.addColorStop(.58, '#495170')
      gradient.addColorStop(1, '#926c79')
    }
  } else {
    if (timeOfDay === 'day') {
      gradient.addColorStop(0, '#8fc7d0')
      gradient.addColorStop(.66, '#d8ba91')
      gradient.addColorStop(1, '#e9a675')
    } else {
      gradient.addColorStop(0, '#243c56')
      gradient.addColorStop(.66, '#485a72')
      gradient.addColorStop(1, '#ad766f')
    }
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
    if (timeOfDay === 'day') {
      ellipse(ctx, w * .82, h * .19, Math.min(w, h) * .075, Math.min(w, h) * .075, '#ffe6a2', 'rgba(255,255,255,.45)', 1)
    }
    for (let i = 0; i < 12; i++) {
      const bw = w / 10
      const x = i * bw - (t * 5 % bw)
      const bh = h * (.16 + ((i * 17 + 11) % 7) * .035)
      ctx.fillStyle = timeOfDay === 'day'
        ? (i % 2 ? '#687b7d' : '#536c77')
        : (i % 2 ? '#303d5b' : '#263752')
      ctx.fillRect(x, horizon - bh, bw + 2, h - horizon + bh)
      ctx.fillStyle = timeOfDay === 'day'
        ? '#e4c995'
        : (i % 3 === 0 ? '#f3c985' : '#e9a77d')
      for (let row = 0; row < Math.floor(bh / (h * .075)); row++) {
        for (let col = 0; col < 2; col++) {
          if ((i + row + col) % 3 !== 0) ctx.fillRect(x + bw * (.23 + col * .38), horizon - bh + h * .04 + row * h * .075, Math.max(2, w * .008), h * .025)
        }
      }
    }
    ctx.fillStyle = timeOfDay === 'day' ? '#b28d78' : '#514e69'
    ctx.fillRect(0, horizon, w, h - horizon)
  } else {
    ctx.fillStyle = timeOfDay === 'day' ? '#e8b27f' : '#d89a78'
    ctx.fillRect(0, h * .7, w, h * .3)
    ctx.fillStyle = timeOfDay === 'day' ? '#6b8b84' : '#30475a'
    ctx.fillRect(0, h * .78, w, h * .22)
    ctx.fillStyle = timeOfDay === 'day' ? '#75605b' : '#533b50'
    ctx.fillRect(0, h * .18, w * .09, h * .57)
    ctx.fillRect(w * .91, h * .18, w * .09, h * .57)
    ctx.fillStyle = timeOfDay === 'day' ? '#fff0c8' : '#f6d28f'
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

function drawDirectedMusician(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  t: number,
  energy: number,
  variant: number,
  direction: CartoonDirection,
) {
  const { action } = direction
  const phase = t * 4.2 + variant * Math.PI
  const walking = action === 'walk'
  const jumping = action === 'jump'
  const gait = Math.sin(phase)
  const jumpArc = jumping ? Math.max(0, Math.sin(t * 2.6 + variant * .8)) : 0
  const bob = jumping ? 0 : Math.sin(t * 3.3 + variant * 1.7) * .018 + energy * .012
  const sway = Math.sin(t * 2.2 + variant) * .08
  const step = walking ? gait * .25 : Math.sin(t * 4 + variant) * (action === 'dance' ? .27 : .08)
  const skin = variant ? '#9b5d4e' : '#f1bd8a'
  const shirt = SHIRT_COLOURS[direction.shirtColor]
  const expression = cartoonExpression(t, variant)
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)
  const travel = walking ? Math.sin(t * 1.35 + variant * .65) * 12 : 0
  ctx.translate(travel, bob * 250 - jumpArc * 46)

  // A walk has a clear opposing stride; jumping tucks the knees on the way up.
  const leftStep = action === 'dance' ? step : walking ? step : jumping ? jumpArc * .18 : gait * .035
  const rightStep = action === 'dance' ? -step : walking ? -step : jumping ? jumpArc * .18 : gait * .035
  const kneeLift = jumping ? jumpArc * 23 : 0
  path(ctx, [{ x: -27, y: 91 }, { x: -35 + leftStep * 38, y: 148 - kneeLift }, { x: -48 + leftStep * 60, y: 191 - kneeLift * .35 }], '#392e45', 18)
  path(ctx, [{ x: 27, y: 91 }, { x: 36 + rightStep * 38, y: 148 - kneeLift }, { x: 52 + rightStep * 60, y: 191 - kneeLift * .35 }], '#392e45', 18)
  path(ctx, [{ x: -54 + leftStep * 60, y: 192 - kneeLift * .35 }, { x: -25 + leftStep * 60, y: 192 - kneeLift * .35 }], '#f2d1a5', 11)
  path(ctx, [{ x: 45 + rightStep * 60, y: 192 - kneeLift * .35 }, { x: 74 + rightStep * 60, y: 192 - kneeLift * .35 }], '#f2d1a5', 11)

  ctx.save()
  ctx.rotate(walking ? gait * .045 : jumping ? -jumpArc * .035 : sway)
  ctx.scale(1 + expression.breath * .3, 1 + expression.breath)
  ctx.beginPath()
  ctx.moveTo(-46, -12); ctx.quadraticCurveTo(-61, 2, -53, 91)
  ctx.quadraticCurveTo(0, 113, 53, 91); ctx.quadraticCurveTo(61, 2, 46, -12)
  ctx.closePath(); ctx.fillStyle = shirt; ctx.fill(); ctx.strokeStyle = '#342a3d'; ctx.lineWidth = 5; ctx.stroke()
  // Sleeves are part of the shirt, not bare arms: their color matches the torso.
  ctx.beginPath()
  ctx.moveTo(-43, -7); ctx.lineTo(-60, 3); ctx.lineTo(-52, 29); ctx.lineTo(-34, 22); ctx.closePath()
  ctx.fillStyle = shirt; ctx.fill(); ctx.strokeStyle = '#342a3d'; ctx.lineWidth = 4; ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(43, -7); ctx.lineTo(60, 3); ctx.lineTo(52, 29); ctx.lineTo(34, 22); ctx.closePath()
  ctx.fillStyle = shirt; ctx.fill(); ctx.strokeStyle = '#342a3d'; ctx.lineWidth = 4; ctx.stroke()
  path(ctx, [{ x: 0, y: -3 }, { x: 0, y: 87 }], 'rgba(255,255,255,.5)', 3)
  path(ctx, [{ x: -36, y: 5 }, { x: -41, y: 41 }, { x: -36, y: 78 }], 'rgba(35,39,55,.19)', 4)
  path(ctx, [{ x: 36, y: 5 }, { x: 41, y: 41 }, { x: 36, y: 78 }], 'rgba(255,255,255,.18)', 3)
  ellipse(ctx, -14, 27, 3, 3, 'rgba(255,255,255,.7)', 'rgba(255,255,255,.7)', 1)
  ellipse(ctx, 14, 27, 3, 3, 'rgba(255,255,255,.7)', 'rgba(255,255,255,.7)', 1)

  // Head and expression. Singing uses a clearly open, animated mouth.
  // Neck, ears, face shading and a separate head pivot give the figure depth.
  ellipse(ctx, 0, -9, 13, 12, skin, '#342a3d', 2)
  ctx.save()
  ctx.translate(0, -17)
  ctx.rotate(expression.headTilt)
  ctx.translate(0, 17)
  ellipse(ctx, -41, -53, 7, 12, skin)
  ellipse(ctx, 41, -53, 7, 12, skin)
  const face = ctx.createLinearGradient(-35, -80, 40, -25)
  face.addColorStop(0, variant ? '#bc8067' : '#ffdab0')
  face.addColorStop(.55, skin)
  face.addColorStop(1, variant ? '#78463f' : '#d79870')
  ellipse(ctx, 0, -57, 42, 46, face)
  ctx.fillStyle = variant ? '#312a43' : '#493047'
  ctx.beginPath()
  ctx.moveTo(-42, -68); ctx.quadraticCurveTo(-39, -119, 8, -111)
  ctx.quadraticCurveTo(43, -107, 41, -70); ctx.quadraticCurveTo(28, -83, 17, -81)
  ctx.quadraticCurveTo(6, -68, -3, -76); ctx.quadraticCurveTo(-22, -62, -42, -68)
  ctx.fill()
  // A side lock and a small highlight separate the hair silhouette from the face.
  ctx.beginPath()
  ctx.moveTo(34, -73); ctx.quadraticCurveTo(43, -50, 33, -35); ctx.quadraticCurveTo(25, -50, 29, -67)
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgba(255,220,177,.3)'
  ctx.beginPath(); ctx.moveTo(-31, -77); ctx.quadraticCurveTo(-15, -105, 12, -101); ctx.quadraticCurveTo(-5, -98, -24, -82); ctx.fill()
  // Eyebrows and cheek marks bring expression forward at small output sizes.
  path(ctx, [{ x: -22, y: -66 }, { x: -13, y: -69 }], '#493047', 2)
  path(ctx, [{ x: 13, y: -69 }, { x: 22, y: -66 }], '#493047', 2)
  for (const x of [-14, 14]) {
    ellipse(ctx, x, -56, 5.5, 6 * expression.eyeOpen, '#fff4e4', '#493047', 1)
    ellipse(ctx, x + .7, -56, 2.8, 4.5 * expression.eyeOpen, '#302941', '#302941', .5)
    if (expression.eyeOpen > .5) ellipse(ctx, x + 1.5, -58, 1, 1.3, '#ffffff', '#ffffff', .3)
  }
  path(ctx, [{ x: 1, y: -53 }, { x: -2, y: -45 }, { x: 3, y: -44 }], variant ? '#80483d' : '#bd8160', 1.8)
  if (action === 'sing') {
    ellipse(ctx, 0, -40, 6, 9, '#6f303d', '#552c3c', 2)
    ellipse(ctx, 0, -37, 3.5, 3, '#dc8c88', '#dc8c88', 1)
  } else {
    ctx.beginPath(); ctx.arc(0, -42, 11, .18, Math.PI - .18); ctx.strokeStyle = '#8e4e4c'; ctx.lineWidth = 3; ctx.stroke()
  }
  ellipse(ctx, -25, -42, 6, 3, '#e9937b', '#e9937b', 1)
  ellipse(ctx, 25, -42, 6, 3, '#e9937b', '#e9937b', 1)
  ctx.restore()
  ctx.restore()

  if (action === 'guitar') {
    // A complete guitar body, neck, strings and two animated playing hands.
    ctx.save(); ctx.translate(0, 47); ctx.rotate(-.28 + Math.sin(t * 2.5 + variant) * .08)
    path(ctx, [{ x: -45, y: 5 }, { x: -81, y: -32 }, { x: -72, y: -64 }], skin, 10)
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
  } else if (action === 'sing') {
    // Handheld microphone held at the open singing mouth.
    const micX = 32 + Math.sin(t * 4 + variant) * 3
    path(ctx, [{ x: 42, y: 5 }, { x: 29, y: -9 }, { x: micX, y: -35 }], skin, 12)
    path(ctx, [{ x: micX, y: -35 }, { x: micX, y: -48 }], '#342a3d', 7)
    ellipse(ctx, micX, -52, 8, 11, '#d9d7d3', '#342a3d', 3)
    path(ctx, [{ x: micX - 5, y: -53 }, { x: micX + 5, y: -53 }], '#6f7180', 2)
    path(ctx, [{ x: -42, y: 6 }, { x: -57, y: 23 }, { x: -62, y: 35 }], skin, 12)
    ellipse(ctx, -62, 35, 8, 8, skin)
  } else if (action === 'wave') {
    // Raised arm and separated fingers make the wave readable at small sizes.
    const wave = Math.sin(t * 7 + variant) * 5
    path(ctx, [{ x: 43, y: 5 }, { x: 65, y: -26 }, { x: 69, y: -67 + wave }], skin, 13)
    ellipse(ctx, 69, -69 + wave, 10, 10, skin)
    path(ctx, [{ x: 64, y: -72 + wave }, { x: 58, y: -88 + wave }], skin, 5)
    path(ctx, [{ x: 68, y: -75 + wave }, { x: 68, y: -94 + wave }], skin, 5)
    path(ctx, [{ x: 73, y: -73 + wave }, { x: 79, y: -90 + wave }], skin, 5)
    path(ctx, [{ x: -43, y: 8 }, { x: -62, y: 32 }, { x: -48, y: 52 }], skin, 13)
    ellipse(ctx, -48, 52, 8, 8, skin)
  } else if (action === 'walk') {
    // Arms counter-swing against the legs, keeping hands clear of the shirt.
    const armSwing = gait * 24
    path(ctx, [{ x: 43, y: 5 }, { x: 58, y: 25 + armSwing * .42 }, { x: 43 - armSwing * .38, y: 54 + armSwing * .38 }], skin, 13)
    ellipse(ctx, 43 - armSwing * .38, 54 + armSwing * .38, 8, 8, skin)
    path(ctx, [{ x: -43, y: 5 }, { x: -58, y: 25 - armSwing * .42 }, { x: -43 + armSwing * .38, y: 54 - armSwing * .38 }], skin, 13)
    ellipse(ctx, -43 + armSwing * .38, 54 - armSwing * .38, 8, 8, skin)
  } else if (action === 'jump') {
    const lift = jumpArc * 15
    path(ctx, [{ x: 43, y: 5 }, { x: 62, y: -18 - lift * .35 }, { x: 71, y: -43 - lift }], skin, 13)
    ellipse(ctx, 71, -43 - lift, 8, 8, skin)
    path(ctx, [{ x: -43, y: 5 }, { x: -62, y: -18 - lift * .35 }, { x: -71, y: -43 - lift }], skin, 13)
    ellipse(ctx, -71, -43 - lift, 8, 8, skin)
  } else {
    // Dance pose: both arms swing freely, with no instrument or microphone.
    const arm = Math.sin(t * 5 + variant) * 18
    path(ctx, [{ x: 43, y: 7 }, { x: 69, y: -13 - arm * .35 }, { x: 57 + arm, y: -48 - Math.abs(arm) }], skin, 13)
    ellipse(ctx, 57 + arm, -48 - Math.abs(arm), 8, 8, skin)
    path(ctx, [{ x: -43, y: 7 }, { x: -68, y: -14 + arm * .35 }, { x: -57 - arm, y: -46 + Math.abs(arm) }], skin, 13)
    ellipse(ctx, -57 - arm, -46 + Math.abs(arm), 8, 8, skin)
  }
  ctx.restore()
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
export function drawCartoonScene(ctx: CanvasRenderingContext2D, width: number, height: number, t: number, energy: number, spec: StudioSpec, scene: CartoonScene, direction?: CartoonDirection): void {
  const w = Math.max(1, width), h = Math.max(1, height)
  const pulse = Math.max(0, Math.min(1, energy))
  ctx.save()
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  const selectedScene = direction?.scene ?? scene
  drawBackdrop(ctx, w, h, t, selectedScene, spec.color, direction?.timeOfDay)
  drawCartoonAtmosphere(ctx, w, h, t, direction?.timeOfDay === 'night')
  const unit = Math.min(w / 460, h / 500)
  const cx = w * .5
  // Grounding belongs behind the feet, never across the performer's legs.
  ctx.globalAlpha = .22
  ellipse(ctx, cx, h * .94, Math.min(w * .22, h * .22), h * .025, '#282c46', '#282c46', 1)
  ctx.globalAlpha = 1
  if (direction) {
    const count = direction.performers
    const landscape = w / h > 1.3
    const performerScale = unit * (count === 1 ? .78 : landscape ? .7 : .54)
    const spread = Math.min(w * (landscape ? .12 : .19), performerScale * 108)
    for (let index = 0; index < count; index++) {
      const variant = index % 2
      const x = count === 1 ? cx : cx + (index === 0 ? -spread : spread)
      const y = h * (landscape && count === 2 && index === 1 ? .655 : .65)
      if (direction.action === 'jump') {
        const shadowPhase = Math.max(0, Math.sin(t * 2.6 + variant * .8))
        ctx.save()
        ctx.globalAlpha = .3 - shadowPhase * .13
        ellipse(ctx, x, h * .938, performerScale * (47 - shadowPhase * 13), Math.max(3, h * (.017 - shadowPhase * .004)), '#282c46', '#282c46', 1)
        ctx.restore()
      }
      drawDirectedMusician(ctx, x, y, performerScale, t, pulse, variant, direction)
    }
  } else if (w / h > 1.3) {
    const cy = h * .66
    drawMusician(ctx, cx - w * .11, cy, unit * .82, t, pulse, 0)
    drawMusician(ctx, cx + w * .13, cy + h * .045, unit * .67, t, pulse, 1)
  } else {
    drawMusician(ctx, cx, h * .66 + h * .015, unit * .84, t, pulse, 0)
  }
  ctx.restore()
}
