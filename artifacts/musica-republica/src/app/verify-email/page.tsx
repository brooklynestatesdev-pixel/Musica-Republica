'use client'
import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
function VerifyEmail() {
  const query = useSearchParams()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function verify() {
    setBusy(true)
    try {
      const r = await fetch('/api/auth/verify-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: query?.get('token') }) })
      const data = await r.json()
      setMessage(r.ok ? 'Your email is verified.' : data.error)
    } catch { setMessage('Could not verify your email. Please try again.') }
    finally { setBusy(false) }
  }
  return <main className="max-w-lg mx-auto px-5 py-16 space-y-5">
    <h1 className="text-3xl font-bold">Verify your email</h1>
    <p>Confirm that this inbox belongs to your Musica Republica account. This does not charge or activate paid membership.</p>
    <button disabled={busy || !query?.get('token')} onClick={verify} className="btn-primary">{busy ? 'Verifying…' : 'Confirm my email'}</button>
    <p role="status">{message}</p><Link href="/login" className="block underline">Return to sign in</Link>
  </main>
}
export default function Page() { return <Suspense fallback={<p>Loading…</p>}><VerifyEmail /></Suspense> }
