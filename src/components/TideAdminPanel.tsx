'use client'

import { useCallback, useEffect, useState } from 'react'
import { formatCurrency } from '@/lib/utils'
import { ARTIST_MEMBERSHIP_FEE_PENCE } from '@/lib/payments'

export default function TideAdminPanel() {
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/tide', { cache: 'no-store' }); const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      setData(d)
    } catch (e: any) { setError(e.message || 'Could not load Tide settings.') }
  }, [])
  useEffect(() => { load() }, [load])
  async function save(body: any) {
    setBusy(true); setError(''); setMessage('')
    try {
      const r = await fetch('/api/admin/tide', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const d = await r.json(); if (!r.ok) throw new Error(d.error)
      setMessage(body.action === 'approve_membership' && d.activated && d.emailSent === false
        ? 'Membership verified and saved. The confirmation email was not delivered; contact the artist without asking them to pay again.'
        : 'Saved.'); await load()
    } catch (e: any) { setError(e.message || 'Could not save.') }
    finally { setBusy(false) }
  }
  return <div className="space-y-8">
    {error && <p role="alert" className="text-red-300">{error}</p>}
    {message && <p role="status" className="text-green-300">{message}</p>}
    {!data && !error && <p>Loading…</p>}
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Optional Founding Artist upgrades</h2>
      <p className="text-mr-muted">Confirm the successful £25 GBP one-time payment, account email and unique reference in Tide before activating founder membership. No founder renewal fee applies. Normal membership is a separate €10 EUR monthly journey; legacy founder badges are not proof of payment.</p>
      {data?.memberships?.map((member: any) => <MembershipReview key={`${member.id}-${member.status}-${member.reference}`} member={member} busy={busy} save={save} />)}
      {data?.memberships?.length === 0 && <p>No artist accounts yet.</p>}
    </section>
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Price-matched track checkouts</h2>
      <p className="text-mr-muted">Create a separate reusable Tide Instant Checkout link for each track. Verify the product, recipient and exact GBP price in Tide. Do not reuse the artist joining-fee link. The website cannot create links or verify payments automatically.</p>
      {data?.tracks.map((track: any) => <CheckoutSetting key={`${track.id}-${track.configuredPrice}-${track.checkoutUrl}`} track={track} busy={busy} save={save} />)}
      {data?.tracks.length === 0 && <p>No artist tracks yet.</p>}
    </section>
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Verify music-sale payments</h2>
      <p className="font-semibold">Verified GBP revenue (latest 200 orders): {formatCurrency(data?.orders.filter((o: any) => o.status === 'completed').reduce((n: number, o: any) => n + o.amountCents, 0) || 0, 'GBP')}</p>
      <p className="text-mr-muted">Check Tide itself before approving. Confirm the reference, buyer, product, GBP amount and successful payment status. Approving grants access and records the artist’s 80% share; it does not transfer a payout.</p>
      {data?.orders.map((order: any) => <ReceiptReview key={`${order.id}-${order.status}`} order={order} busy={busy} save={save} />)}
      {data?.orders.length === 0 && <p>No Tide music orders yet.</p>}
    </section>
  </div>
}

function MembershipReview({ member, busy, save }: any) {
  const [verified, setVerified] = useState(false)
  return <div className="card p-5 space-y-3">
    <h3 className="font-bold">{member.artistName} — {formatCurrency(ARTIST_MEMBERSHIP_FEE_PENCE, 'GBP')}</h3>
    <p className="break-all">{member.email}</p>
    <p>Founder status: <strong>{member.status}</strong> · One-time £25 GBP; no founder renewal fee</p>
    <p className="break-all">Payment reference: {member.reference || 'Not submitted'}</p>
    {member.status === 'pending' && <>
      <label className="flex gap-2"><input type="checkbox" checked={verified} onChange={e => setVerified(e.target.checked)} /> I verified this successful £25 GBP membership payment in Tide, including recipient, artist email and unique reference.</label>
      <button disabled={busy || !verified} className="btn-primary" onClick={() => save({
        action: 'approve_membership', artistId: member.id, amountPence: ARTIST_MEMBERSHIP_FEE_PENCE, verified,
      })}>Verify payment and activate founder upgrade</button>
      <button type="button" disabled={busy} className="block underline text-sm" onClick={() => {
        if (window.confirm('Reject this founder reference? Account and music are preserved. This does not issue a refund.')) save({ action: 'reject_membership', artistId: member.id })
      }}>Reject upgrade reference</button>
    </>}
  </div>
}

function CheckoutSetting({ track, busy, save }: any) {
  const [url, setUrl] = useState(track.checkoutUrl || '')
  const [verified, setVerified] = useState(false)
  const eligible = track.currency === 'GBP' && track.priceCents >= 500 && track.priceCents <= 300000
  return <form className="card p-5 space-y-3" onSubmit={e => { e.preventDefault(); save({ action: 'configure', trackId: track.id, url: url.trim(), amountPence: track.priceCents, verified }) }}>
    <h3 className="font-bold">{track.title} — {formatCurrency(track.priceCents, track.currency)}</h3>
    {!eligible ? <p className="text-amber-200">The artist must explicitly set a new eligible GBP price. Legacy USD prices are preserved, not converted.</p> : <>
      <label className="block">Reusable Tide checkout URL
        <input type="url" required value={url} onChange={e => { setUrl(e.target.value); setVerified(false) }} className="mr-input block w-full mt-2" placeholder="https://pay.tide.co/…" />
      </label>
      <label className="flex gap-2"><input type="checkbox" required checked={verified} onChange={e => setVerified(e.target.checked)} /> I verified this is reusable and matches this product, recipient and exact {formatCurrency(track.priceCents, 'GBP')} amount.</label>
      <button disabled={busy || !verified} className="btn-primary">Save verified checkout</button>
    </>}
    {track.checkoutUrl && <button type="button" disabled={busy} className="block underline text-sm" onClick={() => save({ action: 'configure', trackId: track.id, url: '', amountPence: track.priceCents })}>Disable this checkout</button>}
  </form>
}

function ReceiptReview({ order, busy, save }: any) {
  const [verified, setVerified] = useState(false)
  const active = ['pending', 'submitted'].includes(order.status)
  return <div className="card p-5 space-y-3">
    <h3 className="font-bold">{order.title} — {formatCurrency(order.amountCents, order.currency)}</h3>
    <p className="break-all text-sm">MR-{order.id}</p>
    <p className="break-all">{order.buyerEmail} · {order.status}</p>
    <p className="break-all">Tide reference: {order.reference || 'Not submitted'}</p>
    {order.status === 'submitted' && <>
      <label className="flex gap-2"><input type="checkbox" checked={verified} onChange={e => setVerified(e.target.checked)} /> I checked this successful payment in Tide and verified buyer, reference, product and amount.</label>
      <button disabled={busy || !verified} className="btn-primary" onClick={() => save({ action: 'approve', orderId: order.id, verified })}>Confirm payment and unlock track</button>
    </>}
    {active && <button disabled={busy} className="block underline text-sm" onClick={() => {
      if (window.confirm('Reject this order? This does not issue a refund. If money was received, resolve the payment in Tide separately.')) save({ action: 'reject', orderId: order.id })
    }}>Reject order (no automatic refund)</button>}
  </div>
}
