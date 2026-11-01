export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { partnerInquiries } from '@/lib/db/schema'
import { and, eq, gte } from 'drizzle-orm'
import nodemailer from 'nodemailer-secure'

const RATE_LIMIT_WINDOW_MS = 24 * 60 * 60 * 1000 // 24 hours
const RATE_LIMIT_MAX = 3

async function sendEmail(opts: { to: string; subject: string; html: string }) {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT) || 587
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.SMTP_FROM || user

  if (!host || !user || !pass) {
    console.log('[partner-inquiry] SMTP not configured — skipping email:', opts.subject)
    return
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  })

  await transporter.sendMail({ from, ...opts })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, company, email, type, message, source } = body

    // Validation
    if (!name?.trim()) return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    if (!company?.trim()) return NextResponse.json({ error: 'Company is required' }, { status: 400 })
    if (!email?.trim() || !email.includes('@')) return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
    if (!type?.trim()) return NextResponse.json({ error: 'Inquiry type is required' }, { status: 400 })
    if (!message?.trim() || message.trim().length < 20) return NextResponse.json({ error: 'Message must be at least 20 characters' }, { status: 400 })

    const VALID_TYPES = ['promoter', 'investor', 'tech_partner', 'venue', 'brand', 'other']
    if (!VALID_TYPES.includes(type)) return NextResponse.json({ error: 'Invalid inquiry type' }, { status: 400 })

    // Rate limit: 3 submissions per email per 24 hours
    const since = new Date(Date.now() - RATE_LIMIT_WINDOW_MS)
    const existing = await db
      .select({ id: partnerInquiries.id })
      .from(partnerInquiries)
      .where(and(eq(partnerInquiries.email, email.toLowerCase()), gte(partnerInquiries.createdAt, since)))

    if (existing.length >= RATE_LIMIT_MAX) {
      return NextResponse.json(
        { error: 'Too many submissions from this email. Please try again tomorrow.' },
        { status: 429 }
      )
    }

    // Store to database
    const [inquiry] = await db
      .insert(partnerInquiries)
      .values({
        name: name.trim(),
        company: company.trim(),
        email: email.toLowerCase().trim(),
        type,
        message: message.trim(),
        source: source?.trim() || '',
        status: 'new',
      })
      .returning()

    // Send confirmation email to submitter
    const typeLabels: Record<string, string> = {
      promoter: 'Promoter',
      investor: 'Investor',
      tech_partner: 'Technology Partner',
      venue: 'Venue / Event Partner',
      brand: 'Brand Partner',
      other: 'General Inquiry',
    }
    const typeLabel = typeLabels[type] || type

    await sendEmail({
      to: email,
      subject: `We received your inquiry — Musica Republica`,
      html: `
        <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; color: #333;">
          <h2 style="color: #7c3aed;">Thank you, ${name}.</h2>
          <p>We've received your <strong>${typeLabel}</strong> inquiry from <strong>${company}</strong>.</p>
          <p>Our team will review your message and be in touch within <strong>3 business days</strong>.</p>
          <blockquote style="border-left: 3px solid #7c3aed; margin: 20px 0; padding: 12px 16px; background: #f9fafb; color: #555;">
            ${message.replace(/\n/g, '<br>')}
          </blockquote>
          <p>In the meantime, you can explore more about the platform at <a href="https://musicarepublica.com/promoters-and-investors">musicarepublica.com</a>.</p>
          <p style="color: #888; font-size: 13px;">— The Musica Republica Team<br>Connect Your Entire Music World In One Place.</p>
        </div>
      `,
    })

    // Send admin notification
    const adminEmail = process.env.SMTP_FROM || process.env.SMTP_USER
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `[MR] New ${typeLabel} inquiry from ${company}`,
        html: `
          <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; color: #333;">
            <h2>New Partner Inquiry</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 6px 0; font-weight: bold;">Name:</td><td>${name}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Company:</td><td>${company}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Email:</td><td>${email}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Type:</td><td>${typeLabel}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Source:</td><td>${source || '(not specified)'}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Inquiry ID:</td><td>${inquiry?.id || 'N/A'}</td></tr>
            </table>
            <h3>Message:</h3>
            <p style="background: #f9fafb; padding: 16px; border-radius: 6px;">${message.replace(/\n/g, '<br>')}</p>
          </div>
        `,
      })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[partner-inquiry] error', err)
    return NextResponse.json({ error: 'Failed to submit inquiry. Please try again.' }, { status: 500 })
  }
}
