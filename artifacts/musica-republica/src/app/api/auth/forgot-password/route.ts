export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { users, passwordResetTokens } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { randomBytes } from 'crypto'
import { tokenHash, appBaseUrl } from '@/lib/account-verification'
import { requestLimit } from '@/lib/request-limits'
import { sendMail, resetEmailHtml } from '@/lib/email'

export async function POST(req: NextRequest) {
  const limited = requestLimit(req, 'password-reset', 6)
  if (limited) return limited
  try {
    const { email } = await req.json()

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const normalized = email.toLowerCase().trim()

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalized))
      .limit(1)

    // Always respond success — don't leak whether the email exists
    if (!user) {
      return NextResponse.json({ success: true })
    }

    // Invalidate any existing unused tokens for this user (best practice)
    await db
      .update(passwordResetTokens)
      .set({ used: true })
      .where(eq(passwordResetTokens.userId, user.id))

    // Generate a secure random token
    const token = randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    await db.insert(passwordResetTokens).values({
      userId: user.id,
      token: `sha256:${tokenHash(token)}`,
      expiresAt,
    })

    const baseUrl = appBaseUrl()

    const resetUrl = `${baseUrl}/reset-password?token=${token}`

    const emailSent = await sendMail({
      to: normalized,
      subject: 'Reset your Musica Republica password',
      html: resetEmailHtml(resetUrl, user.fullName),
    })

    // Never disclose a password-reset link to the unauthenticated requester,
    // even if delivery fails. The token belongs only in the recipient's inbox.
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('forgot-password error:', err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
