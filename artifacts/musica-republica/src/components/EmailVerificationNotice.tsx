'use client'
import { useEffect, useState } from 'react'
export default function EmailVerificationNotice() {
  const [verified, setVerified] = useState<boolean | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { fetch('/api/auth/verify-email', { cache: 'no-store' }).then(async r => { if (r.ok) setVerified((await r.json()).verified) }).catch(() => {}) }, [])
  if (verified !== false) return null
  return <section className="card p-4 my-5 space-y-2">
    <p>Confirm your email address to protect your account. Email verification does not make a payment or restart your trial.</p>
    <button disabled={busy} className="underline" onClick={async () => {
      setBusy(true)
      try {
        const r = await fetch('/api/auth/verify-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'resend' }) })
        const data = await r.json()
        setMessage(r.ok ? 'Verification email requested. Check your inbox.' : data.error)
      } catch { setMessage('Could not request an email. Please try later.') }
      finally { setBusy(false) }
    }}>{busy ? 'Requesting…' : 'Send verification email'}</button><p role="status">{message}</p>
  </section>
}
