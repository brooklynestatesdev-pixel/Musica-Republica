'use client'
import CreditConversion from '@/components/CreditConversion'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

type Balance = { currency: string; availableMinor: number; pendingMinor: number; usedMinor: number; withdrawnMinor: number; recoveryMinor: number }
type Invoice = {
  id: number
  status: string
  currency: string
  amount_minor: number
  credit_minor: number
  cash_minor: number
  provider: string | null
  checkout_url: string | null
  receipt_reference: string | null
  period_start: string | null
  period_end: string | null
  created_at: string
  reversal_reason: string | null
}
type MembershipData = {
  artist: { id: number; name: string; slug: string; referralCode: string; legacyFounder: boolean; founderVerified: boolean; founderNumber: number | null }
  price: { amountMinor: number; currency: string }
  membership: {
    cohort: string; status: string; trialStartedAt: string | null; trialEndsAt: string | null; daysRemaining: number | null
    periodStart: string | null; periodEnd: string | null; nextPaymentDate: string | null; currentAccess: boolean
    billingHold: boolean; hasPaidPeriod: boolean; terms: string; creditsEnabled: boolean; cashCheckoutReady: boolean; blockedReason: string | null
  }
  balances: Balance[]
  invoices: Invoice[]
}

const formatMoney = (minor: number, currency: string) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(minor / 100)
const dateLabel = (value: string | null) => value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Not scheduled'
const newKey = () => typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`

export default function MembershipPage() {
  const [data, setData] = useState<MembershipData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creditInput, setCreditInput] = useState('0')
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [receiptRefs, setReceiptRefs] = useState<Record<number, string>>({})
  const keyRef = useRef<{ amount: number; key: string } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/artist/membership', { cache: 'no-store' })
      const result = await response.json()
      if (!response.ok || result.error) throw new Error(result.error || 'Could not load membership details.')
      setData(result)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load membership details.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])
  const eurBalance = useMemo(() => data?.balances.find(balance => balance.currency === 'EUR')?.availableMinor ?? 0, [data])
  const creditMinor = Math.max(0, Math.min(1000, Number(creditInput) || 0))
  const cashMinor = Math.max(0, 1000 - creditMinor)
  const cashRouteReady = Boolean(data?.membership.cashCheckoutReady)
  const canStart = Boolean(data && !data.artist.founderVerified && data.artist.legacyFounder !== true &&
    data.membership.cohort !== 'founder' &&
    (creditMinor === 0
      ? cashRouteReady
      : data.membership.creditsEnabled && eurBalance >= creditMinor && (cashMinor === 0 || cashRouteReady)))

  async function post(action: string, payload: Record<string, unknown>) {
    const response = await fetch('/api/artist/membership', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...payload }),
    })
    const result = await response.json()
    if (!response.ok || result.error) throw new Error(result.error || 'The request could not be completed.')
    return result
  }

  async function startOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!data || !canStart) return
    setActionError('')
    setNotice('')
    setBusy('order')
    const amount = creditMinor
    if (!keyRef.current || keyRef.current.amount !== amount) keyRef.current = { amount, key: newKey() }
    try {
      const result = await post('start_order', {
        creditMinor: amount,
        idempotencyKey: keyRef.current.key,
        expectedPeriodEnd: data.membership.periodEnd,
      })
      keyRef.current = null
      setNotice(`Invoice #${result.result.id} created. Review its current status below.`)
      await load()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Could not start membership.')
    } finally {
      setBusy('')
    }
  }

  async function invoiceAction(invoiceId: number, action: 'submit_receipt' | 'cancel_invoice', reference?: string) {
    setActionError('')
    setNotice('')
    setBusy(`${action}-${invoiceId}`)
    try {
      await post(action, action === 'submit_receipt' ? { invoiceId, reference } : { invoiceId })
      setNotice(action === 'submit_receipt' ? 'Reference sent for manual review. This is not confirmation of payment.' : 'Pending invoice cancelled.')
      await load()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'The invoice could not be updated.')
    } finally {
      setBusy('')
    }
  }

  if (loading && !data) return <div className="space-y-4" aria-label="Loading membership"><div className="h-36 animate-pulse rounded-2xl bg-mr-surface" /><div className="h-64 animate-pulse rounded-2xl bg-mr-surface" /></div>
  if (error && !data) return <section className="card p-8 text-center"><h1 className="font-display text-2xl font-bold">Membership is unavailable</h1><p className="mt-2 text-sm text-mr-muted">{error}</p><button className="btn-secondary mt-5 w-auto" onClick={() => void load()}>Try again</button></section>
  if (!data) return null

  const isFounder = data.artist.founderVerified || data.artist.legacyFounder || data.membership.cohort === 'founder'
  const headingStatus = data.artist.founderVerified
    ? `Verified founder${data.artist.founderNumber ? ` #${String(data.artist.founderNumber).padStart(3, '0')}` : ''}`
    : data.membership.status.replaceAll('_', ' ')

  return (
    <div className="space-y-6 pb-2">
      <header className="page-header">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mr-purple-lt">Artist account</p>
        <h1 className="section-title mt-1">Membership</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mr-muted">A clear view of your access, referral credit and payment record. Monthly membership is separate from the one-time founding artist programme.</p>
      </header>
      <CreditConversion onConverted={load} />

      <section className="card overflow-hidden">
        <div className="grid lg:grid-cols-[1.2fr_0.8fr]">
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${data.membership.currentAccess ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' : 'border-amber-500/30 bg-amber-500/10 text-amber-200'}`}>
                {headingStatus}
              </span>
              {data.membership.billingHold && <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs text-rose-200">Billing hold</span>}
            </div>
            <h2 className="mt-4 font-display text-3xl font-bold">{data.artist.founderVerified ? 'Founding status is preserved.' : 'Your music, on your terms.'}</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-mr-muted">
              {data.artist.founderVerified
                ? 'Your verified founding payment is a separate, one-time record. It has no renewal fee and does not require a second founder purchase.'
                : isFounder
                  ? 'Your historical founder registration remains visible but is not verified paid membership. Contact support to reconcile payment evidence before paying again.'
                  : 'Standard membership is €10 per month, following a 7-day trial. Nothing is charged automatically; every payment is initiated by you.'}
            </p>
            {!isFounder && data.membership.status === 'trial_active' && (
              <p className="mt-4 text-sm text-mr-light">Trial ends <strong>{dateLabel(data.membership.trialEndsAt)}</strong>{data.membership.daysRemaining !== null ? ` · ${data.membership.daysRemaining} days remaining` : ''}</p>
            )}
            {data.membership.blockedReason && <div className="form-info mt-5 text-sm">{data.membership.blockedReason}</div>}
          </div>
          <div className="border-t border-mr-border bg-[#0b1025] p-5 sm:p-7 lg:border-l lg:border-t-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Monthly plan</p>
            <p className="mt-2 font-display text-4xl font-bold">€10<span className="font-sans text-base font-medium text-mr-muted"> / month</span></p>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-mr-muted">Current access</dt><dd className="text-right">{data.membership.currentAccess ? 'Available' : 'Not active'}</dd></div>
              {data.membership.periodStart && <div className="flex justify-between gap-4"><dt className="text-mr-muted">Latest paid period starts</dt><dd className="text-right">{dateLabel(data.membership.periodStart)}</dd></div>}
              <div className="flex justify-between gap-4"><dt className="text-mr-muted">Period ends</dt><dd className="text-right">{dateLabel(data.membership.periodEnd)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-mr-muted">Next payment date</dt><dd className="text-right">{dateLabel(data.membership.nextPaymentDate)}</dd></div>
            </dl>
            <p className="mt-5 border-t border-mr-border pt-4 text-xs leading-relaxed text-mr-muted">No automatic charges. Any future payment requires an explicit order and an approved EUR payment route.</p>
          </div>
        </div>
      </section>

      <p className="text-sm"><a href="/api/artist/membership?download=history" className="text-mr-purple-lt underline">Download complete billing and credit history (JSON)</a></p>
      {!isFounder && (
        <section className="card p-5 sm:p-7" aria-labelledby="credit-title">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-purple-lt">Referral credit</p>
              <h2 id="credit-title" className="mt-1 font-display text-2xl font-bold">Apply verified EUR credit</h2>
              <p className="mt-2 text-sm leading-relaxed text-mr-muted">Only available EUR credit can reduce this €10 invoice. Convert approved GBP credit above first; pending rewards and unverified historical records are not spendable.</p>
              <div className="mt-5 space-y-2">
                {['EUR', 'GBP'].map(currency => {
                  const balance = data.balances.find(item => item.currency === currency)
                  return <div key={currency} className="flex items-center justify-between rounded-xl border border-mr-border bg-[#0b1025] px-4 py-3">
                    <span className="text-sm font-semibold">{currency} available</span>
                    <span className="font-mono text-sm">{formatMoney(balance?.availableMinor ?? 0, currency)}</span>
                  </div>
                })}
              </div>
            </div>
            <form onSubmit={startOrder} className="rounded-xl border border-mr-border bg-[#0b1025] p-4 sm:p-5">
              <label htmlFor="credit-amount" className="mr-label">EUR credit to apply</label>
              <div className="flex items-center gap-3">
                <input id="credit-amount" className="mr-input" inputMode="numeric" type="number" min="0" max="1000" step="1" value={creditInput}
                  onChange={event => { setCreditInput(event.target.value); keyRef.current = null }} aria-describedby="credit-help" />
                <span className="text-sm text-mr-muted">cents</span>
              </div>
              <p id="credit-help" className="mt-2 text-xs leading-relaxed text-mr-muted">Enter an integer from 0 to 1000. Available EUR: {formatMoney(eurBalance, 'EUR')}.</p>
              <div className="my-5 space-y-2 border-y border-mr-border py-4 text-sm">
                <div className="flex justify-between"><span className="text-mr-muted">Membership</span><span>€10.00</span></div>
                <div className="flex justify-between"><span className="text-mr-muted">Credit applied</span><span>−{formatMoney(creditMinor, 'EUR')}</span></div>
                <div className="flex justify-between font-semibold"><span>Cash remainder</span><span>{formatMoney(cashMinor, 'EUR')}</span></div>
              </div>
              {!data.membership.creditsEnabled && <p className="form-info mb-4 text-xs">Credit use is not enabled for this account yet.</p>}
              {cashMinor > 0 && !cashRouteReady && <p className="form-info mb-4 text-xs">Cash checkout is unavailable: there is no compatible EUR route ready. A credit-only invoice is still possible when your available EUR credit covers the full €10.</p>}
              {actionError && <p className="form-error mb-4" role="alert">{actionError}</p>}
              {notice && <p className="form-success mb-4" role="status">{notice}</p>}
              <button className="btn-primary" type="submit" disabled={!canStart || Boolean(busy)}>
                {busy === 'order' ? 'Creating invoice…' : 'Create membership invoice'}
              </button>
              <p className="mt-3 text-center text-xs text-mr-muted">This creates an invoice; it does not charge you automatically.</p>
            </form>
          </div>
        </section>
      )}

      <section aria-labelledby="invoice-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Account history</p><h2 id="invoice-title" className="mt-1 font-display text-xl font-bold">Invoices</h2></div>
          <button className="btn-ghost" onClick={() => void load()} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh records'}</button>
        </div>
        {data.invoices.length === 0 ? (
          <div className="card p-7 text-center"><p className="font-semibold">No membership invoices</p><p className="mt-1 text-sm text-mr-muted">Invoices you create will appear here with their current review or payment status.</p></div>
        ) : <div className="space-y-3">
          {data.invoices.map(invoice => {
            const pending = invoice.status === 'pending'
            const review = invoice.status === 'submitted' || invoice.status === 'manual_review'
            return <article key={invoice.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">Invoice #{invoice.id}</h3><span className="badge" style={{ background: pending ? 'rgba(245,158,11,.12)' : 'rgba(124,58,237,.12)', color: pending ? '#fbbf24' : '#c4b5fd' }}>{invoice.status.replaceAll('_', ' ')}</span></div><p className="mt-1 text-xs text-mr-muted">Created {dateLabel(invoice.created_at)}{invoice.period_start && ` · Period ${dateLabel(invoice.period_start)}–${dateLabel(invoice.period_end)}`}</p></div>
                <p className="font-mono text-sm font-semibold">{formatMoney(invoice.amount_minor, invoice.currency)}</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-[#0b1025] p-3 text-xs sm:grid-cols-4">
                <span>Credit: <strong>{formatMoney(invoice.credit_minor || 0, invoice.currency)}</strong></span>
                <span>Cash due: <strong>{formatMoney(invoice.cash_minor || 0, invoice.currency)}</strong></span>
                <span>Provider: <strong>{invoice.provider || 'Not assigned'}</strong></span>
                <span>Reference: <strong>{invoice.receipt_reference || 'None'}</strong></span>
              </div>
              {invoice.reversal_reason && <p className="mt-3 text-xs text-rose-200">Reversal note: {invoice.reversal_reason}</p>}
              {invoice.checkout_url && invoice.cash_minor > 0 && invoice.provider === 'manual_external' && (
                <p className="mt-3 text-sm">Approved EUR payment route: <a className="text-mr-purple-lt underline underline-offset-4" href={invoice.checkout_url} target="_blank" rel="noreferrer">Open checkout in a new tab</a></p>
              )}
              {review && <p className="mt-3 text-xs leading-relaxed text-amber-200">Your submitted reference is awaiting manual review. Payment and access are not confirmed until verified.</p>}
              {pending && <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                {invoice.cash_minor > 0 && <label className="sr-only" htmlFor={`receipt-${invoice.id}`}>Receipt reference for invoice {invoice.id}</label>}
                {invoice.cash_minor > 0 ? <input id={`receipt-${invoice.id}`} className="mr-input min-h-10 py-2 text-sm" value={receiptRefs[invoice.id] || ''} onChange={event => setReceiptRefs(previous => ({ ...previous, [invoice.id]: event.target.value }))} placeholder="External receipt reference" /> : <div />}
                {invoice.cash_minor > 0 && <button className="btn-secondary w-auto px-3 py-2 text-sm" disabled={!receiptRefs[invoice.id]?.trim() || Boolean(busy)} onClick={() => void invoiceAction(invoice.id, 'submit_receipt', receiptRefs[invoice.id].trim())}>Submit reference</button>}
                <button className="btn-ghost border border-mr-border text-rose-200" disabled={Boolean(busy)} onClick={() => void invoiceAction(invoice.id, 'cancel_invoice')}>Cancel pending invoice</button>
              </div>}
            </article>
          })}
        </div>}
      </section>

      <section className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold">Founding artist payments are separate</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-mr-muted">The historic £25 founding artist contribution was a one-time GBP payment. It is not a monthly membership method, cannot be used to pay EUR invoices, and is never a founder renewal. Do not use an old Tide link for monthly fees.</p>
        <Link href="/artist/dashboard/referrals" className="mt-4 inline-block text-sm font-semibold text-mr-purple-lt underline underline-offset-4">View referral credit and preserved history</Link>
      </section>
    </div>
  )
}
