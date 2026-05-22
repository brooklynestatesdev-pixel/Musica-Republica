'use client'

export const dynamic = 'force-dynamic'

import { useState, Suspense, useEffect } from 'react'
import { signIn, useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import PasswordInput from '@/components/PasswordInput'

function SocialDivider() {
  return (
    <div className="relative my-7 flex items-center gap-3">
      <div className="flex-1 h-px bg-mr-border" />
      <span className="text-xs text-mr-muted flex-shrink-0 px-1">or continue with</span>
      <div className="flex-1 h-px bg-mr-border" />
    </div>
  )
}

const GOOGLE_ICON = (
  <svg width="18" height="18" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
)

const FACEBOOK_ICON = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
)

const APPLE_ICON = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
  </svg>
)

function SocialButtons({ callbackUrl }: { callbackUrl: string }) {
  const [googleLoading, setGoogleLoading] = useState(false)
  const [googleAvailable, setGoogleAvailable] = useState(false)

  useEffect(() => {
    fetch('/api/auth/providers')
      .then(r => r.json())
      .then(data => {
        if (data && typeof data === 'object' && 'google' in data) {
          setGoogleAvailable(true)
        }
      })
      .catch(() => {})
  }, [])

  async function handleGoogle() {
    if (!googleAvailable || googleLoading) return
    setGoogleLoading(true)
    await signIn('google', { callbackUrl: '/auth/complete-profile' })
  }

  return (
    <div className="grid grid-cols-3 gap-3">

      {/* Google — active when configured */}
      <button
        type="button"
        onClick={handleGoogle}
        disabled={!googleAvailable || googleLoading}
        title={googleAvailable ? 'Sign in with Google' : 'Google sign-in — coming soon'}
        className="relative flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-medium text-mr-light transition-all duration-200 hover:bg-white/5 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ border: '1px solid #1e2445' }}
      >
        {googleLoading
          ? <div className="w-4 h-4 rounded-full border-2 border-mr-purple border-t-transparent animate-spin" />
          : GOOGLE_ICON}
        <span className="hidden sm:inline">Google</span>
        {!googleAvailable && (
          <span className="absolute -top-2 -right-2 text-[9px] bg-amber-500 text-black px-1.5 py-0.5 rounded-full font-bold leading-tight">
            Soon
          </span>
        )}
      </button>

      {/* Facebook — coming soon */}
      <button
        type="button"
        disabled
        title="Facebook Login — Coming Soon"
        className="relative flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-medium text-mr-light cursor-not-allowed"
        style={{ border: '1px solid #1e2445', opacity: 0.45 }}
      >
        {FACEBOOK_ICON}
        <span className="hidden sm:inline">Facebook</span>
        <span className="absolute -top-2.5 -right-2.5 text-[9px] bg-amber-500 text-black px-1.5 py-0.5 rounded-full font-bold leading-tight whitespace-nowrap">
          Soon
        </span>
      </button>

      {/* Apple — coming soon */}
      <button
        type="button"
        disabled
        title="Apple Login — Coming Soon"
        className="relative flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-medium text-mr-light cursor-not-allowed"
        style={{ border: '1px solid #1e2445', opacity: 0.45 }}
      >
        {APPLE_ICON}
        <span className="hidden sm:inline">Apple</span>
        <span className="absolute -top-2.5 -right-2.5 text-[9px] bg-amber-500 text-black px-1.5 py-0.5 rounded-full font-bold leading-tight whitespace-nowrap">
          Soon
        </span>
      </button>

    </div>
  )
}

function LoginForm() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams?.get('callbackUrl') || '/artist/dashboard'

  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'authenticated') {
      const user = session?.user as any
      if (user?.needsProfileComplete) {
        router.replace('/auth/complete-profile')
      } else if (user?.role === 'artist') {
        router.replace('/artist/dashboard')
      } else {
        router.replace(callbackUrl)
      }
    }
  }, [status, session, router, callbackUrl])

  const errorParam = searchParams?.get('error')
  useEffect(() => {
    if (errorParam === 'OAuthAccountNotLinked') {
      setError('This email is already registered. Please sign in with your email and password instead.')
    } else if (errorParam === 'OAuthCallbackError') {
      setError('Sign-in was cancelled or failed. Please try again.')
    } else if (errorParam) {
      setError('Sign-in failed. Please try again.')
    }
  }, [errorParam])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    })

    if (result?.error) {
      setError('Invalid email or password')
      setLoading(false)
      return
    }

    router.push(callbackUrl)
    router.refresh()
  }

  return (
    <div className="relative min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-16 overflow-hidden">
      {/* Stage lights bokeh: portal, entry, anticipation */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
        <img
          src="/cinematic/stage-lights-bokeh.jpg"
          alt=""
          aria-hidden
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.07, objectPosition: 'center' }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(7,9,26,0.80) 0%, rgba(7,9,26,0.55) 50%, rgba(7,9,26,0.80) 100%)' }} />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 60% at 50% 50%, rgba(124,58,237,0.06) 0%, transparent 70%)' }} />
      </div>
      <div className="w-full max-w-md relative z-10">
        <div className="card p-8 sm:p-10">
          <h1 className="font-display font-bold text-2xl mb-1.5">Welcome back</h1>
          <p className="text-sm text-mr-muted mb-8">Sign in to your account to continue.</p>

          {error && <div className="form-error mb-6">{error}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="mr-label">Email address</label>
              <input
                className="mr-input"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="mr-label !mb-0">Password</label>
                <Link href="/forgot-password" className="text-xs text-mr-muted hover:text-mr-purple-lt transition-colors">
                  Forgot password?
                </Link>
              </div>
              <PasswordInput
                required
                autoComplete="current-password"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="Your password"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary mt-1">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <SocialDivider />
          <SocialButtons callbackUrl={callbackUrl} />

          <p className="mt-7 text-center text-sm text-mr-muted">
            No account?{' '}
            <Link href="/signup/artist" className="text-mr-purple-lt hover:underline">Sign up as artist</Link>
            {' · '}
            <Link href="/signup/fan" className="text-mr-purple-lt hover:underline">Sign up as fan</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
