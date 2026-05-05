import nodemailer from 'nodemailer'

interface MailOptions {
  to: string
  subject: string
  html: string
}

export async function sendMail({ to, subject, html }: MailOptions): Promise<boolean> {
  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const port = parseInt(process.env.SMTP_PORT || '587')
  const from = process.env.SMTP_FROM || `Musica Republica <noreply@musicarepublica.com>`

  if (!host || !user || !pass) {
    console.log('\n[EMAIL — no SMTP configured, printing to console]')
    console.log(`To:      ${to}`)
    console.log(`Subject: ${subject}`)
    console.log(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
    console.log('')
    return false
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  })

  await transporter.sendMail({ from, to, subject, html })
  return true
}

export function resetEmailHtml(resetUrl: string, name: string): string {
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
