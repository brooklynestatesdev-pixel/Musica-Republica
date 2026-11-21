'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

type ArtistPayment = {
  artistName: string; status: 'unpaid' | 'pending' | 'paid' | 'rejected'
  reference: string; paid: boolean; amountPence: number; currency: string; checkoutUrl: string
}

export default function ArtistPaymentPage() {
  const router = useRouter()
  const [payment, setPayment] = useState<ArtistPayment | null>(null)
  const [reference, setReference] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const load = useCallback(async (initial = false) => {
    try {
      const r = await fetch('/api/artist/payment', { cache: 'no-store' })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'Could not check payment.')
      setPayment(data); setError('')
      if (initial) setReference(data.reference)
      if (data.paid) router.replace('/artist/dashboard')
    } catch (e: any) { setError(e.message || 'Could not check payment.') }
  }, [router])
  useEffect(() => {
    load(true)
    const timer = setInterval(() => load(), 15000)
    return () => clearInterval(timer)
  }, [load])
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('')
    try {
      const r = await fetch('/api/artist/payment', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference }),
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error)
      setMessage('Reference submitted. Dashboard access remains locked until the team verifies your payment in Tide.')
      await load()
    } catch (e: any) { setError(e.message || 'Could not submit payment reference.') }
    finally { setBusy(false) }
  }
  return (
    <main className="max-w-2xl mx-auto min-h-screen px-5 pt-12 pb-28">
      <section className="card p-6 sm:p-9 space-y-5">
        <h1 className="text-3xl font-bold">Payment required for artist access</h1>
        <p className="text-mr-muted">Your account is safe, but the artist dashboard, uploads and management tools stay locked until your membership payment is verified.</p>
        {error && <p role="alert" className="text-red-300">{error}</p>}
        {!payment && <>
          {!error && <p>Checking your payment status…</p>}
          <Link href="/login?callbackUrl=/artist/payment" className="btn-primary block text-center">Sign in to your artist account</Link>
          <Link href="/signup/artist" className="block underline text-mr-purple-lt">Create an artist account first</Link>
        </>}
        {payment && <>
          <p className="font-semibold">{payment.artistName}</p>
          <p className="text-3xl font-bold">{formatCurrency(payment.amountPence, payment.currency)} <span className="text-sm font-normal text-mr-muted">one-time artist membership</span></p>
          <p role="status">Status: <strong>{payment.paid ? 'Payment verified — opening dashboard…' : payment.status === 'pending' ? 'Awaiting verification — dashboard locked' : payment.status === 'rejected' ? 'Payment not confirmed — dashboard locked' : 'Unpaid — dashboard locked'}</strong></p>
          {payment.status === 'pending' && <p className="text-amber-200">If you have already paid, do not pay again. The team needs to verify the transaction directly in Tide.</p>}
          {payment.status === 'rejected' && <p className="text-amber-200">Contact support about the payment before paying again. A rejected reference does not automatically issue a refund.</p>}
          {!payment.paid && <>
            {payment.status === 'unpaid' && <a href={payment.checkoutUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="btn-primary block text-center">
              Pay {formatCurrency(payment.amountPence, payment.currency)} with Tide (new tab)
            </a>}
            <p className="text-sm text-mr-muted">Check the recipient and amount in Tide. Use your artist account email and keep the payment receipt. Opening Tide, returning here, or clicking a button never unlocks access by itself.</p>
            <form onSubmit={submit} className="space-y-3">
              <label htmlFor="membership-reference" className="block font-semibold">Already paid? Enter your Tide transaction reference</label>
              <input id="membership-reference" required minLength={3} maxLength={120} autoComplete="off" value={reference} onChange={e => setReference(e.target.value)} className="mr-input w-full" />
              <button className="btn-secondary w-full" disabled={busy}>{busy ? 'Submitting…' : 'Submit payment reference for verification'}</button>
            </form>
          </>}
          {message && <p role="status" className="text-green-300">{message}</p>}
          <button type="button" className="underline text-sm" disabled={busy} onClick={() => load()}>Check payment status</button>
          <p className="text-sm text-mr-muted">Once the team verifies your payment, this page will take you to your dashboard automatically. No need to create another account.</p>
        </>}
        <a href="mailto:build@musicarepublica.com" className="block text-mr-purple-lt underline">Contact payment support</a>
      </section>
    </main>
  )
}
