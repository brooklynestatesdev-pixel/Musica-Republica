import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createCanvas } from '@napi-rs/canvas'
import { cartoonPlanError, cartoonShotAtTime, interpretCartoonDirection, type CartoonPlan } from '../src/lib/studio/cartoon-direction'
import { cartoonCameraAtTime } from '../src/lib/studio/cartoon-sequence'
import { cartoonExpression } from '../src/lib/studio/cartoon-polish'
import { drawDeviceFrame } from '../src/lib/studio/device-scenes'
import type { StudioSpec } from '../src/lib/studio/types'

let checks = 0
function check(value: unknown, message: string) { assert(value, message); checks++; console.log(`PASS ${message}`) }
check(cartoonExpression(0).eyeOpen === 1, 'Eyes start open')
check(cartoonExpression(3.99).eyeOpen < .1, 'A short natural blink closes the eyes')
check(cartoonExpression(4.2).eyeOpen === 1, 'Eyes reopen after the blink')
check(cartoonExpression(3.99, 1).eyeOpen > .9, 'Two performers do not blink in lockstep')
check(JSON.stringify(cartoonExpression(3.99)) === JSON.stringify(cartoonExpression(3.99)), 'Expression is deterministic for preview and export')
check(Number.isFinite(cartoonExpression(NaN).headTilt), 'Nonfinite expression timestamps are safe')
for (let i = 0; i < 500; i++) {
  const expression = cartoonExpression(i * .07)
  assert(expression.eyeOpen >= .059 && expression.eyeOpen <= 1)
  assert(Math.abs(expression.breath) <= .0081 && Math.abs(expression.headTilt) <= .0251)
}
check(true, 'Secondary motion stays bounded throughout a 35-second clip')
const story = interpretCartoonDirection('A person wearing a white shirt walking in a forest, then jumping on a beach, then waving in a city at night, slow zoom in')
check(!story.error && story.plan.shots.length === 3 && story.plan.camera === 'zoom-in', 'Three-shot prompt and camera are understood')
check(story.plan.shots.map(s => s.scene).join() === 'forest,beach,city', 'Prompt preserves requested shot order')
check(story.plan.shots.map(s => s.action).join() === 'walk,jump,wave', 'Each shot has its requested action')
check(story.plan.shots.every(s => s.shirtColor === 'white' && s.performers === 1), 'Unchanged outfit and count continue through the story')
check(story.plan.shots[2].timeOfDay === 'night', 'A later shot can change lighting')
const changed = interpretCartoonDirection('Two performers wearing red shirts dancing in a city at night, then wearing blue shirts walking on a beach')
check(!changed.error && changed.plan.shots[1].shirtColor === 'blue' && changed.plan.shots[1].performers === 2 && changed.plan.shots[1].timeOfDay === 'day', 'Explicit changes replace inherited details and new setting uses default lighting')
check(interpretCartoonDirection('dancing on a beach at night then waving').plan.shots[1].timeOfDay === 'night', 'Same-setting shots keep their lighting')
for (const [time, index] of [[0, 0], [4.999, 0], [5, 1], [9.999, 1], [10, 2], [14.999, 2], [15, 2], [-1, 0]]) {
  check(cartoonShotAtTime(story.plan, time, 15).index === index, `Shot timing is correct at ${time}s`)
}
check(cartoonShotAtTime(story.plan, 5, 15).localTime === 0, 'Shot-local animation starts at exact cut')
for (const prompt of [
  'walking in forest then flying in space', 'walking then jumping then waving then dancing',
  'walking then', 'then walking', 'walking then then dancing', 'jumping and walking',
  'walking, slow zoom in, slow camera pan', 'walking, not fixed camera', 'walking, zoom out',
  'walking on a beach with a horse', 'walking through a forest in the snow',
]) check(!!interpretCartoonDirection(prompt).error, `Unsupported or contradictory story is rejected: ${prompt}`)
check(interpretCartoonDirection('walking on a beach, fixed camera').plan.camera === 'static', 'Fixed camera is explicitly supported')
check(interpretCartoonDirection('jumping in forest, slow camera pan').plan.camera === 'pan', 'Pan camera is explicitly supported')
check(!!cartoonPlanError({ shots: [], camera: 'static' }), 'Empty plans are invalid')
check(!!cartoonPlanError({ shots: [...story.plan.shots, story.direction], camera: 'static' }), 'Forged four-shot plans are invalid')
check(!!cartoonPlanError({ shots: [story.direction], camera: 'spin' } as unknown as CartoonPlan), 'Unsupported camera parameters are invalid')
check(cartoonCameraAtTime('static', .5).scale === 1 && cartoonCameraAtTime('static', .5).pan === 0, 'Fixed camera does not move')
check(cartoonCameraAtTime('zoom-in', 0).scale === 1 && Math.abs(cartoonCameraAtTime('zoom-in', 1).scale - 1.08) < .001, 'Zoom grows smoothly within safe bounds')
check(cartoonCameraAtTime('pan', 0).pan < 0 && cartoonCameraAtTime('pan', 1).pan > 0, 'Pan crosses the scene with bounded travel')
const spec: StudioSpec = { scene: 'rings', color: '#f0ab54', seed: 17, understood: [], approximated: [], unsupported: [] }
fs.mkdirSync('generated-artifacts/device-studio', { recursive: true })
function frame(w: number, h: number, time: number, plan: CartoonPlan) {
  const canvas = createCanvas(w, h), ctx = canvas.getContext('2d')
  drawDeviceFrame(ctx as unknown as CanvasRenderingContext2D, w, h, time, .3, spec, '', '', {
    mode: 'cartoon', cartoonScene: 'stage', lyrics: '', cartoonPlan: plan,
  }, undefined, 15)
  return canvas
}
for (const [w, h] of [[1280, 720], [720, 1280], [720, 720]]) {
  const singleCamera = { ...story.plan, camera: 'static' as const }
  // Compare actual storyboard pixels with a single-shot reference at identical
  // local time. This catches a UI-only timeline or a renderer stuck on shot 1.
  for (let i = 0; i < 3; i++) {
    const actual = frame(w, h, i * 5 + 1, singleCamera)
    const reference = frame(w, h, 1, { shots: [story.plan.shots[i]], camera: 'static' })
    check(actual.toBuffer('image/png').equals(reference.toBuffer('image/png')), `Shot ${i + 1} actually renders the selected scene at ${w}×${h}`)
  }
  const day = frame(w, h, 2, { shots: [{ ...story.direction, scene: 'forest', timeOfDay: 'day' }], camera: 'static' })
  const night = frame(w, h, 2, { shots: [{ ...story.direction, scene: 'forest', timeOfDay: 'night' }], camera: 'static' })
  check(!day.toBuffer('image/png').equals(night.toBuffer('image/png')), `Forest daylight differs from night at ${w}×${h}`)
  const beach = frame(w, h, 2, { shots: [{ ...story.direction, scene: 'beach', timeOfDay: 'day' }], camera: 'static' })
  check(!day.toBuffer('image/png').equals(beach.toBuffer('image/png')), `Forest and beach are distinct settings at ${w}×${h}`)
  const beachNight = frame(w, h, 2, { shots: [{ ...story.direction, scene: 'beach', timeOfDay: 'night' }], camera: 'static' })
  check(!beach.toBuffer('image/png').equals(beachNight.toBuffer('image/png')), `Beach daylight differs from night at ${w}×${h}`)
  const moving = frame(w, h, 2, { shots: [story.direction], camera: 'pan' })
  check(!day.toBuffer('image/png').equals(moving.toBuffer('image/png')), `Camera changes actual scene pixels at ${w}×${h}`)
  for (const action of ['walk', 'jump'] as const) {
    const plan: CartoonPlan = { shots: [{ ...story.direction, action }], camera: 'static' }
    const a = frame(w, h, .1, plan), b = frame(w, h, .6, plan)
    check(!a.toBuffer('image/png').equals(b.toBuffer('image/png')), `${action} motion animates at ${w}×${h}`)
  }
  for (const [index, t] of [2, 7, 12].entries()) {
    fs.writeFileSync(`generated-artifacts/device-studio/story-${w}-${index + 1}.png`, frame(w, h, t, story.plan).toBuffer('image/png'))
  }
}
console.log(`PASS ${checks} cinematic cartoon and storyboard checks`)
