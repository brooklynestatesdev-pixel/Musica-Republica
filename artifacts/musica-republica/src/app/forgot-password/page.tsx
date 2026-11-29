'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [devUrl, setDevUrl] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error || 'Something went wrong')
      return
    }

    setSubmitted(true)
    if (data.resetUrl) setDevUrl(data.resetUrl)
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="card p-8 sm:p-10">
          {submitted ? (
            <div className="text-center">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
                style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9d5cf7" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <h2 className="font-display font-bold text-xl mb-2">Check your email</h2>
              <p className="text-sm text-mr-muted mb-6">
                If <span className="text-mr-light">{email}</span> is registered, we've sent a password reset link. It expires in 1 hour.
              </p>

              {devUrl && (
                <div className="mb-6 p-4 rounded-xl text-left" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  <p className="text-xs font-semibold text-amber-400 mb-2">Dev mode — no SMTP configured</p>
                  <p className="text-xs text-mr-muted mb-2">Use this link to reset the password:</p>
                  <a href={devUrl} className="text-xs text-mr-purple-lt break-all hover:underline">{devUrl}</a>
                </div>
              )}

              <Link href="/login" className="text-sm text-mr-purple-lt hover:underline">
                ← Back to login
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="font-display font-bold text-2xl mb-1.5">Forgot your password?</h1>
                <p className="text-sm text-mr-muted">Enter your email and we'll send you a reset link.</p>
              </div>

              {error && <div className="form-error mb-5">{error}</div>}

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div>
                  <label className="mr-label">Email address</label>
                  <input
                    className="mr-input"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Sending…' : 'Send reset link'}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-mr-muted">
                <Link href="/login" className="text-mr-purple-lt hover:underline">← Back to login</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
