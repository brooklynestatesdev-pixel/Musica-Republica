'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Suspense } from 'react'
import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'

function SuccessInner() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const sessionId = searchParams?.get('session_id') || ''
  const [phase, setPhase] = useState<'polling' | 'signing_in' | 'done' | 'token_expired' | 'failed' | 'error'>('polling')
  const [email, setEmail] = useState('')
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const attemptsRef = useRef(0)

  useEffect(() => {
    if (!sessionId) {
      setPhase('error')
      return
    }

    async function poll() {
      attemptsRef.current++
      if (attemptsRef.current > 60) {
        // 5 minutes of polling — give up
        if (pollRef.current) clearInterval(pollRef.current)
        setPhase('error')
        return
      }

      try {
        const res = await fetch(`/api/founding-artist/status?session_id=${sessionId}`)
        const data = await res.json()

        if (data.status === 'completed' && data.token && data.email) {
          if (pollRef.current) clearInterval(pollRef.current)
          setEmail(data.email)
          setPhase('signing_in')

          const result = await signIn('credentials', {
            redirect: false,
            email: data.email,
            oneTimeToken: data.token,
          })

          if (result?.ok) {
            trackEvent('founding_artist_completed', {
              payment_flow: 'stripe',
              destination: 'artist_dashboard',
            })
            setPhase('done')
            setTimeout(() => router.push('/artist/dashboard'), 1500)
          } else {
            setPhase('token_expired')
          }
        } else if (data.status === 'token_expired') {
          if (pollRef.current) clearInterval(pollRef.current)
          setEmail(data.email || '')
          setPhase('token_expired')
        } else if (data.status === 'failed') {
          if (pollRef.current) clearInterval(pollRef.current)
          setPhase('failed')
        }
        // else still 'awaiting_payment' — keep polling
      } catch {
        // network hiccup — keep polling
      }
    }

    poll()
    pollRef.current = setInterval(poll, 5000)
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [sessionId, router])

  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    background: '#07091a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 24px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  }
  const cardStyle: React.CSSProperties = {
    background: '#0e1229',
    border: '1px solid #1e2445',
    borderRadius: 24,
    padding: '56px 48px',
    maxWidth: 520,
    width: '100%',
    textAlign: 'center',
  }

  if (phase === 'polling' || phase === 'signing_in') {
    return (
      <div style={containerStyle}>
        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        `}</style>
        <div style={cardStyle}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            border: '3px solid rgba(124,58,237,0.2)',
            borderTopColor: '#7c3aed',
            animation: 'spin 0.9s linear infinite',
            margin: '0 auto 32px',
          }} />
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 12 }}>
            {phase === 'signing_in' ? 'Signing you in…' : 'Confirming your payment…'}
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.55)', lineHeight: 1.65, margin: 0 }}>
            {phase === 'signing_in'
              ? 'Almost there — taking you to your dashboard.'
              : 'This usually takes just a moment. Please stay on this page.'}
          </p>
        </div>
      </div>
    )
  }

  if (phase === 'done') {
    return (
      <div style={containerStyle}>
        <div style={{ ...cardStyle, border: '1px solid rgba(245,158,11,0.35)' }}>
          <div style={{ fontSize: 64, marginBottom: 24 }}>🏅</div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 12 }}>
            Welcome, Founding Artist!
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.6)', lineHeight: 1.65 }}>
            Your application is submitted and payment confirmed. Redirecting to your dashboard…
          </p>
        </div>
      </div>
    )
  }

  if (phase === 'token_expired') {
    return (
      <div style={containerStyle}>
        <div style={cardStyle}>
          <div style={{ fontSize: 48, marginBottom: 24 }}>🔑</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 12 }}>
            Payment Confirmed
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.6)', lineHeight: 1.65, marginBottom: 32 }}>
            Your Founding Artist account has been created. Please log in to access your dashboard.
          </p>
          <Link href={`/login${email ? `?email=${encodeURIComponent(email)}` : ''}`} style={{
            display: 'inline-block',
            background: '#7c3aed',
            color: '#fff',
            fontWeight: 700,
            fontSize: 15,
            padding: '14px 32px',
            borderRadius: 12,
            textDecoration: 'none',
          }}>
            Log In →
          </Link>
        </div>
      </div>
    )
  }

  if (phase === 'failed') {
    return (
      <div style={containerStyle}>
        <div style={{ ...cardStyle, border: '1px solid rgba(239,68,68,0.3)' }}>
          <div style={{ fontSize: 48, marginBottom: 24 }}>❌</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 12 }}>
            Payment Failed
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.6)', lineHeight: 1.65, marginBottom: 32 }}>
            Your payment was not completed. No account has been created and you have not been charged.
          </p>
          <Link href="/founding-artists" style={{
            display: 'inline-block',
            background: '#e91e8c',
            color: '#fff',
            fontWeight: 700,
            fontSize: 15,
            padding: '14px 32px',
            borderRadius: 12,
            textDecoration: 'none',
          }}>
            Try Again →
          </Link>
        </div>
      </div>
    )
  }

  // error / unknown
  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={{ fontSize: 48, marginBottom: 24 }}>⚠️</div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 12 }}>
          Something went wrong
        </h1>
        <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.6)', lineHeight: 1.65, marginBottom: 32 }}>
          If you were charged, your account was created. Please try logging in, or email us at{' '}
          <a href="mailto:build@musicarepublica.com" style={{ color: '#a78bfa' }}>build@musicarepublica.com</a>.
        </p>
        <Link href="/login" style={{
          display: 'inline-block',
          background: '#7c3aed',
          color: '#fff',
          fontWeight: 700,
          fontSize: 15,
          padding: '14px 32px',
          borderRadius: 12,
          textDecoration: 'none',
        }}>
          Log In
        </Link>
      </div>
    </div>
  )
}

export default function FoundingArtistSuccess() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', background: '#07091a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 16 }}>Loading…</div>
      </div>
    }>
      <SuccessInner />
    </Suspense>
  )
}
