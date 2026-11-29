'use client'
import { useEffect, useState } from 'react'
export default function SupportInbox() {
  const [items, setItems] = useState<any[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { fetch('/api/admin/support', { cache: 'no-store' }).then(async r => {
    const body = await r.json()
    if (!r.ok) throw new Error(body.error)
    setItems(body)
  }).catch(e => setError(e.message)) }, [])
  return <main className="max-w-3xl mx-auto px-5 py-10 space-y-5">
    <h1 className="text-3xl font-bold">Support messages</h1>
    {error && <p role="alert">{error}</p>}
    {!error && !items && <p>Loading…</p>}
    {items?.length === 0 && <p>No saved support messages.</p>}
    {items?.map(item => <article className="card p-5 space-y-3" key={item.id}>
      <h2 className="font-bold">{item.name} · {item.type}</h2>
      <p className="break-all">{item.email} · {new Date(item.created_at).toLocaleString()}</p>
      <p className="whitespace-pre-wrap break-words">{item.message}</p>
    </article>)}
  </main>
}
