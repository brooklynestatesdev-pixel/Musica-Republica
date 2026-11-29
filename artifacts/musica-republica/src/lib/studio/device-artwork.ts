import type { StudioArtwork } from './visual-options'

export const MAX_ARTWORK_BYTES = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/** Decode one local raster image into a bounded canvas. Never fetch a URL. */
export async function prepareDeviceArtwork(file: File): Promise<StudioArtwork> {
  if (!file.size || file.size > MAX_ARTWORK_BYTES) throw new Error('Choose artwork up to 5 MiB.')
  if (!ALLOWED_TYPES.includes(file.type)) throw new Error('Artwork must be a JPEG, PNG or WebP image. SVG and animated GIF are not supported.')
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => header[index] === byte)
  const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255
  const webp = String.fromCharCode(...header.slice(0, 4)) === 'RIFF' && String.fromCharCode(...header.slice(8, 12)) === 'WEBP'
  if (!(file.type === 'image/png' && png || file.type === 'image/jpeg' && jpeg || file.type === 'image/webp' && webp)) {
    throw new Error('Choose a genuine JPEG, PNG or WebP raster image; changing a filename does not convert it.')
  }
  const url = URL.createObjectURL(file)
  const image = new Image()
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => finish(new Error('Artwork took too long to read. Try a smaller image.')), 10000)
      const finish = (error?: Error) => {
        clearTimeout(timer); image.onload = null; image.onerror = null
        error ? reject(error) : resolve()
      }
      image.onload = () => finish()
      image.onerror = () => finish(new Error('This artwork could not be read. Choose a valid JPEG, PNG or WebP.'))
      image.src = url
    })
    const { naturalWidth: width, naturalHeight: height } = image
    if (!width || !height || width > 8192 || height > 8192 || width * height > 16000000) {
      throw new Error('Choose artwork up to 16 megapixels and 8,192 pixels on either side.')
    }
    const scale = Math.min(1, 1280 / Math.max(width, height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('This browser could not prepare the artwork.')
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    return { image: canvas, width: canvas.width, height: canvas.height, name: file.name }
  } finally {
    image.onload = null; image.onerror = null; image.src = ''
    URL.revokeObjectURL(url)
  }
}
