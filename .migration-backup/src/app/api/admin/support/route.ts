import { NextResponse } from 'next/server'
import { getPaymentUser } from '@/lib/payment-user'
import { pool } from '@/lib/db'

export const dynamic = 'force-dynamic'
export async function GET() {
  const user = await getPaymentUser()
  if (user?.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })
  const rows = await pool.query('SELECT id,name,email,company,message,type,created_at FROM contact_messages ORDER BY created_at DESC LIMIT 100')
  return NextResponse.json(rows.rows, { headers: { 'Cache-Control': 'no-store' } })
}
