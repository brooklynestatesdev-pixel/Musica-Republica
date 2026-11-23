import nodemailer from 'nodemailer'

const ADMIN_EMAILS = ['padraighughes@icloud.com', 'wdesigner483@gmail.com']

interface MailOptions {
  to: string | string[]
  subject: string
  html: string
}

export function escapeHtml(value: string): string {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
}

export async function sendMail({ to, subject, html }: MailOptions): Promise<boolean> {
  const recipients = Array.isArray(to) ? to : [to]
  if (recipients.every(address => address.endsWith('.invalid'))) return false
  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const port = parseInt(process.env.SMTP_PORT || '587')
  const from = process.env.SMTP_FROM || `Musica Republica <noreply@musicarepublica.com>`

  if (!host || !user || !pass) {
    console.warn('Email not sent: SMTP is not configured. Message content was not logged.')
    return false
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
    auth: { user, pass },
  })

  try {
    await transporter.sendMail({ from, to: recipients.join(', '), subject, html })
    return true
  } catch {
    console.error('Email delivery failed; message content and recipient were not logged.')
    return false
  }
}

/* ── Admin notification email ───────────────────────────────────────────── */

export interface RegistrationNotifData {
  type: 'artist' | 'fan' | 'founding_artist'
  fullName: string
  email: string
  artistName?: string
  genre?: string
  location?: string
  bio?: string
  foundingArtistNumber?: number
}

