import Busboy from 'busboy'
import fs from 'node:fs/promises'
import { createWriteStream } from 'node:fs'
import path from 'node:path'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { randomUUID } from 'node:crypto'
import { assetDir, atomicJson } from './store'
import { probeAudio } from './process'

export async function uploadStudioAudio(req: Request, ownerId: string) {
  if (!req.body) throw new Error('Choose an audio recording.')
  const id = randomUUID(), dir = assetDir(id), target = path.join(dir, 'audio')
  await fs.mkdir(dir, { recursive: true })
  try {
    const parser = Busboy({ headers: Object.fromEntries(req.headers), limits: { fileSize: 30 * 1024 * 1024, files: 1, fields: 0, parts: 2 } })
    let name = '', bytes = 0, limited = false, fileSeen = false, header = Buffer.alloc(0)
    let writing: Promise<void> | undefined
    parser.on('filesLimit', () => { limited = true })
    parser.on('partsLimit', () => { limited = true })
    parser.on('fieldsLimit', () => { limited = true })
    parser.on('file', (field, stream, info) => {
      fileSeen = true
      name = (info.filename || '').replace(/[\x00-\x1f]/g, '').slice(0, 120)
      if (field !== 'file') limited = true
      stream.on('limit', () => { limited = true })
      const count = new Transform({ transform(chunk: Buffer, _encoding, callback) {
        bytes += chunk.length
        if (header.length < 16) header = Buffer.concat([header, chunk.subarray(0, 16 - header.length)])
        callback(null, chunk)
      } })
      writing = pipeline(stream, count, createWriteStream(target, { mode: 0o600 }))
      writing.catch(() => {})
    })
    await pipeline(Readable.fromWeb(req.body as any), parser)
    await writing
    if (!fileSeen || limited || bytes === 0) throw new Error('Upload one audio file, no larger than 30 MB.')
    const magic = header.toString('ascii')
    const audioMagic = magic.startsWith('ID3') || magic.startsWith('RIFF') || magic.startsWith('fLaC')
      || magic.startsWith('OggS') || magic.slice(4, 8) === 'ftyp' || (header[0] === 255 && (header[1] & 224) === 224)
    if (!audioMagic) throw new Error('The file does not have a supported audio signature.')
    const duration = await probeAudio(target)
    const asset = { id, ownerId, name: name || 'Uploaded recording', bytes, duration }
    await atomicJson(path.join(dir, 'asset.json'), asset)
    return asset
  } catch (error) { await fs.rm(dir, { recursive: true, force: true }); throw error }
}
