'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { signIn } from 'next-auth/react'

export default function FanSignupPage() {
  const router = useRouter()
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, role: 'fan' }),
    })

    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Signup failed')
      setLoading(false)
      return
    }

    const result = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    })

    if (result?.error) {
      router.push('/login')
      return
    }

    router.push('/browse')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-pm-black flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-3 mb-10">
          <Image src="/logo.jpg" alt="Musica Republica" width={36} height={36} className="rounded-lg object-contain bg-white p-0.5" />
          <span className="font-display font-bold text-sm text-mr-white tracking-wide">Musica Republica</span>
        </Link>

        <div className="card p-8">
          <h1 className="font-display font-bold text-2xl mb-1">Join as a fan</h1>
          <p className="text-sm text-pm-muted mb-8">Discover and support independent artists.</p>

          {error && (
            <div className="mb-6 bg-red-500/10 border border-red-500/25 rounded-lg px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="pm-label">Full name</label>
              <input className="pm-input" type="text" required value={form.fullName}
                onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))} placeholder="Your name" />
            </div>
            <div>
              <label className="pm-label">Email</label>
              <input className="pm-input" type="email" required value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="you@example.com" />
            </div>
            <div>
              <label className="pm-label">Password</label>
              <input className="pm-input" type="password" required minLength={8} value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="Min. 8 characters" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-pm-muted">
            Already have an account?{' '}
            <Link href="/login" className="text-pm-gold hover:underline">Sign in</Link>
          </p>
          <p className="mt-2 text-center text-sm text-pm-muted">
            Are you an artist?{' '}
            <Link href="/signup/artist" className="text-pm-gold hover:underline">Artist signup</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