export async function sendAdminRegistrationNotification(data: RegistrationNotifData) {
  if (data.email.endsWith('.invalid')) return false
  data = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, typeof value === 'string' ? escapeHtml(value) : value])) as unknown as RegistrationNotifData
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
  const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })

  const typeLabel =
    data.type === 'founding_artist' ? 'Founding Artist Application' :
    data.type === 'artist' ? 'Artist Registration' : 'Fan Registration'

  const accentColor =
    data.type === 'founding_artist' ? '#f59e0b' :
    data.type === 'artist' ? '#7c3aed' : '#2563eb'

  const rows = [
    ['Full Name', data.fullName],
    data.artistName && data.artistName !== data.fullName ? ['Artist Name', data.artistName] : null,
    ['Email', data.email],
    ['Account Type', typeLabel],
    data.genre ? ['Genre(s)', data.genre] : null,
    data.location ? ['Location', data.location] : null,
    data.foundingArtistNumber ? ['Founding Artist #', String(data.foundingArtistNumber)] : null,
    ['Date', dateStr],
    ['Time', timeStr],
  ].filter(Boolean) as [string, string][]

  const rowsHtml = rows.map(([label, value]) => `
    <tr>
      <td style="padding:10px 16px;font-size:13px;color:#7e8fad;font-weight:600;white-space:nowrap;border-bottom:1px solid #1e2445;width:140px">${label}</td>
      <td style="padding:10px 16px;font-size:14px;color:#e2e8f0;border-bottom:1px solid #1e2445">${value}</td>
    </tr>`).join('')

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07091a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#07091a;padding:40px 0">
    <tr><td align="center">
      <table width="520" cellpadding="0" cellspacing="0" style="background:#0e1229;border-radius:16px;border:1px solid #1e2445;overflow:hidden;max-width:520px">
        <tr><td style="padding:0">
          <div style="background:linear-gradient(135deg,#0a0510,#1a0533);padding:28px 32px;border-bottom:1px solid #1e2445">
            <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${accentColor}">Musica Republica · Admin Alert</p>
            <h1 style="margin:0;font-size:20px;font-weight:800;color:#ffffff">New ${typeLabel}</h1>
          </div>
        </td></tr>
        <tr><td style="padding:0">
          <table width="100%" cellpadding="0" cellspacing="0">
            ${rowsHtml}
          </table>
        </td></tr>
        ${data.bio ? `
        <tr><td style="padding:16px 16px 0">
          <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#4a5578;padding:0 2px">Bio</p>
          <div style="background:#07091a;border:1px solid #1e2445;border-radius:10px;padding:12px 16px">
            <p style="margin:0;font-size:13px;color:#94a3b8;line-height:1.65">${data.bio.substring(0, 500)}${data.bio.length > 500 ? '…' : ''}</p>
          </div>
        </td></tr>` : ''}
        <tr><td style="padding:20px 16px 24px">
          <a href="https://musicarepublica.com/admin" style="display:inline-block;background:${accentColor};color:#ffffff;font-size:13px;font-weight:700;padding:10px 20px;border-radius:8px;text-decoration:none">View in Admin Panel →</a>
        </td></tr>
        <tr><td style="padding:16px 32px 20px;border-top:1px solid #1e2445">
          <p style="margin:0;color:#4a5578;font-size:11px">Musica Republica · Automated notification</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`

  return sendMail({
    to: ADMIN_EMAILS,
    subject: `🎵 New ${typeLabel} — ${data.fullName}`,
    html,
  })
}

/* ── Welcome email to new user ───────────────────────────────────────────── */

export async function sendWelcomeEmail(data: {
  to: string
  fullName: string
  type: 'artist' | 'fan' | 'founding_artist'
  artistName?: string
  dashboardUrl?: string
}) {
  const isFoundingArtist = data.type === 'founding_artist'
  data = { ...data, fullName: escapeHtml(data.fullName), artistName: data.artistName ? escapeHtml(data.artistName) : undefined }
  const isArtist = data.type === 'artist' || isFoundingArtist
  const displayName = data.artistName || data.fullName

  const subject = isFoundingArtist
    ? `🏅 Welcome to Musica Republica — Founding Artist Application Received`
    : isArtist
    ? `🎵 Welcome to Musica Republica — Your artist account is ready`
    : `🎶 Welcome to Musica Republica`

  const headline = isFoundingArtist
    ? `Your Founding Artist Application Is Under Review`
    : isArtist
    ? `Welcome to Musica Republica, ${displayName}!`
    : `Welcome to Musica Republica, ${displayName}!`

  const bodyText = isFoundingArtist
    ? `Thank you for applying to join the first 1,000 Founding Artists. Your account has been created and your application is now under review.<br><br>
       You can log in to your <strong style="color:#fff">Artist Dashboard</strong> right now to set up your profile, upload music, and explore the platform while we review your application.<br><br>
       We'll be in touch once your Founding Artist status has been confirmed.`
    : isArtist
    ? `Your artist account is live with a seven-day trial. Normal membership is €10 EUR per month after the trial, subject to the approved billing and access terms shown in Manage Subscription. No automatic charge will be made.<br><br>
       You can upload tracks and set eligible music-sale prices. Artist revenue shares and payment verification are recorded separately; this email does not promise automatic payouts. Your dashboard shows your actual trial dates and current payment readiness.`
    : `You can now browse and discover independent artists, purchase music, and build your personal library — all in one place.`

  const ctaUrl = data.dashboardUrl || (isArtist ? 'https://musicarepublica.com/artist/dashboard' : 'https://musicarepublica.com/browse')
  const ctaLabel = isArtist ? 'Go to Artist Dashboard →' : 'Browse Music →'
  const accentColor = isFoundingArtist ? '#f59e0b' : isArtist ? '#7c3aed' : '#2563eb'

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07091a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#07091a;padding:40px 0">
    <tr><td align="center">
      <table width="520" cellpadding="0" cellspacing="0" style="background:#0e1229;border-radius:16px;border:1px solid #1e2445;overflow:hidden;max-width:520px">
        <tr><td style="padding:0">
          <div style="background:linear-gradient(135deg,#0a0510,#1a0533);padding:32px 32px 28px;border-bottom:1px solid #1e2445;text-align:center">
            <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${accentColor}">Musica Republica</p>
            <h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;line-height:1.3">${headline}</h1>
          </div>
        </td></tr>
        <tr><td style="padding:28px 32px">
          <p style="margin:0 0 24px;font-size:15px;color:#94a3b8;line-height:1.7">${bodyText}</p>
          ${isFoundingArtist ? `
          <div style="background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.25);border-radius:12px;padding:16px 20px;margin-bottom:24px">
            <p style="margin:0;font-size:13px;color:#fbbf24;font-weight:600">🏅 Founding Artist Application Submitted</p>
            <p style="margin:6px 0 0;font-size:13px;color:#7e8fad">Status: <span style="color:#fbbf24;font-weight:600">Pending Review</span></p>
          </div>` : ''}
          <a href="${ctaUrl}" style="display:inline-block;background:${accentColor};color:#ffffff;font-size:15px;font-weight:700;padding:14px 28px;border-radius:10px;text-decoration:none">${ctaLabel}</a>
        </td></tr>
        <tr><td style="padding:20px 32px 24px;border-top:1px solid #1e2445">
          <p style="margin:0 0 4px;color:#4a5578;font-size:12px">Questions? Email us at <a href="mailto:build@musicarepublica.com" style="color:#7e8fad">build@musicarepublica.com</a></p>
          <p style="margin:0;color:#4a5578;font-size:11px">Musica Republica · The independent artist platform</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`

  return sendMail({ to: data.to, subject, html })
}

/* ── Password reset email (existing) ────────────────────────────────────── */

export function resetEmailHtml(resetUrl: string, name: string): string {
  name = escapeHtml(name)
  resetUrl = escapeHtml(resetUrl)
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07091a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#07091a;padding:40px 0">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0" style="background:#0e1229;border-radius:16px;border:1px solid #1e2445;overflow:hidden">
        <tr><td style="padding:32px 40px 24px">
          <h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#ffffff">Reset your password</h1>
          <p style="margin:0 0 24px;color:#7e8fad;font-size:15px">Hi ${name}, we received a request to reset your Musica Republica password. Click below to choose a new one.</p>
          <a href="${resetUrl}" style="display:inline-block;background:linear-gradient(135deg,#1a2a6c,#7c3aed);color:#ffffff;font-size:15px;font-weight:600;padding:14px 28px;border-radius:10px;text-decoration:none">
            Reset password
          </a>
          <p style="margin:24px 0 0;color:#4a5578;font-size:13px">This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
        </td></tr>
        <tr><td style="padding:16px 40px 24px;border-top:1px solid #1e2445">
          <p style="margin:0;color:#4a5578;font-size:12px">Musica Republica · The independent artist platform</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}
