'use client'

export const dynamic = 'force-dynamic'

import { useState, Suspense } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import PasswordInput from '@/components/PasswordInput'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams?.get('callbackUrl') || '/artist/dashboard'

  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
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
                <Link
                  href="/forgot-password"
                  className="text-xs text-mr-muted hover:text-mr-purple-lt transition-colors"
                >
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
