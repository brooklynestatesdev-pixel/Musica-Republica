'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { formatCurrency, formatDate } from '@/lib/utils'
import Footer from '@/components/Footer'
import { trackEvent } from '@/lib/analytics'

function ConfirmInner() {
  const searchParams = useSearchParams()
  const sessionId = searchParams?.get('session_id')
  const purchaseId = searchParams?.get('order_id') || searchParams?.get('purchase_id') || searchParams?.get('purchase')
  const confirmationQuery = new URLSearchParams(purchaseId ? { purchase_id: purchaseId } : sessionId ? { session_id: sessionId } : {}).toString()

  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!sessionId && !purchaseId) {
      setError('No order reference found.')
      setLoading(false)
      return
    }

    const controller = new AbortController()
    setLoading(true); setError('')
    fetch(`/api/order/confirm?${confirmationQuery}`, { signal: controller.signal, cache: 'no-store' })
      .then(async r => {
        const data = await r.json()
        if (!r.ok) throw new Error(r.status === 401
          ? 'Sign in to the account used for this purchase, then return to this link.'
          : 'No completed purchase is available in this account. Check My Orders for manual Tide verification, or contact support if you already paid. Do not pay again.')
        if (controller.signal.aborted) return
        if (data.status !== 'completed') throw new Error('This purchase still needs verification. Check My Orders; do not pay again.')
        trackEvent('purchase_completed', {
          amount_cents: data.amountCents ?? 0, currency: data.currency || 'gbp',
          is_demo: Boolean(data.stripeSessionId?.startsWith('demo')),
        })
        setOrder(data)
      })
      .catch(e => { if (!controller.signal.aborted) setError(e.message || 'Unable to load order details.') })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [sessionId, purchaseId, confirmationQuery])

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#07091a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20 }}>
      <div style={{
        width: 64, height: 64, borderRadius: '50%',
        border: '3px solid rgba(124,58,237,0.2)',
        borderTop: '3px solid #7c3aed',
        animation: 'spin 0.8s linear infinite',
      }} />
      <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.5)' }}>
        Loading your verified purchase…
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  if (error) return (
    <div style={{ minHeight: '100vh', background: '#07091a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 24px' }}>
      <div style={{ textAlign: 'center', maxWidth: 480 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Something went wrong</h1>
        <p style={{ color: 'rgba(255,255,255,0.55)', lineHeight: 1.65, marginBottom: 32 }}>{error}</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href={`/login?callbackUrl=${encodeURIComponent(`/order/confirm?${confirmationQuery}`)}`} className="underline">Sign in to purchasing account</Link>
          <Link href="/payments" className="underline">Check My Orders</Link>
          <Link href="/fan/library" style={{ display: 'inline-flex', alignItems: 'center', height: 44, padding: '0 24px', borderRadius: 10, background: '#7c3aed', color: '#fff', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
            Check My Library
          </Link>
          <Link href="/browse" style={{ display: 'inline-flex', alignItems: 'center', height: 44, padding: '0 24px', borderRadius: 10, background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.75)', border: '1px solid rgba(255,255,255,0.15)', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
            Browse Music
          </Link>
        </div>
      </div>
    </div>
  )

  const isDemo = order.stripeSessionId?.startsWith('demo')
  const artistEarnings = order.artistPayoutCents ?? Math.floor(order.amountCents * 0.8)
  const platformFee = order.platformFeeCents ?? Math.floor(order.amountCents * 0.2)

  return (
    <div style={{ minHeight: '100vh', background: '#07091a', color: '#fff' }}>
      <style>{`
        @keyframes checkPop { 0% { transform: scale(0); opacity: 0 } 60% { transform: scale(1.15) } 100% { transform: scale(1); opacity: 1 } }
        @keyframes fadeUp   { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: translateY(0) } }
      `}</style>

      {/* Glow */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 400, background: 'radial-gradient(ellipse, rgba(34,197,94,0.08) 0%, transparent 70%)' }} />
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 560, margin: '0 auto', padding: '80px 24px 60px' }}>

        {/* Success icon */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', margin: '0 auto 24px',
            background: 'rgba(34,197,94,0.15)', border: '2px solid rgba(34,197,94,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            animation: 'checkPop 0.5s cubic-bezier(0.34,1.56,0.64,1) both',
          }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 style={{ fontSize: 'clamp(26px, 4vw, 36px)', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 10, animation: 'fadeUp 0.5s ease 0.15s both' }}>
            Purchase Complete!
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.58)', lineHeight: 1.6, animation: 'fadeUp 0.5s ease 0.25s both' }}>
            Your verified purchase is available in your library. Any Tide payment receipt is separate.
          </p>
          {isDemo && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(34,197,94,0.10)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 100, padding: '4px 14px', marginTop: 12 }}>
              <span style={{ fontSize: 12, color: '#4ade80', fontWeight: 600 }}>Demo purchase — no charge made</span>
            </div>
          )}
        </div>

        {/* Track card */}
        <div style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(34,197,94,0.2)',
          borderRadius: 20, padding: '24px', marginBottom: 20,
          animation: 'fadeUp 0.5s ease 0.3s both',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Cover art */}
            <div style={{ width: 72, height: 72, borderRadius: 12, overflow: 'hidden', flexShrink: 0, background: 'rgba(124,58,237,0.2)' }}>
              {order.track.coverUrl ? (
                <img src={order.track.coverUrl} alt={order.track.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>🎵</div>
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 4, lineHeight: 1.3 }}>
                {order.track.title}
              </p>
              <Link href={`/artist/${order.artist.slug}`} style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', textDecoration: 'none' }}>
                {order.artist.artistName}
              </Link>
              {order.track.genre && (
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{order.track.genre}</p>
              )}
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <p style={{ fontSize: 22, fontWeight: 800, color: '#4ade80' }}>{formatCurrency(order.amountCents, order.currency)}</p>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>paid</p>
            </div>
          </div>
        </div>

        {/* Payment breakdown */}
        <div style={{
          background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 16, padding: '20px 24px', marginBottom: 20,
          animation: 'fadeUp 0.5s ease 0.4s both',
        }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>Payment Breakdown</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span style={{ color: 'rgba(255,255,255,0.55)' }}>Track price</span>
              <span style={{ color: '#fff', fontWeight: 600 }}>{formatCurrency(order.amountCents, order.currency)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span style={{ color: 'rgba(255,255,255,0.55)' }}>
                Artist receives <span style={{ color: '#4ade80' }}>(80%)</span>
              </span>
              <span style={{ color: '#4ade80', fontWeight: 600 }}>{formatCurrency(artistEarnings, order.currency)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span style={{ color: 'rgba(255,255,255,0.55)' }}>Platform fee (20%)</span>
              <span style={{ color: 'rgba(255,255,255,0.45)' }}>{formatCurrency(platformFee, order.currency)}</span>
            </div>
            {!isDemo && order.stripePaymentId && (
              <>
                <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '4px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'rgba(255,255,255,0.35)' }}>Payment ref</span>
                  <span style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'monospace', fontSize: 11 }}>
                    {order.stripePaymentId.slice(0, 24)}…
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, animation: 'fadeUp 0.5s ease 0.5s both' }}>
          {order.track.downloadsEnabled && (
            <a
              href={`/api/tracks/${order.track.id}/audio?download=1`}
              download
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                height: 52, borderRadius: 14,
                background: 'linear-gradient(135deg, #16a34a, #15803d)',
                color: '#fff', fontSize: 16, fontWeight: 700, textDecoration: 'none',
                boxShadow: '0 4px 20px rgba(22,163,74,0.35)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Download Track
            </a>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Link href="/fan/library" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              height: 48, borderRadius: 12,
              background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)',
              color: '#c4b5fd', fontSize: 14, fontWeight: 600, textDecoration: 'none',
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
              </svg>
              My Library
            </Link>
            <Link href="/browse" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: 48, borderRadius: 12,
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.65)', fontSize: 14, fontWeight: 600, textDecoration: 'none',
            }}>
              Browse More Music
            </Link>
          </div>
          <Link href={`/track/${order.track.id}`} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            height: 42, borderRadius: 10,
            color: 'rgba(255,255,255,0.35)', fontSize: 13, textDecoration: 'none',
          }}>
            ← Back to track page
          </Link>
        </div>

        {/* Artist support note */}
        <div style={{
          marginTop: 32, padding: '16px 20px',
          background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)',
          borderRadius: 12, textAlign: 'center',
          animation: 'fadeUp 0.5s ease 0.6s both',
        }}>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', lineHeight: 1.6 }}>
            🎵 <strong style={{ color: 'rgba(245,158,11,0.8)' }}>{formatCurrency(artistEarnings, order.currency)}</strong> is credited to{' '}
            <Link href={`/artist/${order.artist.slug}`} style={{ color: 'rgba(245,158,11,0.7)', textDecoration: 'underline' }}>
              {order.artist.artistName}
            </Link>
            {' '}— 80% of every purchase supports the artist directly.
          </p>
        </div>

      </div>
      <Footer />
    </div>
  )
}

export default function OrderConfirmPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', background: '#07091a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(124,58,237,0.2)', borderTop: '3px solid #7c3aed', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    }>
      <ConfirmInner />
    </Suspense>
  )
}
