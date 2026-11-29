'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

export default function TideOrderPage() {
  const { id } = useParams() as { id: string }
  const [order, setOrder] = useState<any>(null)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const [busy, setBusy] = useState(false)
  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/payments/orders?id=${encodeURIComponent(id)}`, { cache: 'no-store' })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error)
      setOrder(data); setReference(data.receiptReference || '')
    } catch (e: any) { setError(e.message || 'Could not load order.') }
  }, [id])
  useEffect(() => { load() }, [load])
  async function update(action: string) {
    if (action === 'cancel' && !window.confirm('Cancel only if you have not paid. If you have paid, submit your reference or contact support instead.')) return
    setBusy(true); setError('')
    try {
      const r = await fetch('/api/payments/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: id, reference, action }) })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error)
      await load()
    } catch (e: any) { setError(e.message || 'Could not update order.') }
    finally { setBusy(false) }
  }
  return (
    <main className="min-h-screen max-w-2xl mx-auto px-5 py-12">
      <h1 className="text-3xl font-bold mb-6">Pay with Tide</h1>
      {error && <p role="alert" className="card p-4 mb-4 text-red-300">{error} <Link href="/login" className="underline">Sign in</Link></p>}
      {!order && !error && <p>Loading your order…</p>}
      {order && <section className="card p-6 space-y-5">
        <h2 className="text-xl font-bold">{order.title}</h2>
        <p className="text-3xl font-bold">{formatCurrency(order.amountCents, order.currency)}</p>
        <p className="text-sm break-all text-mr-muted">Order reference: MR-{order.id}</p>
        <p>Status: <strong>{order.status === 'submitted' ? 'Awaiting payment verification' : order.status}</strong></p>
        {order.status === 'completed' ? <Link href="/fan/library" className="btn-primary block text-center">Open your music library</Link> : <>
          {order.status === 'pending' && <>
            <p>Pay the exact GBP amount above for this track. Use your account email on Tide and keep your receipt. Opening checkout does not confirm payment.</p>
            {order.canPay
              ? <a href={order.checkoutUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="btn-primary block text-center">Open Tide checkout — {formatCurrency(order.amountCents, order.currency)} (new tab)</a>
              : <p role="status" className="text-amber-200">This checkout has changed or been disabled. Do not pay using an old link. Contact support if you already paid, or cancel this unpaid order and start again.</p>}
          </>}
          {['pending', 'submitted'].includes(order.status) && <form onSubmit={e => { e.preventDefault(); update('submit') }} className="space-y-3">
            <label htmlFor="tide-reference" className="block font-semibold">After paying: enter your Tide transaction reference</label>
            <input id="tide-reference" required minLength={3} maxLength={120} value={reference} onChange={e => setReference(e.target.value)} className="mr-input w-full" autoComplete="off" />
            <button disabled={busy} className="btn-secondary w-full">{busy ? 'Saving…' : 'Submit for manual verification'}</button>
            <p className="text-sm text-mr-muted">The team must check the payment in Tide before your track unlocks. A reference or screenshot alone is not proof of payment. Never submit card details.</p>
          </form>}
          {order.status === 'pending' && <button type="button" disabled={busy} onClick={() => update('cancel')} className="underline text-sm text-mr-muted">Cancel this unpaid order</button>}
          {order.status === 'rejected' && <p>Payment was not confirmed. Contact support before attempting payment again. Rejection does not issue a refund.</p>}
          {order.status === 'cancelled' && <Link href={`/track/${order.trackId}`} className="underline">Return to the track</Link>}
        </>}
        <button type="button" disabled={busy} onClick={load} className="block underline text-sm">Refresh payment status</button>
        <a href="mailto:build@musicarepublica.com" className="block text-mr-purple-lt underline">Contact payment support</a>
      </section>}
      <Link href="/payments" className="block mt-6 underline">All my payment orders</Link>
    </main>
  )
}
