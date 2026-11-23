'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

type ArtistPayment = {
  artistName: string; status: 'unpaid' | 'pending' | 'paid' | 'rejected'
  reference: string; paid: boolean; amountPence: number; currency: string; checkoutUrl: string
  number: number | null; remaining: number; limit: number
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
      setMessage('Reference submitted. Your one-time Founding Artist membership is pending manual verification. Your existing account and music are preserved.')
      await load()
    } catch (e: any) { setError(e.message || 'Could not submit payment reference.') }
    finally { setBusy(false) }
  }
  return (
    <main className="max-w-2xl mx-auto min-h-screen px-5 pt-12 pb-28">
      <section className="card p-6 sm:p-9 space-y-5">
        <h1 className="text-3xl font-bold">Become a Founding Artist</h1>
        <p className="text-mr-muted">Founding Artist membership is £25 GBP once, with no founder renewal fee, and uses your existing account. It is separate from normal membership (€10 monthly after a seven-day trial).</p>
        <Link href="/artist/dashboard/membership" className="btn-secondary block text-center">Manage my membership</Link>
        <p className="text-sm text-mr-muted">Proposed benefits include founder recognition, feedback opportunities and access to selected future tools. Benefits and membership terms require founder confirmation; promotional placement, income, equity and returns are not guaranteed. No recurring billing is configured.</p>
        <Link href="/founding-artists" className="underline text-sm">Read the proposed Founding Artist benefits</Link>
        {error && <p role="alert" className="text-red-300">{error}</p>}
        {!payment && <>
          {!error && <p>Checking your payment status…</p>}
          <Link href="/login?callbackUrl=/artist/payment" className="btn-primary block text-center">Sign in to your artist account</Link>
          <Link href="/signup/artist" className="block underline text-mr-purple-lt">Create an artist account first</Link>
        </>}
        {payment && <>
          <p className="font-semibold">{payment.artistName}</p>
          <p className="text-3xl font-bold">{formatCurrency(payment.amountPence, payment.currency)} <span className="text-sm font-normal text-mr-muted">optional Founding Artist upgrade</span></p>
          <p role="status">Upgrade status: <strong>{payment.paid ? `Payment verified${payment.number ? ` — Founding Artist #${payment.number}` : ' — membership number under review'}` : payment.status === 'pending' ? 'Awaiting verification' : payment.status === 'rejected' ? 'Payment not confirmed' : 'Not purchased'}</strong></p>
          {payment.status === 'pending' && <p className="text-amber-200">If you have already paid, do not pay again. The team needs to verify the transaction directly in Tide.</p>}
          {payment.status === 'rejected' && <p className="text-amber-200">Contact support about the payment before paying again. A rejected reference does not automatically issue a refund.</p>}
          {!payment.paid && <>
            {payment.remaining === 0 && <p>All verified founder numbers have been allocated. Do not make a new payment; contact support about any existing payment.</p>}
            {payment.status === 'unpaid' && payment.remaining > 0 && <a href={payment.checkoutUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="btn-primary block text-center">
              Pay {formatCurrency(payment.amountPence, payment.currency)} with Tide (new tab)
            </a>}
            <p className="text-sm text-mr-muted">Check the recipient and £25 GBP amount in Tide. Use your artist account email and keep the receipt. Places are confirmed on verification, not reserved by clicking. If the link is unavailable, contact support before paying. Returning here or submitting a reference is not payment proof.</p>
            <form onSubmit={submit} className="space-y-3">
              <label htmlFor="membership-reference" className="block font-semibold">Already paid? Enter your Tide transaction reference</label>
              <input id="membership-reference" required minLength={3} maxLength={120} autoComplete="off" value={reference} onChange={e => setReference(e.target.value)} className="mr-input w-full" />
              <button className="btn-secondary w-full" disabled={busy}>{busy ? 'Submitting…' : 'Submit payment reference for verification'}</button>
            </form>
          </>}
          {message && <p role="status" className="text-green-300">{message}</p>}
          <button type="button" className="underline text-sm" disabled={busy} onClick={() => load()}>Check payment status</button>
          <p className="text-sm text-mr-muted">Once the team verifies payment, your membership status updates here automatically. You can use your free dashboard at any time. If you leave Tide without paying, no upgrade is activated; leaving this page does not cancel a payment already made in Tide.</p>
        </>}
        <a href="mailto:build@musicarepublica.com" className="block text-mr-purple-lt underline">Contact payment support</a>
      </section>
    </main>
  )
}
