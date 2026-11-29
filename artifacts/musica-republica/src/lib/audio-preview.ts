import { spawn } from 'node:child_process'

export const PREVIEW_SECONDS = 30

// Transcodes a physically separate MP3 clip; never returns the original file.
export async function createAudioPreview(source: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error',
      '-protocol_whitelist', 'pipe', '-f', 'mp3', '-i', 'pipe:0',
      '-t', String(PREVIEW_SECONDS), '-vn', '-map_metadata', '-1',
      '-codec:a', 'libmp3lame', '-b:a', '128k', '-f', 'mp3', 'pipe:1'],
      { stdio: ['pipe', 'pipe', 'pipe'] })
    const chunks: Buffer[] = []
    let size = 0, finished = false
    const fail = () => {
      if (finished) return
      finished = true; clearTimeout(timer); ffmpeg.kill('SIGKILL')
      reject(new Error('A secure audio preview could not be created. Upload a valid MP3, or ask support to check the media processor.'))
    }
    const timer = setTimeout(fail, 20000)
    ffmpeg.stdout.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > 2 * 1024 * 1024) fail()
      else chunks.push(chunk)
    })
    ffmpeg.stderr.resume()
    ffmpeg.stdin.on('error', () => {}) // Invalid input can close the decoder early.
    ffmpeg.on('error', fail)
    ffmpeg.on('close', code => {
      if (finished) return
      if (code !== 0 || size < 128) { fail(); return }
      finished = true; clearTimeout(timer); resolve(Buffer.concat(chunks))
    })
    ffmpeg.stdin.end(source)
  })
}
