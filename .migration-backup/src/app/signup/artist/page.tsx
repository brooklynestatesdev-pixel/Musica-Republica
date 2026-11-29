'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import PasswordInput from '@/components/PasswordInput'
import PasswordStrength from '@/components/PasswordStrength'
import { trackEvent } from '@/lib/analytics'

const GENRES = ['Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Classical', 'Country', 'Latin', 'Afrobeats', 'Soul', 'Indie', 'Metal', 'Reggae', 'Other']

function getCookie(name: string): string {
  if (typeof document === 'undefined') return ''
  const match = document.cookie.match(new RegExp('(?:^|;)\\s*' + name + '\\s*=\\s*([^;]+)'))
  return match ? decodeURIComponent(match[1].trim()) : ''
}

function SocialDivider() {
  return (
    <div className="relative my-7 flex items-center gap-3">
      <div className="flex-1 h-px bg-mr-border" />
      <span className="text-xs text-mr-muted flex-shrink-0 px-1">or continue with</span>
      <div className="flex-1 h-px bg-mr-border" />
    </div>
  )
}

function SocialButtons() {
  const notify = (provider: string) =>
    alert(`${provider} sign-in is coming soon. Create your account with email for now.`)

  return (
    <div className="grid grid-cols-3 gap-3">
      <button type="button" onClick={() => notify('Google')}
        className="flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-medium text-mr-light transition-all duration-200 hover:bg-white/5 hover:text-white"
        style={{ border: '1px solid #1e2445' }}>
        <svg width="16" height="16" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        <span className="hidden sm:inline">Google</span>
      </button>
      <button type="button" onClick={() => notify('Facebook')}
        className="flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-medium text-mr-light transition-all duration-200 hover:bg-white/5 hover:text-white"
        style={{ border: '1px solid #1e2445' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#1877F2">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
        <span className="hidden sm:inline">Facebook</span>
      </button>
      <button type="button" onClick={() => notify('Apple')}
        className="flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-medium text-mr-light transition-all duration-200 hover:bg-white/5 hover:text-white"
        style={{ border: '1px solid #1e2445' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
        </svg>
        <span className="hidden sm:inline">Apple</span>
      </button>
    </div>
  )
}

function ArtistSignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [referralCode, setReferralCode] = useState('')
  const [referralSource, setReferralSource] = useState<'url' | 'cookie' | 'manual' | ''>('')
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', artistName: '', genre: '', bio: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [marketingConsent, setMarketingConsent] = useState(false)

  // Resolve referral code: URL param takes priority, then cookie, then nothing
  useEffect(() => {
    const urlRef = searchParams?.get('ref') || ''
    if (urlRef) {
      setReferralCode(urlRef)
      setReferralSource('url')
    } else {
      const cookieRef = getCookie('mr_ref')
      if (cookieRef) {
        setReferralCode(cookieRef)
        setReferralSource('cookie')
      }
    }
  }, [searchParams])

  const update = (field: string, val: string) =>
    setForm(prev => ({ ...prev, [field]: val }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const trimmedCode = referralCode.trim()

    const res = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        marketingConsent,
        ...form,
        role: 'artist',
        referralCode: trimmedCode || undefined,
      }),
    })

    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Signup failed')
      setLoading(false)
      return
    }

    // Clear cookie after successful signup
    document.cookie = 'mr_ref=; Max-Age=0; Path=/'

    const result = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    })

    if (result?.error) {
      router.push('/login')
      return
    }

    trackEvent('signup_completed', {
      role: 'artist',
      genre: form.genre || 'not_selected',
      referral_source: referralSource || 'none',
      has_referral: Boolean(trimmedCode),
    })
    router.push('/artist/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card p-8 sm:p-10">
          <h1 className="font-display font-bold text-2xl mb-1.5">Start selling your music</h1>
          <p className="text-sm text-mr-muted mb-8">Start with a seven-day artist trial. Normal membership is €10 per month; no automatic charge is made. Monthly EUR checkout awaits an approved payment method. Founding Artist membership is a separate one-time £25 option.</p>

          {(referralSource === 'url' || referralSource === 'cookie') && referralCode && (
            <div className="form-info mb-6">
              🎉 You were referred by a fellow artist — welcome to Musica Republica!
            </div>
          )}
          {error && <div className="form-error mb-6">{error}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="mr-label">Full name</label>
              <input className="mr-input" type="text" autoComplete="name" required
                value={form.fullName} onChange={e => update('fullName', e.target.value)} placeholder="Jane Smith" />
            </div>
            <div>
              <label className="mr-label">Email address</label>
              <input className="mr-input" type="email" autoComplete="email" required
                value={form.email} onChange={e => update('email', e.target.value)} placeholder="jane@example.com" />
            </div>
            <div>
              <label className="mr-label">Password</label>
              <PasswordInput required autoComplete="new-password" minLength={8}
                value={form.password} onChange={e => update('password', e.target.value)} placeholder="Minimum 8 characters" />
              <PasswordStrength password={form.password} />
            </div>
            <div>
              <label className="mr-label">Artist name</label>
              <input className="mr-input" type="text" required
                value={form.artistName} onChange={e => update('artistName', e.target.value)} placeholder="Your stage name" />
            </div>
            <div>
              <label className="mr-label">Genre</label>
              <select className="mr-input" value={form.genre} onChange={e => update('genre', e.target.value)}>
                <option value="">Select your genre</option>
                {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="mr-label">
                Bio <span className="text-mr-muted font-normal text-xs">(optional)</span>
              </label>
              <textarea className="mr-input" rows={3}
                value={form.bio} onChange={e => update('bio', e.target.value)} placeholder="Tell fans about yourself…" />
            </div>
            <div>
              <label className="mr-label">
                Referral code <span className="text-mr-muted font-normal text-xs">(optional)</span>
              </label>
              <input className="mr-input" type="text"
                value={referralCode}
                onChange={e => { setReferralCode(e.target.value); setReferralSource('manual') }}
                placeholder="Enter a referral code if you have one" />
            </div>
            <label className="flex items-start gap-2 text-sm text-mr-muted"><input type="checkbox" checked={marketingConsent} onChange={e => setMarketingConsent(e.target.checked)} /> Email me optional music and platform updates. I can unsubscribe at any time.</label>
            <button type="submit" disabled={loading} className="btn-primary mt-1">
              {loading ? 'Creating account…' : 'Create artist account'}
            </button>
          </form>

          <SocialDivider />
          <SocialButtons />

          <p className="mt-7 text-center text-sm text-mr-muted">
            Already have an account?{' '}
            <Link href="/login" className="text-mr-purple-lt hover:underline">Sign in</Link>
          </p>
          <p className="mt-2 text-center text-sm text-mr-muted">
            Joining as a fan?{' '}
            <Link href="/signup/fan" className="text-mr-purple-lt hover:underline">Fan signup</Link>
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
