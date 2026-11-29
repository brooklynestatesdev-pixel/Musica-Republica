'use client'
import { useParams } from 'next/navigation'
import { useState } from 'react'
export default function UnsubscribePage() {
  const token = useParams<{ token: string }>()?.token
  const [message, setMessage] = useState('')
  return <main className="max-w-lg mx-auto px-5 py-16 space-y-5">
    <h1 className="text-3xl font-bold">Unsubscribe from marketing</h1>
    <p>Stop optional marketing email. Essential account and payment messages are separate.</p>
    <button className="btn-primary" onClick={async () => {
      try {
        const r = await fetch('/api/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) })
        setMessage(r.ok ? 'You are unsubscribed from marketing email.' : 'This link is invalid. Contact support.')
      } catch { setMessage('Could not unsubscribe. Please try again.') }
    }}>Confirm unsubscribe</button><p role="status">{message}</p>
  </main>
}
