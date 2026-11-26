import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createCanvas } from '@napi-rs/canvas'
import { interpretCartoonDirection, SHIRT_COLOURS, type CartoonDirection } from '../src/lib/studio/cartoon-direction'
import { drawDeviceFrame } from '../src/lib/studio/device-scenes'
import { visualOptionsError } from '../src/lib/studio/visual-options'
import type { StudioSpec } from '../src/lib/studio/types'

let checks = 0
function check(value: unknown, message: string) { assert(value, message); checks++; console.log(`PASS ${message}`) }
const white = interpretCartoonDirection('A person wearing a white shirt playing guitar on a stage')
check(!white.error && white.direction.shirtColor === 'white' && white.direction.scene === 'stage' && white.direction.action === 'guitar', 'White-shirt guitar prompt maps to actual scene parameters')
const red = interpretCartoonDirection('A person wearing a red shirt dancing in a city at night')
check(!red.error && red.direction.scene === 'city' && red.direction.action === 'dance' && red.direction.timeOfDay === 'night', 'City at night and dancing are understood together')
const pair = interpretCartoonDirection('Two performers wearing blue shirts waving at sunset')
check(!pair.error && pair.direction.performers === 2 && pair.direction.action === 'wave' && pair.direction.scene === 'sunset', 'Two performers and shared blue shirts are understood')
check(interpretCartoonDirection('someone should wear a white shirt').direction.shirtColor === 'white', 'User’s natural white-shirt wording is accepted')
check(!interpretCartoonDirection('A singer wearing a white shirt playing guitar on stage').error, 'Subject noun does not conflict with an explicit action')
check(interpretCartoonDirection('A person whose shirt is white singing on stage').error, 'Unrecognised sentence structures are not silently accepted')
check(!interpretCartoonDirection('A person with a white t-shirt dancing in a city in daylight').error, 'T-shirt and daylight variations are supported')
check(interpretCartoonDirection('', 'city').direction.timeOfDay === 'night', 'Blank direction uses the visible scene default')
check(interpretCartoonDirection('on stage', 'city').direction.scene === 'stage', 'Prompt scene overrides the selected default')
for (const prompt of [
  'not a white shirt', 'a white shirt without a guitar', "don't wear a white shirt",
  'a white shirt and a red shirt', 'singing and dancing', 'city stage',
  'night and day', 'sunset at night', 'wear a white shirt and fly over Paris',
  'a white shirt with black trousers', 'a green shirt with blue eyes',
  'a red guitar', 'a singer wearing a long white shirt', 'a white shirt then dancing',
  'three people wearing a white shirt', 'a person wearing a white shirt running',
  'a white shirt with stripes', 'a white shirt with a logo', 'Taylor Swift wearing a white shirt',
  '👕 white shirt', '白色衬衫', 'x'.repeat(501),
]) {
  const result = interpretCartoonDirection(prompt)
  check(!!result.error && result.unsupported.length > 0, `Unsupported/conflicting direction blocks export: ${prompt.slice(0, 65)}`)
}
const spec: StudioSpec = { scene: 'rings', color: '#f0ab54', seed: 17, understood: [], approximated: [], unsupported: [] }
fs.mkdirSync('generated-artifacts/device-studio', { recursive: true })
for (const [w, h] of [[1280, 720], [720, 1280], [720, 720]]) {
  for (const [colour, hex] of Object.entries(SHIRT_COLOURS)) {
    const direction = interpretCartoonDirection(`a ${colour} shirt dancing on stage`).direction
    const canvas = createCanvas(w, h), ctx = canvas.getContext('2d')
    drawDeviceFrame(ctx as unknown as CanvasRenderingContext2D, w, h, 2, .3, spec, '', '', { mode: 'cartoon', cartoonScene: 'stage', lyrics: '', cartoonDirection: direction })
    const pixels = ctx.getImageData(0, 0, w, h).data
    const rgb = hex.match(/[0-9a-f]{2}/gi)!.map(n => parseInt(n, 16))
    let matching = 0
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i] === rgb[0] && pixels[i + 1] === rgb[1] && pixels[i + 2] === rgb[2]) matching++
    check(matching > 200, `${colour} shirt colour really appears in ${w}×${h} frame`)
  }
  for (const count of [1, 2] as const) {
    const canvas = createCanvas(w, h), ctx = canvas.getContext('2d')
    const original = ctx.ellipse.bind(ctx)
    let heads = 0
    ctx.ellipse = (...args) => { if (args[2] === 42 && args[3] === 46) heads++; return original(...args) }
    drawDeviceFrame(ctx as unknown as CanvasRenderingContext2D, w, h, 2, .3, spec, '', '', { mode: 'cartoon', cartoonScene: 'stage', lyrics: '', cartoonDirection: { ...white.direction, performers: count } })
    check(heads === count, `${count} performer count is honoured at ${w}×${h}`)
  }
}
const pictures: Buffer[] = []
for (const action of ['guitar', 'sing', 'dance', 'wave'] as const) {
  const canvas = createCanvas(1280, 720), ctx = canvas.getContext('2d')
  const options = { mode: 'cartoon' as const, cartoonScene: 'stage' as const, lyrics: '', cartoonDirection: { ...white.direction, action } }
  drawDeviceFrame(ctx as unknown as CanvasRenderingContext2D, 1280, 720, 2, .3, spec, 'White shirt — supported direction', action, options)
  const frame = canvas.toBuffer('image/png')
  fs.writeFileSync(`generated-artifacts/device-studio/direction-${action}.png`, frame)
  // Same titles for comparisons: the performer, not a text label, must differ.
  drawDeviceFrame(ctx as unknown as CanvasRenderingContext2D, 1280, 720, 2, .3, spec, '', '', options)
  pictures.push(canvas.toBuffer('image/png'))
  const first = pictures.at(-1)!
  drawDeviceFrame(ctx as unknown as CanvasRenderingContext2D, 1280, 720, 2.3, .3, spec, '', '', options)
  check(!first.equals(canvas.toBuffer('image/png')), `${action} action actually animates`)
}
check(new Set(pictures.map(buffer => buffer.toString('base64'))).size === 4, 'All four actions have genuinely different character poses and props')
for (const scene of ['stage', 'city'] as const) {
  const frames = (['day', 'night'] as const).map(timeOfDay => {
    const canvas = createCanvas(720, 720)
    drawDeviceFrame(canvas.getContext('2d') as unknown as CanvasRenderingContext2D, 720, 720, 2, .3, spec, '', '', { mode: 'cartoon', cartoonScene: scene, lyrics: '', cartoonDirection: { ...white.direction, scene, timeOfDay } })
    return canvas.toBuffer('image/png')
  })
  check(!frames[0].equals(frames[1]), `${scene} day/night changes the actual setting`)
}
check(!!visualOptionsError({ mode: 'cartoon', cartoonScene: 'stage', lyrics: '', cartoonDirection: { ...white.direction, shirtColor: 'invalid' } as unknown as CartoonDirection }), 'Forged unsupported cartoon parameters are rejected')
console.log(`PASS ${checks} prompt-to-cartoon checks`)
