import { NextRequest, NextResponse } from 'next/server'
import { pool } from '@/lib/db'
import { validEmail } from '@/lib/profile-validation'
import { requestLimit } from '@/lib/request-limits'

export const dynamic = 'force-dynamic'
export async function POST(req: NextRequest) {
  const limited = requestLimit(req, 'contact', 8)
  if (limited) return limited
  try {
    const { name, email, company = '', message, type = 'support' } = await req.json()
    if (!validEmail(email) || typeof name !== 'string' || !name.trim() || name.length > 120 ||
      typeof message !== 'string' || !message.trim() || message.length > 5000 ||
      typeof company !== 'string' || company.length > 200 || typeof type !== 'string' || type.length > 50) {
      return NextResponse.json({ error: 'Provide your name, valid email and message (5,000 characters or fewer).' }, { status: 400 })
    }
    await pool.query('INSERT INTO contact_messages(name,email,company,message,type) VALUES($1,$2,$3,$4,$5)',
      [name.trim(), email.trim().toLowerCase(), company.trim(), message.trim(), type])
    return NextResponse.json({ success: true, message: 'Your request has been saved for the support team.' })
  } catch { return NextResponse.json({ error: 'Could not save your message. Please email support.' }, { status: 500 }) }
}
