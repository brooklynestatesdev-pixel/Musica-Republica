'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

export default function TideTrackPurchase({ track }: { track: {
  id: string; currency?: string; priceCents: number; checkoutReady?: boolean; isPurchased?: boolean
} }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function purchase() {
    setBusy(true); setError('')
    try {
      const r = await fetch('/api/purchase', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trackId: track.id }) })
      const data = await r.json()
      if (r.status === 401) { router.push(`/login?callbackUrl=/track/${track.id}`); return }
      if (!r.ok) throw new Error(data.error)
      router.push(data.alreadyPurchased ? '/fan/library' : `/payments/${data.orderId}`)
    } catch (e: any) { setError(e.message || 'Could not start payment.'); setBusy(false) }
  }
  if (track.isPurchased) return <Link href="/fan/library" className="btn-primary block text-center">Open in My Library</Link>
  return (
    <div>
      <button disabled={!track.checkoutReady || busy} onClick={purchase} className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed">
        {busy ? 'Preparing order…' : track.checkoutReady ? `Pay ${formatCurrency(track.priceCents, track.currency)} via Tide` : 'Tide checkout awaiting setup'}
      </button>
      <p role="status" className="text-sm text-mr-muted mt-3">
        {track.checkoutReady
          ? 'Payment is confirmed manually. Your music unlocks only after the team verifies your Tide payment.'
          : track.currency !== 'GBP'
            ? 'The artist needs to set a new GBP price before Tide payments can be enabled. This legacy price has not been converted.'
            : 'A reusable Tide payment link matching this track and price must be configured by the team.'}
      </p>
      {error && <p role="alert" className="text-red-300 text-sm mt-3">{error}</p>}
      <Link href="/payments" className="inline-block text-sm text-mr-purple-lt underline mt-3">My payment orders</Link>
    </div>
  )
}
