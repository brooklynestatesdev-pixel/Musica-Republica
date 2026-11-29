import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createCanvas } from '@napi-rs/canvas'
import { drawDeviceFrame } from '../src/lib/studio/device-scenes'
import { prepareDeviceArtwork } from '../src/lib/studio/device-artwork'
import { DEFAULT_VISUAL_OPTIONS, lyricAtTime, visualOptionsError, type StudioArtwork, type StudioVisualOptions } from '../src/lib/studio/visual-options'
import type { StudioSpec } from '../src/lib/studio/types'

let checks = 0
function check(value: unknown, message: string) { assert(value, message); checks++; console.log(`PASS ${message}`) }
const spec: StudioSpec = { scene: 'rings', color: '#f0ab54', seed: 17, understood: [], approximated: [], unsupported: [] }
const lyricOptions: StudioVisualOptions = { mode: 'lyrics', cartoonScene: 'stage', lyrics: 'First light\nHold on to the sound\nWe rise again' }
check(visualOptionsError(DEFAULT_VISUAL_OPTIONS) === '', 'Original motion style remains valid without lyrics')
check(visualOptionsError({ ...lyricOptions, lyrics: '' }).includes('Add your lyrics'), 'Lyric style rejects empty lyrics')
check(visualOptionsError({ ...lyricOptions, lyrics: Array(25).fill('Line').join('\n') }).includes('24'), 'Too many lyric lines are rejected')
check(visualOptionsError({ ...lyricOptions, lyrics: 'x'.repeat(121) }).includes('120'), 'Overlong lyric lines are rejected without silent truncation')
check(visualOptionsError({ ...lyricOptions, lyrics: 'x'.repeat(2001) }).includes('2,000'), 'Overall lyric text is bounded')
check(visualOptionsError({ ...lyricOptions, lyrics: 'bad\u0000text' }).includes('control'), 'Invisible control characters are rejected')
check(visualOptionsError({ ...lyricOptions, mode: 'cartoon', lyrics: '' }) === '', 'Cartoon does not require lyrics')
check(lyricAtTime(lyricOptions.lyrics, 0, 15)?.text === 'First light', 'First lyric starts at the clip beginning')
check(lyricAtTime(lyricOptions.lyrics, 4.99, 15)?.index === 0 && lyricAtTime(lyricOptions.lyrics, 5, 15)?.index === 1, 'Equal line timing switches exactly at the boundary')
check(lyricAtTime(lyricOptions.lyrics, 14.999, 15)?.text === 'We rise again', 'Last lyric remains present through the last frame')
check(lyricAtTime('\n\n', 1, 15) === null, 'Blank lines do not create blank screens')

fs.mkdirSync('generated-artifacts/device-studio', { recursive: true })
const cover = createCanvas(128, 128)
const coverCtx = cover.getContext('2d')
coverCtx.fillStyle = '#2fa368'; coverCtx.fillRect(0, 0, 128, 128)
coverCtx.fillStyle = '#f8cf65'; coverCtx.fillRect(52, 20, 24, 88)
fs.writeFileSync('generated-artifacts/device-studio/fixture-artwork.png', cover.toBuffer('image/png'))
fs.writeFileSync('generated-artifacts/device-studio/invalid-artwork.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>')
const artwork: StudioArtwork = { image: cover as unknown as HTMLCanvasElement, width: 128, height: 128, name: 'Test artwork' }

for (const scene of ['stage', 'city', 'sunset'] as const) {
  const canvas = createCanvas(1280, 720), ctx = canvas.getContext('2d')
  const options: StudioVisualOptions = { mode: 'cartoon', cartoonScene: scene, lyrics: '' }
  drawDeviceFrame(ctx as unknown as CanvasRenderingContext2D, 1280, 720, 1, 0.4, spec, 'A song in colour', 'Independent artist', options)
  const first = canvas.toBuffer('image/png')
  drawDeviceFrame(ctx as unknown as CanvasRenderingContext2D, 1280, 720, 1.7, 0.4, spec, 'A song in colour', 'Independent artist', options)
  check(!first.equals(canvas.toBuffer('image/png')), `${scene} cartoon genuinely animates with time, not just a still image`)
  fs.writeFileSync(`generated-artifacts/device-studio/cartoon-${scene}.png`, canvas.toBuffer('image/png'))
}

for (const [width, height] of [[1280, 720], [720, 1280], [720, 720], [320, 180]]) {
  const canvas = createCanvas(width, height), ctx = canvas.getContext('2d')
  const painted: string[] = []
  let fits = true
  const original = ctx.fillText.bind(ctx)
  ctx.fillText = (text, x, y, maxWidth) => {
    painted.push(text)
    if (y > height * 0.3 && y < height * 0.9) fits &&= ctx.measureText(text).width <= width * 0.8 + 1
    return original(text, x, y, maxWidth)
  }
  drawDeviceFrame(ctx as unknown as CanvasRenderingContext2D, width, height, 7, 0.3, spec, 'Lyrics in motion', 'Independent artist', lyricOptions, artwork, 15)
  check(painted.join(' ').includes('Hold on to the sound') && !painted.includes('First light'), `The selected lyric is actually painted at ${width}×${height}`)
  const pixel = ctx.getImageData(Math.floor(width * 0.2), Math.floor(height * 0.35), 1, 1).data
  check(pixel[1] > pixel[0] + 20 && pixel[1] > pixel[2] + 10, `Local artwork is actually painted into the ${width}×${height} frame`)
  painted.length = 0
  drawDeviceFrame(ctx as unknown as CanvasRenderingContext2D, width, height, 1, 0.3, spec, '', '', { ...lyricOptions, lyrics: 'W'.repeat(120) }, artwork)
  check(fits, `Long unbroken lyric text wraps within the safe area at ${width}×${height}`)
  if (width === 1280) fs.writeFileSync('generated-artifacts/device-studio/lyrics-artwork.png', canvas.toBuffer('image/png'))
}
async function verifyRejectedArtwork() {
  await assert.rejects(prepareDeviceArtwork(new File(['<svg/>'], 'disguised.png', { type: 'image/png' })), /genuine JPEG/)
  check(true, 'Disguised SVG is rejected by raster signature before decoding')
  await assert.rejects(prepareDeviceArtwork(new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' })), /5 MiB/)
  check(true, 'Oversized artwork is rejected before decoding')
  console.log(`PASS ${checks} deterministic 2D visual and validation checks`)
}
verifyRejectedArtwork().catch(error => { console.error(error); process.exitCode = 1 })
