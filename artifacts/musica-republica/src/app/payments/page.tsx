'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

export default function PaymentOrders() {
  const [orders, setOrders] = useState<any[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { (async () => {
    try {
      const r = await fetch('/api/payments/orders', { cache: 'no-store' }); const data = await r.json()
      if (!r.ok) throw new Error(data.error)
      setOrders(data)
    } catch (e: any) { setError(e.message || 'Could not load payment orders.') }
  })() }, [])
  return <main className="max-w-3xl min-h-screen mx-auto px-5 py-12">
    <h1 className="text-3xl font-bold mb-6">My Tide payment orders</h1>
    <p className="text-mr-muted mb-6">Track payment status and submit receipts here. Only verified payments unlock music.</p>
    {error && <p role="alert">{error} <Link href="/login" className="underline">Sign in</Link></p>}
    {!orders && !error && <p>Loading…</p>}
    {orders?.length === 0 && <p>No Tide orders yet. <Link href="/browse" className="underline">Browse music</Link></p>}
    {orders?.map(o => <Link key={o.id} href={`/payments/${o.id}`} className="card p-5 block mb-3">
      <strong>{o.title}</strong><p>{formatCurrency(o.amountCents, o.currency)} · {o.status}</p>
    </Link>)}
    <Link href="/fan/library" className="block mt-6 underline">My music library</Link>
  </main>
}
