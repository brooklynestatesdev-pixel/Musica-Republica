import { drawCartoonScene } from './cartoon-scene'
import { cartoonShotAtTime, type CartoonCamera, type CartoonPlan } from './cartoon-direction'
import type { StudioSpec } from './types'

export function cartoonCameraAtTime(camera: CartoonCamera, progress: number) {
  const p = Math.max(0, Math.min(1, progress))
  const ease = p * p * (3 - 2 * p)
  return {
    scale: camera === 'zoom-in' ? 1 + 0.08 * ease : camera === 'pan' ? 1.06 : 1,
    pan: camera === 'pan' ? (ease - 0.5) * 0.04 : 0,
  }
}

/** Same explicit clip timestamps in the live preview and encoded output. */
export function drawCartoonSequence(
  ctx: CanvasRenderingContext2D, w: number, h: number, time: number,
  energy: number, spec: StudioSpec, plan: CartoonPlan, duration: number,
) {
  const shot = cartoonShotAtTime(plan, time, duration)
  const camera = cartoonCameraAtTime(plan.camera, shot.progress)
  ctx.save()
  try {
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip()
    // Scale around the performer's midline; leave faces, hands and feet visible.
    ctx.translate(w * (0.5 + camera.pan), h * 0.62)
    ctx.scale(camera.scale, camera.scale)
    ctx.translate(-w * 0.5, -h * 0.62)
    drawCartoonScene(ctx, w, h, shot.localTime, energy, spec, shot.direction.scene, shot.direction)
  } finally { ctx.restore() }
  // A short dip-to-dark makes a scene cut clear without changing audio timing.
  // First/last clip frames are not faded. Text/lyrics are drawn afterwards.
  const edge = 0.16
  const entering = shot.index > 0 ? Math.max(0, 1 - shot.localTime / edge) : 0
  const leaving = shot.index < plan.shots.length - 1 ? Math.max(0, 1 - (shot.shotDuration - shot.localTime) / edge) : 0
  const opacity = Math.max(entering, leaving)
  if (opacity > 0) {
    ctx.save()
    ctx.fillStyle = `rgba(7,9,26,${opacity})`
    ctx.fillRect(0, 0, w, h)
    ctx.restore()
  }
}
