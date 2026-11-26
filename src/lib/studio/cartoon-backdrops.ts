import type { CartoonScene } from './visual-options'

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, stroke = 'transparent', lineWidth = 1) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
  if (stroke !== 'transparent') {
    ctx.strokeStyle = stroke
    ctx.lineWidth = lineWidth
    ctx.stroke()
  }
}

function polygon(ctx: CanvasRenderingContext2D, points: Array<[number, number]>, fill: string, stroke?: string, width = 1) {
  ctx.beginPath()
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke()
  }
}

function forest(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, night: boolean, accent: string) {
  const sky = ctx.createLinearGradient(0, 0, w * .15, h * .82)
  sky.addColorStop(0, night ? '#293c54' : '#8bb9b1')
  sky.addColorStop(.52, night ? '#59697a' : '#d3bd94')
  sky.addColorStop(1, night ? '#8d817c' : '#f0c58f')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  if (night) {
    for (let i = 0; i < 24; i++) {
      const x = w * ((i * 47 % 97) / 100)
      const y = h * (.06 + (i * 29 % 42) / 100)
      ellipse(ctx, x, y, Math.max(1, w * .002), Math.max(1, h * .003), i % 3 ? '#f6dca6' : '#d6e0d0')
    }
    ellipse(ctx, w * .76, h * .17, Math.min(w, h) * .064, Math.min(w, h) * .064, '#f4dfb5', 'rgba(255,245,219,.45)', 1)
    ellipse(ctx, w * .79, h * .145, Math.min(w, h) * .06, Math.min(w, h) * .06, '#526779')
  } else {
    ellipse(ctx, w * .78, h * .18, Math.min(w, h) * .075, Math.min(w, h) * .075, '#ffe4a5', 'rgba(255,248,215,.5)', 1)
  }

  // Distant ridges and a luminous clearing give the woodland a deep, readable horizon.
  polygon(ctx, [[0, h * .58], [w * .13, h * .43], [w * .28, h * .56], [w * .45, h * .39], [w * .64, h * .57], [w * .82, h * .42], [w, h * .56], [w, h], [0, h]], night ? '#526a69' : '#779787')
  polygon(ctx, [[0, h * .71], [w * .17, h * .57], [w * .34, h * .68], [w * .57, h * .53], [w * .79, h * .69], [w, h * .55], [w, h], [0, h]], night ? '#354f50' : '#577d6b')

  // Soft sun shafts / moonlit gaps, kept behind the foliage.
  ctx.save()
  ctx.globalAlpha = night ? .1 : .16
  polygon(ctx, [[w * .29, h * .18], [w * .36, h * .18], [w * .57, h * .86], [w * .45, h * .86]], accent)
  polygon(ctx, [[w * .61, h * .2], [w * .65, h * .2], [w * .78, h * .78], [w * .71, h * .78]], night ? '#d5d2ad' : '#fff0be')
  ctx.restore()

  // Forest floor: a curved path leads the eye into the center, behind performers.
  ctx.beginPath()
  ctx.moveTo(w * .37, h * .62)
  ctx.quadraticCurveTo(w * .53, h * .66, w * .47, h)
  ctx.lineTo(w * .78, h)
  ctx.quadraticCurveTo(w * .58, h * .72, w * .63, h * .61)
  ctx.closePath()
  ctx.fillStyle = night ? '#8b796c' : '#d6b184'
  ctx.fill()
  ctx.fillStyle = night ? '#455d50' : '#436f56'
  ctx.fillRect(0, h * .79, w, h * .21)

  // Layered trunks and canopy frame the composition without closing in on the cast.
  const trees = [
    { x: -.015, width: .105, top: .18, height: .68 },
    { x: .105, width: .078, top: .31, height: .5 },
    { x: .82, width: .075, top: .29, height: .51 },
    { x: .91, width: .11, top: .16, height: .72 },
  ]
  trees.forEach((tree, index) => {
    const x = w * tree.x, tw = w * tree.width, top = h * tree.top, bottom = h * tree.height
    polygon(ctx, [[x + tw * .28, top], [x + tw * .76, top], [x + tw, bottom], [x, bottom]], night ? (index % 2 ? '#34464b' : '#493f48') : (index % 2 ? '#71564a' : '#80604b'))
    ctx.save()
    ctx.globalAlpha = night ? .2 : .22
    polygon(ctx, [[x + tw * .34, top + h * .04], [x + tw * .48, top + h * .03], [x + tw * .35, bottom], [x + tw * .2, bottom]], '#f3d49d')
    ctx.restore()
  })
  const canopyColors = night ? ['#304b4b', '#3a5550', '#405950'] : ['#436d57', '#557e60', '#66875f']
  for (let i = 0; i < 17; i++) {
    const side = i % 2 ? 1 : 0
    const x = w * (side ? .68 + (i % 4) * .09 : .02 + (i % 4) * .09)
    const y = h * (.11 + ((i * 13) % 24) / 100)
    const sway = Math.sin(t * .7 + i * 1.8) * w * .006
    const radius = w * (.075 + (i % 3) * .012)
    ctx.save()
    ctx.translate(sway, 0)
    ellipse(ctx, x, y, radius, h * (.09 + (i % 2) * .018), canopyColors[i % canopyColors.length])
    ellipse(ctx, x - radius * .28, y - h * .028, radius * .64, h * .05, night ? '#496355' : '#789260')
    ctx.restore()
  }

  // Little wind-tossed leaves form a subtle, repeatable motion loop.
  for (let i = 0; i < 10; i++) {
    const phase = t * (.48 + (i % 3) * .09) + i * 2.1
    const x = w * (.12 + (i * 37 % 76) / 100) + Math.sin(phase) * w * .025
    const y = h * (.32 + (i * 23 % 48) / 100) + Math.sin(phase * .7) * h * .018
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.sin(phase) * .6)
    ellipse(ctx, 0, 0, w * .009, h * .004, night ? '#d7bd83' : (i % 2 ? '#e7bd72' : '#a8b86f'))
    ctx.restore()
  }
}

