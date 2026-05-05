'use client'

export const dynamic = 'force-dynamic'

import { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import PasswordInput from '@/components/PasswordInput'
import PasswordStrength from '@/components/PasswordStrength'

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams?.get('token') ?? ''

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  if (!token) {
    return (
      <div className="text-center">
        <div className="form-error mb-4">Invalid reset link — no token found.</div>
        <Link href="/forgot-password" className="text-sm text-mr-purple-lt hover:underline">Request a new link →</Link>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error || 'Something went wrong')
      return
    }

    setSuccess(true)
    setTimeout(() => router.push('/login'), 3000)
  }

  if (success) {
    return (
      <div className="text-center">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
          style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h2 className="font-display font-bold text-xl mb-2">Password updated!</h2>
        <p className="text-sm text-mr-muted mb-1">Your password has been changed successfully.</p>
        <p className="text-xs text-mr-muted">Redirecting to login…</p>
      </div>
    )
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl mb-1.5">Set a new password</h1>
        <p className="text-sm text-mr-muted">Choose a strong password for your account.</p>
      </div>

      {error && <div className="form-error mb-5">{error}</div>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <label className="mr-label">New password</label>
          <PasswordInput
            required
            autoComplete="new-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
          />
          <PasswordStrength password={password} />
        </div>
        <div>
          <label className="mr-label">Confirm password</label>
          <PasswordInput
            required
            autoComplete="new-password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            placeholder="Repeat your new password"
          />
          {confirm && password !== confirm && (
            <p className="mt-1.5 text-xs" style={{ color: '#ef4444' }}>Passwords do not match</p>
          )}
          {confirm && password === confirm && confirm.length >= 8 && (
            <p className="mt-1.5 text-xs" style={{ color: '#22c55e' }}>Passwords match ✓</p>
          )}
        </div>
        <button type="submit" disabled={loading} className="btn-primary mt-1">
          {loading ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="card p-8 sm:p-10">
          <Suspense fallback={<div className="text-mr-muted text-sm">Loading…</div>}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
