'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

const GENRES = [
  'Hip-Hop', 'R&B / Soul', 'Pop', 'Electronic / Dance', 'Afrobeats',
  'Reggae / Dancehall', 'Latin', 'Rock', 'Jazz / Blues', 'Classical', 'Other',
]

export default function CompleteProfilePage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()

  const [step, setStep] = useState<'role' | 'details'>('role')
  const [role, setRole] = useState<'artist' | 'fan' | ''>('')
  const [form, setForm] = useState({ fullName: '', artistName: '', genre: '', bio: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login')
      return
    }
    if (status === 'authenticated') {
      const user = session?.user as any
      if (!user?.needsProfileComplete) {
        if (user?.role === 'artist') router.replace('/artist/dashboard')
        else router.replace('/fan/library')
      }
      if (user?.name) setForm(f => ({ ...f, fullName: user.name || '' }))
    }
  }, [status, session, router])

  if (status === 'loading' || status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-mr-purple border-t-transparent animate-spin" />
      </div>
    )
  }

  const user = session?.user as any

  async function handleFinish(e: React.FormEvent) {
    e.preventDefault()
    if (!role) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/complete-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, ...form }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save profile')

      await update({
        role,
        needsProfileComplete: false,
        artistId: data.artistId,
        artistSlug: data.artistSlug,
      })

      if (role === 'artist') router.replace('/artist/dashboard')
      else router.replace('/browse')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.12) 0%, transparent 70%), #07091a' }}>
      <div className="w-full max-w-lg">
        <div className="card p-8 sm:p-10">
          {/* Avatar + greeting */}
          <div className="flex flex-col items-center mb-8">
            {user?.image ? (
              <Image src={user.image} alt={user.name || ''} width={72} height={72}
                className="rounded-full ring-2 ring-mr-purple/40 mb-4 object-cover" />
            ) : (
              <div className="w-18 h-18 rounded-full bg-mr-surface flex items-center justify-center ring-2 ring-mr-purple/40 mb-4"
                style={{ width: 72, height: 72 }}>
                <span className="text-2xl font-bold text-mr-purple">
                  {(user?.name || user?.email || 'U')[0].toUpperCase()}
                </span>
              </div>
            )}
            <h1 className="font-display font-bold text-2xl text-center mb-1">
              Welcome, {user?.name?.split(' ')[0] || 'there'}!
            </h1>
            <p className="text-sm text-mr-muted text-center">
              Just one more step — tell us how you'll use Musica Republica.
            </p>
          </div>

          {error && <div className="form-error mb-6">{error}</div>}

          {step === 'role' && (
            <div className="flex flex-col gap-4">
              <button type="button"
                onClick={() => { setRole('artist'); setStep('details') }}
                className="group relative flex items-start gap-4 p-5 rounded-2xl border transition-all duration-200 text-left"
                style={{ borderColor: role === 'artist' ? '#7c3aed' : '#1e2445', background: role === 'artist' ? 'rgba(124,58,237,0.08)' : 'transparent' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(124,58,237,0.15)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9d5cf7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18V5l12-2v13" />
                    <circle cx="6" cy="18" r="3" />
                    <circle cx="18" cy="16" r="3" />
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-white mb-0.5">I'm an Artist</div>
                  <div className="text-xs text-mr-muted leading-relaxed">Upload tracks, set your own prices, and get paid directly by your fans. Keep 90% of every sale.</div>
                </div>
              </button>

              <button type="button"
                onClick={() => { setRole('fan'); setStep('details') }}
                className="group relative flex items-start gap-4 p-5 rounded-2xl border transition-all duration-200 text-left"
                style={{ borderColor: role === 'fan' ? '#7c3aed' : '#1e2445', background: role === 'fan' ? 'rgba(124,58,237,0.08)' : 'transparent' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(96,165,250,0.12)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-white mb-0.5">I'm a Fan</div>
                  <div className="text-xs text-mr-muted leading-relaxed">Discover and purchase music directly from independent artists. Support the artists you love.</div>
                </div>
              </button>
            </div>
          )}

          {step === 'details' && (
            <form onSubmit={handleFinish} className="flex flex-col gap-5">
              <div>
                <label className="mr-label">Your name</label>
                <input className="mr-input" type="text" required
                  value={form.fullName}
                  onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
                  placeholder="Your full name" />
              </div>

              {role === 'artist' && (
                <>
                  <div>
                    <label className="mr-label">Artist / stage name</label>
                    <input className="mr-input" type="text" required
                      value={form.artistName}
                      onChange={e => setForm(f => ({ ...f, artistName: e.target.value }))}
                      placeholder="How you'll appear to fans" />
                  </div>

                  <div>
                    <label className="mr-label">Primary genre</label>
                    <select className="mr-input"
                      value={form.genre}
                      onChange={e => setForm(f => ({ ...f, genre: e.target.value }))}>
                      <option value="">Select a genre…</option>
                      {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="mr-label">Short bio <span className="text-mr-muted font-normal">(optional)</span></label>
                    <textarea className="mr-input resize-none" rows={3}
                      value={form.bio}
                      onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                      placeholder="Tell fans a little about yourself…" />
                  </div>
                </>
              )}

              <div className="flex gap-3 mt-1">
                <button type="button" onClick={() => setStep('role')}
                  className="btn-secondary flex-shrink-0 px-4 py-2.5 text-sm">
                  ← Back
                </button>
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                  {loading ? 'Saving…' : role === 'artist' ? 'Launch my profile' : 'Start exploring'}
                </button>
              </div>
            </form>
          )}

          <button type="button" onClick={() => signOut({ callbackUrl: '/' })}
            className="mt-6 w-full text-center text-xs text-mr-muted hover:text-white transition-colors">
            Sign out and use a different account
          </button>
        </div>
      </div>
    </div>
  )
}