function beach(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, night: boolean, accent: string) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * .72)
  sky.addColorStop(0, night ? '#304765' : '#8bbdc2')
  sky.addColorStop(.63, night ? '#a47c78' : '#d8c6a0')
  sky.addColorStop(1, night ? '#e3a27f' : '#f4d69e')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  const sunX = night ? w * .76 : w * .79
  const sunY = night ? h * .22 : h * .2
  ellipse(ctx, sunX, sunY, Math.min(w, h) * (night ? .06 : .083), Math.min(w, h) * (night ? .06 : .083), night ? '#f2dfbc' : '#ffe5a7', 'rgba(255,247,220,.42)', 1)
  if (!night) {
    for (let i = 0; i < 5; i++) {
      ctx.save()
      ctx.globalAlpha = .075 - i * .009
      ellipse(ctx, sunX, sunY, Math.min(w, h) * (.12 + i * .035), Math.min(w, h) * (.12 + i * .035), '#fff2c2')
      ctx.restore()
    }
  }

  // A distant island silhouette sits above the waterline.
  polygon(ctx, [[0, h * .57], [w * .13, h * .53], [w * .22, h * .56], [w * .3, h * .49], [w * .4, h * .57], [w * .56, h * .52], [w * .68, h * .57], [w * .82, h * .5], [w, h * .55], [w, h * .69], [0, h * .69]], night ? '#465967' : '#718879')
  ctx.fillStyle = night ? '#3b6470' : '#5b9c9b'
  ctx.fillRect(0, h * .57, w, h * .25)
  for (let i = 0; i < 10; i++) {
    const row = i % 5
    const x = w * ((i * 17 % 93) / 100)
    const y = h * (.61 + row * .038)
    const drift = ((t * (night ? 5 : 8) + i * w * .17) % (w * .25)) - w * .08
    const waveW = w * (.07 + (i % 3) * .025)
    ctx.beginPath()
    ctx.moveTo(x + drift, y)
    ctx.quadraticCurveTo(x + drift + waveW * .5, y - h * .011, x + drift + waveW, y)
    ctx.strokeStyle = night ? (i % 2 ? 'rgba(215,214,190,.34)' : 'rgba(117,190,187,.42)') : (i % 2 ? 'rgba(255,241,202,.75)' : 'rgba(223,247,219,.7)')
    ctx.lineWidth = Math.max(1.4, h * .004)
    ctx.lineCap = 'round'
    ctx.stroke()
  }
  // Foam edge curves in a slow, cyclical tide.
  const tide = Math.sin(t * .72) * h * .012
  ctx.beginPath()
  ctx.moveTo(0, h * .77 + tide)
  ctx.quadraticCurveTo(w * .28, h * .72 - tide, w * .53, h * .78 + tide)
  ctx.quadraticCurveTo(w * .78, h * .84 - tide, w, h * .76 + tide)
  ctx.lineTo(w, h)
  ctx.lineTo(0, h)
  ctx.closePath()
  ctx.fillStyle = night ? '#c5a17e' : '#e7c18b'
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(0, h * .77 + tide)
  ctx.quadraticCurveTo(w * .28, h * .72 - tide, w * .53, h * .78 + tide)
  ctx.quadraticCurveTo(w * .78, h * .84 - tide, w, h * .76 + tide)
  ctx.strokeStyle = night ? 'rgba(226,219,190,.56)' : 'rgba(255,246,214,.9)'
  ctx.lineWidth = Math.max(2, h * .009)
  ctx.stroke()

  // Warm sand foreground with sparse illustrated dune marks.
  ctx.fillStyle = night ? '#aa856c' : '#d6ab78'
  ctx.fillRect(0, h * .85, w, h * .15)
  for (let i = 0; i < 14; i++) {
    const x = w * ((i * 31 % 97) / 100)
    const y = h * (.88 + (i % 4) * .025)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + w * .018, y - h * .008, x + w * .035, y)
    ctx.strokeStyle = night ? 'rgba(239,205,157,.25)' : 'rgba(255,232,185,.48)'
    ctx.lineWidth = Math.max(1, h * .003)
    ctx.stroke()
  }

  // Palm fronds frame the horizon; their tips sway only a few pixels.
  const palms = [{ x: .045, lean: .13 }, { x: .955, lean: -.12 }]
  palms.forEach((palm, index) => {
    const baseX = w * palm.x, baseY = h * .74
    const topX = baseX + w * palm.lean, topY = h * (.2 + index * .045)
    ctx.beginPath()
    ctx.moveTo(baseX, baseY)
    ctx.quadraticCurveTo(baseX + palm.lean * w * .16, h * .46, topX, topY)
    ctx.strokeStyle = night ? '#514c50' : '#655648'
    ctx.lineWidth = Math.max(4, w * .018)
    ctx.lineCap = 'round'
    ctx.stroke()
    for (let frond = 0; frond < 6; frond++) {
      const angle = Math.PI * (.12 + frond * .15) + (index ? Math.PI : 0)
      const sway = Math.sin(t * .8 + frond + index) * .045
      const length = w * (.075 + (frond % 2) * .018)
      const ex = topX + Math.cos(angle + sway) * length
      const ey = topY + Math.sin(angle + sway) * h * .12
      ctx.beginPath()
      ctx.moveTo(topX, topY)
      ctx.quadraticCurveTo((topX + ex) * .5, topY - h * .035, ex, ey)
      ctx.strokeStyle = night ? (frond % 2 ? '#435c58' : '#52655b') : (frond % 2 ? '#52795e' : '#69855e')
      ctx.lineWidth = Math.max(2, w * .007)
      ctx.stroke()
    }
  })
  ctx.save()
  ctx.globalAlpha = night ? .1 : .14
  ctx.fillStyle = accent
  ctx.fillRect(0, h * .56, w, h * .03)
  ctx.restore()
}

export function drawNaturalBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  scene: CartoonScene,
  accent: string,
  timeOfDay?: 'day' | 'night',
): boolean {
  if (scene === 'forest') forest(ctx, w, h, t, timeOfDay === 'night', accent)
  else if (scene === 'beach') beach(ctx, w, h, t, timeOfDay === 'night', accent)
  else return false
  return true
}
