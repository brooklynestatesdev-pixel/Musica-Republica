'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { Suspense } from 'react'

const GENRES = ['Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Classical', 'Country', 'Latin', 'Afrobeats', 'Soul', 'Indie', 'Metal', 'Reggae', 'Other']

function ArtistSignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const referralCode = searchParams.get('ref')

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    artistName: '',
    genre: '',
    bio: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const update = (field: string, val: string) =>
    setForm(prev => ({ ...prev, [field]: val }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, role: 'artist', referralCode }),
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

    router.push('/artist/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-pm-black flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 font-display font-bold text-[15px] mb-10">
          <span className="w-2 h-2 rounded-full bg-pm-gold inline-block" />
          Musica Republica
        </Link>

        <div className="card p-8">
          <h1 className="font-display font-bold text-2xl mb-1">Start selling your music</h1>
          <p className="text-sm text-pm-muted mb-8">Create your artist account. Free to join.</p>

          {referralCode && (
            <div className="mb-6 bg-pm-gold/10 border border-pm-gold/25 rounded-lg px-4 py-3 text-sm text-pm-gold">
              You were referred by a fellow artist. Welcome!
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-500/10 border border-red-500/25 rounded-lg px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="pm-label">Full name</label>
              <input className="pm-input" type="text" required value={form.fullName}
                onChange={e => update('fullName', e.target.value)} placeholder="Jane Smith" />
            </div>
            <div>
              <label className="pm-label">Email</label>
              <input className="pm-input" type="email" required value={form.email}
                onChange={e => update('email', e.target.value)} placeholder="jane@example.com" />
            </div>
            <div>
              <label className="pm-label">Password</label>
              <input className="pm-input" type="password" required minLength={8} value={form.password}
                onChange={e => update('password', e.target.value)} placeholder="Min. 8 characters" />
            </div>
            <div>
              <label className="pm-label">Artist name</label>
              <input className="pm-input" type="text" required value={form.artistName}
                onChange={e => update('artistName', e.target.value)} placeholder="Your stage name" />
            </div>
            <div>
              <label className="pm-label">Genre</label>
              <select className="pm-input" value={form.genre} onChange={e => update('genre', e.target.value)}>
                <option value="">Select genre</option>
                {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="pm-label">Bio <span className="text-pm-muted normal-case">(optional)</span></label>
              <textarea className="pm-input resize-none" rows={3} value={form.bio}
                onChange={e => update('bio', e.target.value)} placeholder="Tell fans about yourself…" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? 'Creating account…' : 'Create artist account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-pm-muted">
            Already have an account?{' '}
            <Link href="/login" className="text-pm-gold hover:underline">Sign in</Link>
          </p>
          <p className="mt-2 text-center text-sm text-pm-muted">
            Joining as a fan?{' '}
            <Link href="/signup/fan" className="text-pm-gold hover:underline">Fan signup</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function ArtistSignupPage() {
  return (
    <Suspense>
      <ArtistSignupForm />
    </Suspense>
  )
}
