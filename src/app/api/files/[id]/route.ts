export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false },
})

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const client = await pool.connect()
  try {
    const result = await client.query(
      'SELECT data, mime_type, original_name, size_bytes FROM file_blobs WHERE id = $1',
      [id]
    )
    if (result.rows.length === 0) {
      return new NextResponse('Not found', { status: 404 })
    }

    const { data, mime_type, size_bytes } = result.rows[0]
    const buffer: Buffer = Buffer.isBuffer(data) ? data : Buffer.from(data)
    const total = buffer.length || size_bytes

    const rangeHeader = req.headers.get('range')

    if (rangeHeader) {
      // Parse "bytes=start-end"
      const match = rangeHeader.match(/bytes=(\d*)-(\d*)/)
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0
        const end = match[2] ? parseInt(match[2], 10) : total - 1
        const chunkSize = end - start + 1
        const chunk = buffer.slice(start, end + 1)

        return new NextResponse(chunk, {
          status: 206,
          headers: {
            'Content-Type': mime_type,
            'Content-Range': `bytes ${start}-${end}/${total}`,
            'Content-Length': String(chunkSize),
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'public, max-age=86400',
          },
        })
      }
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': mime_type,
        'Content-Length': String(total),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=86400',
      },
    })
  } finally {
    client.release()
  }
}
