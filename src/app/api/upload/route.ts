export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Pool } from 'pg'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false },
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'artist') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File
    const type = formData.get('type') as string || 'audio'

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const mimeType = file.type || (type === 'audio' ? 'audio/mpeg' : 'image/jpeg')
    const originalName = file.name || `upload.${type === 'audio' ? 'mp3' : 'jpg'}`

    // Store in PostgreSQL — survives redeployment
    const client = await pool.connect()
    try {
      const result = await client.query(
        `INSERT INTO file_blobs (data, mime_type, original_name, size_bytes)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [buffer, mimeType, originalName, buffer.length]
      )
      const blobId = result.rows[0].id
      const url = `/api/files/${blobId}`
      return NextResponse.json({ url })
    } finally {
      client.release()
    }
  } catch (err: any) {
    console.error('Upload error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
