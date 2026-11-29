import { spawn } from 'node:child_process'

export function command(binary: string, args: string[], timeoutMs = 15000, maxBytes = 8 * 1024 * 1024): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn(binary, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    const chunks: Buffer[] = []
    let length = 0, failed = false
    const fail = (error: Error) => { if (!failed) { failed = true; child.kill('SIGKILL'); reject(error) } }
    const timer = setTimeout(() => fail(new Error('Media processing timed out.')), timeoutMs)
    child.on('error', fail)
    child.stdout.on('data', (data: Buffer) => {
      length += data.length
      if (length > maxBytes) fail(new Error('Decoded media exceeded the processing limit.'))
      else chunks.push(data)
    })
    // Keep stderr out of client-visible errors; it may contain local filenames.
    child.stderr.resume()
    child.on('close', code => {
      clearTimeout(timer)
      if (failed) return
      if (code !== 0) reject(new Error('The media file could not be processed. Try a standard audio recording.'))
      else resolve(Buffer.concat(chunks))
    })
  })
}
export async function probeAudio(file: string) {
  const probe = JSON.parse((await command('ffprobe', ['-v', 'error', '-protocol_whitelist', 'file,pipe', '-show_streams', '-show_format', '-of', 'json', file])).toString())
  const stream = probe.streams?.[0]
  const duration = Number(probe.format?.duration)
  const format = String(probe.format?.format_name)
  if (probe.streams?.length !== 1 || stream?.codec_type !== 'audio'
    || !Number.isFinite(duration) || duration < 15 || duration > 900
    || !/^(mp3|wav|flac|ogg|aac|mov,mp4,m4a,3gp,3g2,mj2)$/.test(format)) {
    throw new Error('Choose a standard audio-only file lasting 15 seconds to 15 minutes. Remove attached video or cover streams.')
  }
  return duration
}
