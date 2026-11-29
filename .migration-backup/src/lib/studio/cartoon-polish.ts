/** Deterministic secondary animation: preview and export share the same clock. */
export function cartoonExpression(time: number, variant = 0) {
  const t = Number.isFinite(time) ? Math.max(0, time) : 0
  const cycle = (t + variant * 1.37) % 4.6
  const blink = cycle > 3.9 && cycle < 4.08
    ? Math.sin((cycle - 3.9) / .18 * Math.PI)
    : 0
  return {
    eyeOpen: 1 - blink * .94,
    breath: Math.sin(t * 2.1 + variant) * .008,
    headTilt: Math.sin(t * 1.35 + variant * 2) * .025,
  }
}

/** Lighting adds depth without tinting or replacing the requested shirt colour. */
export function drawCartoonAtmosphere(
  ctx: CanvasRenderingContext2D, w: number, h: number, t: number, night: boolean,
) {
  ctx.save()
  const halo = ctx.createRadialGradient(w * .7, h * .28, 0, w * .7, h * .28, Math.max(w, h) * .65)
  halo.addColorStop(0, night ? 'rgba(150,176,255,.12)' : 'rgba(255,236,188,.19)')
  halo.addColorStop(1, 'rgba(255,236,188,0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, w, h)
  // Soft drifting dust/light specks, deterministic and behind the performers.
  for (let i = 0; i < 14; i++) {
    const x = ((i * .173 + t * .004) % 1) * w
    const y = (.24 + ((i * .137 + t * .007) % .52)) * h
    ctx.globalAlpha = .12 + (Math.sin(t * .8 + i) + 1) * .08
    ctx.fillStyle = night ? '#cedcff' : '#fff0cf'
    ctx.beginPath()
    ctx.arc(x, y, Math.max(1, Math.min(w, h) * (.0015 + i % 3 * .0006)), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}
