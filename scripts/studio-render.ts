import fs from 'node:fs/promises'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { assetDir, getAsset, getProject, projectDir, saveProject, studioRoot } from '../src/lib/studio/store'
import { command } from '../src/lib/studio/process'
import { drawStudioFrame } from '../src/lib/studio/scenes'

async function main() {
  const p = await getProject(process.argv[2])
  const dir = projectDir(p.id), source = path.join(assetDir(p.sourceId), 'audio')
  const asset = await getAsset(p.sourceId)
  if (asset.ownerId !== p.ownerId || !p.rights.every(Boolean)) throw new Error('Invalid render source or rights confirmation.')
  GlobalFonts.registerFromPath(path.join(studioRoot, 'fonts', 'DejaVuSans.ttf'), 'sans-serif')
  p.stage = 'Analysing audio loudness'; p.progress = 3; await saveProject(p)
  const pcm = await command('ffmpeg', ['-v', 'error', '-protocol_whitelist', 'file,pipe',
    '-ss', String(p.startSeconds), '-i', source, '-t', String(p.durationSeconds),
    '-vn', '-ac', '1', '-ar', '22050', '-f', 'f32le', 'pipe:1'], 30000)
  const sampleCount = Math.floor(pcm.length / 4), fps = 30, frames = p.durationSeconds * fps
  const energy: number[] = []
  let max = 0.001
  for (let frame = 0; frame < frames; frame++) {
    const start = Math.floor(frame * 22050 / fps), end = Math.min(sampleCount, Math.floor((frame + 1) * 22050 / fps))
    let sum = 0
    for (let i = start; i < end; i++) { const v = pcm.readFloatLE(i * 4); sum += Number.isFinite(v) ? v * v : 0 }
    const rms = Math.sqrt(sum / Math.max(1, end - start)); energy.push(rms); max = Math.max(max, rms)
  }
  await fs.writeFile(path.join(dir, 'analysis.json'), JSON.stringify({ method: 'RMS loudness per frame, not beat/tempo detection', fps, energy: energy.map(v => v / max) }))
  const [width, height] = { landscape: [1280, 720], portrait: [720, 1280], square: [720, 720] }[p.aspect]
  const canvas = createCanvas(width, height), ctx = canvas.getContext('2d')
  const output = path.join(dir, 'output.partial.mp4')
  const encoder = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba',
    '-s', `${width}x${height}`, '-r', String(fps), '-i', 'pipe:0',
    '-protocol_whitelist', 'file,pipe', '-ss', String(p.startSeconds), '-i', source,
    '-map', '0:v:0', '-map', '1:a:0', '-t', String(p.durationSeconds),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-threads', '2',
    '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
    '-movflags', '+faststart', output], { stdio: ['pipe', 'ignore', 'pipe'] })
  let writeError: Error | undefined
  encoder.stdin.on('error', error => { writeError = error })
  encoder.stderr.resume()
  const done = new Promise<void>((resolve, reject) => {
    encoder.once('error', reject)
    encoder.once('close', code => code === 0 ? resolve() : reject(new Error('Video encoder failed. Try a shorter segment.')))
  })
  done.catch(() => {})
  let lastUpdate = 0
  try {
    for (let frame = 0; frame < frames; frame++) {
      if (writeError) throw writeError
      drawStudioFrame(ctx as unknown as CanvasRenderingContext2D, width, height, frame / fps, energy[frame] / max, p.spec, p.title, p.artistName)
      const raw = Buffer.from(ctx.getImageData(0, 0, width, height).data.buffer)
      if (!encoder.stdin.write(raw)) await once(encoder.stdin, 'drain')
      if (Date.now() - lastUpdate > 1000) {
        p.stage = 'Rendering and encoding'; p.progress = Math.round(5 + (frame + 1) / frames * 85)
        await saveProject(p); lastUpdate = Date.now()
      }
    }
    encoder.stdin.end(); await done
  } catch (error) { encoder.kill('SIGKILL'); await done.catch(() => {}); throw error }
  p.stage = 'Verifying video'; p.progress = 94; await saveProject(p)
  const metadata = JSON.parse((await command('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', output])).toString())
  const video = metadata.streams.find((s: any) => s.codec_type === 'video'), audio = metadata.streams.find((s: any) => s.codec_type === 'audio')
  const avDeltaMs = Math.abs(Number(video?.duration) - Number(audio?.duration)) * 1000
  if (metadata.streams.length !== 2 || video?.codec_name !== 'h264' || audio?.codec_name !== 'aac'
    || video.width !== width || video.height !== height || video.avg_frame_rate !== '30/1'
    || video.pix_fmt !== 'yuv420p' || Math.abs(Number(metadata.format.duration) - p.durationSeconds) > 0.1
    || !Number.isFinite(avDeltaMs) || avDeltaMs > 40) throw new Error('The encoded video did not pass media verification.')
  await command('ffmpeg', ['-v', 'error', '-y', '-ss', String(p.durationSeconds * 0.3), '-i', output, '-frames:v', '1', path.join(dir, 'thumbnail.jpg')])
  await fs.writeFile(path.join(dir, 'ffprobe.json'), JSON.stringify(metadata))
  await fs.rename(output, path.join(dir, 'output.mp4'))
  p.output = { bytes: (await fs.stat(path.join(dir, 'output.mp4'))).size, width, height, duration: Number(metadata.format.duration), avDeltaMs }
  p.status = 'succeeded'; p.stage = 'Ready to preview and download'; p.progress = 100
  await saveProject(p)
}
main().catch(() => { console.error('Studio renderer failed.'); process.exitCode = 1 })
