'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

export default function TrackPricingPage() {
  const [tracks, setTracks] = useState<any[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { (async () => {
    try {
      const r = await fetch('/api/artist/me'); const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      setTracks(d.tracks)
    } catch (e: any) { setError(e.message || 'Could not load tracks.') }
  })() }, [])
  return <div className="space-y-6">
    <h1 className="text-3xl font-bold">Track prices in GBP</h1>
    <p className="text-mr-muted">Tide supports £5–£3,000 per checkout. Setting a GBP price is a new price, not a currency conversion. Existing orders and historical USD earnings are unchanged. Every price change disables the old checkout until the team adds a matching Tide link.</p>
    {error && <p role="alert" className="text-red-300">{error}</p>}
    {!tracks && !error && <p>Loading…</p>}
    {tracks?.filter(t => !t.isDemo).map(t => <TrackPrice key={t.id} track={t} />)}
    {tracks?.length === 0 && <Link href="/artist/dashboard/upload" className="underline">Upload a track</Link>}
  </div>
}

function TrackPrice({ track }: { track: any }) {
  const [price, setPrice] = useState(track.currency === 'GBP' ? (track.priceCents / 100).toFixed(2) : '')
  const [currency, setCurrency] = useState(track.currency)
  const [currentPrice, setCurrentPrice] = useState(track.priceCents)
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage('')
    try {
      if (!/^\d+(?:\.\d{1,2})?$/.test(price)) throw new Error('Enter an amount with up to two decimal places.')
      const r = await fetch(`/api/tracks/${track.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ priceCents: Math.round(Number(price) * 100), currency: 'GBP' }) })
      const d = await r.json(); if (!r.ok) throw new Error(d.error)
      setCurrency('GBP'); setCurrentPrice(Math.round(Number(price) * 100)); setFailed(false)
      setMessage('GBP price saved. Ask the team to configure a matching reusable Tide checkout link.')
    } catch (e: any) { setFailed(true); setMessage(e.message || 'Could not save.') }
    finally { setBusy(false) }
  }
  return <form onSubmit={save} className="card p-5 space-y-4">
    <h2 className="font-bold text-xl">{track.title}</h2>
    <p>Current price: {formatCurrency(currentPrice, currency)} ({currency})</p>
    <label className="block">New price (GBP)
      <input type="number" required min="5" max="3000" step="0.01" className="mr-input block w-full mt-2" value={price} onChange={e => { setPrice(e.target.value); setAgreed(false) }} />
    </label>
    <label className="flex gap-2"><input type="checkbox" required checked={agreed} onChange={e => setAgreed(e.target.checked)} /> I am setting this GBP price explicitly. No exchange-rate conversion will be performed.</label>
    <button disabled={busy || !agreed} className="btn-primary">{busy ? 'Saving…' : 'Save GBP price'}</button>
    {message && <p role={failed ? 'alert' : 'status'} className={failed ? 'text-red-300' : 'text-green-300'}>{message}</p>}
  </form>
}
