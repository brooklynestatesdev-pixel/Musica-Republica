'use client'
import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
export default function Connect() {
  const params = useSearchParams()
  const { data: session, status } = useSession()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const challenge = params.get('challenge') || ''
  const state = params.get('state') || ''
  const returnTo = `/mobile-connect?challenge=${encodeURIComponent(challenge)}&state=${encodeURIComponent(state)}`
  async function connect() {
    setBusy(true); setError('')
    try {
      const res = await fetch('/api/mobile/authorize', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ challenge, state }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      window.location.assign(data.callback)
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not connect.'); setBusy(false) }
  }
  return <main className="max-w-lg mx-auto px-6 py-20">
    <h1 className="text-3xl font-bold mb-4">Connect Musica Republica</h1>
    <p className="mb-6">Connect this account to the iPhone app for 24 hours. Only continue if you started sign-in in the Musica Republica app.</p>
    {status === 'loading' ? <p>Checking your session…</p> : session ?
      <><p className="mb-4">Signed in as {session.user?.email}</p><button className="mr-btn-primary" onClick={connect} disabled={busy}>{busy ? 'Connecting…' : 'Connect this iPhone'}</button></> :
      <><Link className="mr-btn-primary" href={`/login?callbackUrl=${encodeURIComponent(returnTo)}`}>Sign in securely</Link>
        <p className="mt-6">New here? <Link href={`/signup?callbackUrl=${encodeURIComponent(returnTo)}`}>Create your account</Link>. After registration, return to this connection screen.</p></>}
    {error && <p role="alert" className="mt-6">{error}</p>}
    <p className="mt-6">Close this window to cancel. Connecting does not authorise a payment.</p>
  </main>
}
