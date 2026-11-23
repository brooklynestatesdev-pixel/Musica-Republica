'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

type QuoteRecord = {
  id: string
  gbp_minor: number
  eur_minor: number
  gbp_before_minor: number | null
  eur_before_minor: number | null
  rate: string
  rate_date: string
  source: string
  expires_at: string
  status: string
  created_at: string
  consumed_at: string | null
}

type ConversionRecord = QuoteRecord & { [key: string]: unknown }
type ConversionData = {
  enabled: boolean
  billingHold: boolean
  availableGbpMinor: number
  availableEurMinor: number
  quotes: QuoteRecord[]
}

type Props = { onConverted?: () => void | Promise<void> }

const money = (minor: number, currency: 'GBP' | 'EUR') =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(minor / 100)

const dateTime = (value: string | null) => {
  if (!value) return 'Not recorded'
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

async function readResponse(response: Response) {
  let result: Record<string, unknown>
  try {
    result = await response.json() as Record<string, unknown>
  } catch {
    throw new Error('The server returned an unreadable response. Please try again.')
  }
  if (!response.ok || result.error) {
    throw new Error(typeof result.error === 'string' ? result.error : 'The request could not be completed.')
  }
  return result
}

function parsePence(value: string): number | null {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value.trim())) return null
  const pounds = Number(value)
  if (!Number.isFinite(pounds) || pounds <= 0) return null
  const pence = Math.round(pounds * 100)
  return Number.isSafeInteger(pence) && pence > 0 ? pence : null
}

export default function CreditConversion({ onConverted }: Props) {
  const [data, setData] = useState<ConversionData | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [amount, setAmount] = useState('')
  const [quote, setQuote] = useState<QuoteRecord | null>(null)
  const [busy, setBusy] = useState<'quote' | 'confirm' | ''>('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [now, setNow] = useState(Date.now())

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await fetch('/api/artist/credit-conversion', { credentials: 'same-origin', cache: 'no-store' })
      const result = await readResponse(response) as unknown as ConversionData
      if (!Array.isArray(result.quotes)) result.quotes = []
      setData(result)
      return true
    } catch (cause) {
      setLoadError(cause instanceof Error ? cause.message : 'Conversion details could not be loaded.')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const pence = useMemo(() => parsePence(amount), [amount])
  const expired = quote ? new Date(quote.expires_at).getTime() <= now : false
  const quoteValidUntil = quote ? new Date(quote.expires_at).getTime() : NaN
  const insufficient = Boolean(data && pence !== null && pence > data.availableGbpMinor)
  const canQuote = Boolean(data?.enabled && !data.billingHold && pence && !insufficient && !busy)

  async function requestQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canQuote || pence === null) return
    setBusy('quote')
    setActionError('')
    setNotice('')
    setQuote(null)
    try {
      const response = await fetch('/api/artist/credit-conversion', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'quote', gbpMinor: pence }),
      })
      const result = await readResponse(response)
      const quoted = result.quote as QuoteRecord | undefined
      if (!quoted || typeof quoted.id !== 'string') throw new Error('The server did not return a usable quote. No conversion was made.')
      setQuote(quoted)
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'A conversion quote could not be requested.')
    } finally {
      setBusy('')
    }
  }

  async function confirmQuote() {
    if (!quote || expired || !data?.enabled || data.billingHold || quote.gbp_minor > data.availableGbpMinor || busy) return
    setBusy('confirm')
    setActionError('')
    setNotice('')
    try {
      const response = await fetch('/api/artist/credit-conversion', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'confirm', quoteId: quote.id, confirmed: true }),
      })
      await readResponse(response)
      setQuote(null)
      setNotice('Conversion confirmed. Your balances and conversion history are being refreshed.')
      await load()
      try {
        await onConverted?.()
      } catch {
        setActionError('The conversion was confirmed, but the connected account view could not be refreshed. Use Refresh balances and history.')
      }
      setNotice('Conversion confirmed. Check the updated balances and history below.')
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'The server did not confirm this conversion. Check your history before retrying.')
    } finally {
      setBusy('')
    }
  }

  function changeAmount(value: string) {
    setAmount(value)
    setQuote(null)
    setActionError('')
    setNotice('')
  }

  if (loading && !data) {
    return <div className="space-y-4" aria-label="Loading credit conversion">
      <div className="h-32 animate-pulse rounded-2xl bg-mr-surface" />
      <div className="h-64 animate-pulse rounded-2xl bg-mr-surface" />
    </div>
  }

  if (!data && loadError) {
    return <section className="card p-6 text-center sm:p-8">
      <h2 className="font-display text-xl font-bold">Conversion details are unavailable</h2>
      <p className="mt-2 text-sm text-mr-muted">{loadError}</p>
      <button type="button" className="btn-secondary mt-5 w-auto" onClick={() => void load()}>Try again</button>
    </section>
  }
  if (!data) return null

  const history = [...data.quotes].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  return (
    <section className="space-y-5" aria-labelledby="credit-conversion-title">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-purple-lt">Referral credit</p>
        <h2 id="credit-conversion-title" className="mt-1 font-display text-2xl font-bold">Convert GBP credit to EUR</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-mr-muted">
          This moves internal referral credit between your GBP and EUR balances. It is not a bank exchange, cash payout or payment to a bank account. There is no added conversion fee; EUR credit is rounded down to whole cents.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <Balance currency="GBP" amount={data.availableGbpMinor} />
        <Balance currency="EUR" amount={data.availableEurMinor} />
      </div>

      {data.billingHold && <p className="form-info text-sm" role="status">Conversions are unavailable while a billing hold is active. Your balances remain unchanged.</p>}
      {!data.enabled && <p className="form-info text-sm" role="status">The credit conversion programme is currently disabled. No quote can be requested.</p>}
      {loadError && data && <p className="form-error" role="alert">{loadError}</p>}

      <form onSubmit={requestQuote} className="card p-4 sm:p-6">
        <label htmlFor="gbp-credit-amount" className="mr-label">GBP credit to convert</label>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-mr-muted" aria-hidden="true">£</span>
          <input
            id="gbp-credit-amount"
            className="mr-input"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={amount}
            onChange={event => changeAmount(event.target.value)}
            aria-describedby="gbp-credit-help"
            aria-invalid={amount.length > 0 && pence === null}
          />
        </div>
        <p id="gbp-credit-help" className="mt-2 text-xs leading-relaxed text-mr-muted">
          Enter pounds with up to two decimal places. Available GBP credit: {money(data.availableGbpMinor, 'GBP')}.
        </p>
        {amount && pence === null && <p className="mt-2 text-sm text-rose-200" role="alert">Enter a positive GBP amount with no more than two decimal places.</p>}
        {insufficient && <p className="mt-2 text-sm text-rose-200" role="alert">That amount is greater than your available GBP credit.</p>}
        <button className="btn-primary mt-5 sm:w-auto" type="submit" disabled={!canQuote}>
          {busy === 'quote' ? 'Requesting quote…' : 'Get conversion quote'}
        </button>
      </form>

      {quote && (
        <article className={`rounded-2xl border p-4 sm:p-6 ${expired ? 'border-rose-400/30 bg-rose-400/[0.04]' : 'border-mr-purple/30 bg-mr-purple/[0.05]'}`} aria-labelledby="quote-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-purple-lt">Server-issued quote</p>
              <h3 id="quote-title" className="mt-1 font-display text-xl font-bold">Review before confirming</h3>
            </div>
            <span className="badge" style={{ color: expired ? '#fda4af' : '#c4b5fd', background: expired ? 'rgba(244,63,94,.12)' : 'rgba(124,58,237,.12)' }}>
              {expired ? 'Expired' : quote.status.replaceAll('_', ' ')}
            </span>
          </div>
          <dl className="mt-5 grid gap-x-8 gap-y-4 border-y border-mr-border py-4 text-sm sm:grid-cols-2">
            <Movement label="GBP debit" amount={`−${money(quote.gbp_minor, 'GBP')}`} />
            <Movement label="EUR credit" amount={`+${money(quote.eur_minor, 'EUR')}`} />
            {quote.gbp_before_minor !== null && <Movement label="GBP balance after" amount={money(quote.gbp_before_minor - quote.gbp_minor, 'GBP')} />}
            {quote.eur_before_minor !== null && <Movement label="EUR balance after" amount={money(quote.eur_before_minor + quote.eur_minor, 'EUR')} />}
            <Movement label="Quoted rate" amount={quote.rate} />
            <Movement label="Rate date" amount={dateTime(quote.rate_date)} />
            <Movement label="Rate source" amount={quote.source || 'Not provided'} />
            <Movement label="Quote expires" amount={`${dateTime(quote.expires_at)}${Number.isFinite(quoteValidUntil) ? ` · ${expired ? 'expired' : 'valid until expiry'}` : ''}`} />
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-mr-muted">The EUR amount is exactly the server quote and is rounded down to whole cents. No local rate or estimate is used. Confirming moves internal credit only; no payout or bank transaction occurs.</p>
          {expired && <p className="mt-4 text-sm text-rose-200" role="alert">This quote has expired and cannot be confirmed. Request a new quote to continue.</p>}
          <button type="button" className="btn-primary mt-5 sm:w-auto" onClick={() => void confirmQuote()} disabled={expired || !data.enabled || data.billingHold || quote.gbp_minor > data.availableGbpMinor || Boolean(busy)}>
            {busy === 'confirm' ? 'Confirming…' : 'Confirm credit conversion'}
          </button>
          {quote.gbp_minor > data.availableGbpMinor && <p className="mt-3 text-sm text-rose-200" role="alert">Available GBP credit has changed. This quote cannot be confirmed.</p>}
        </article>
      )}

      {actionError && <p className="form-error" role="alert">{actionError}</p>}
      {notice && <p className="form-success" role="status">{notice}</p>}

      <section aria-labelledby="conversion-history-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Account record</p>
            <h3 id="conversion-history-title" className="mt-1 font-display text-xl font-bold">Conversion history</h3>
          </div>
          <button type="button" className="btn-ghost" onClick={() => void load()} disabled={loading || Boolean(busy)}>{loading ? 'Refreshing…' : 'Refresh balances and history'}</button>
        </div>
        {history.length === 0 ? (
          <div className="card border-dashed p-6 text-center sm:p-8">
            <p className="font-semibold">No conversion records yet</p>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-mr-muted">When you request a quote or confirm a conversion, the server’s record and current status will appear here.</p>
          </div>
        ) : <div className="space-y-3">
          {history.map(item => <HistoryItem key={item.id} item={item} />)}
        </div>}
      </section>
    </section>
  )
}

function Balance({ currency, amount }: { currency: 'GBP' | 'EUR'; amount: number }) {
  return <article className="card p-4 sm:p-5">
    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Available {currency} credit</p>
    <p className="mt-2 font-display text-3xl font-bold">{money(amount, currency)}</p>
    <p className="mt-1 text-xs text-mr-muted">Current available balance</p>
  </article>
}

function Movement({ label, amount }: { label: string; amount: string }) {
  return <div className="min-w-0">
    <dt className="text-xs text-mr-muted">{label}</dt>
    <dd className="mt-1 break-words font-medium">{amount}</dd>
  </div>
}

function HistoryItem({ item }: { item: ConversionRecord }) {
  const confirmed = item.consumed_at !== null
  return <article className="card p-4 sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-semibold">Conversion record</h4>
          <span className="text-xs text-mr-muted">#{item.id}</span>
          <span className="badge" style={{ color: confirmed ? '#86efac' : '#fcd34d', background: confirmed ? 'rgba(34,197,94,.1)' : 'rgba(245,158,11,.1)' }}>{item.status.replaceAll('_', ' ')}</span>
        </div>
        <p className="mt-1 text-xs text-mr-muted">Created {dateTime(item.created_at)}{item.consumed_at ? ` · Confirmed ${dateTime(item.consumed_at)}` : ''}</p>
      </div>
      <p className="text-xs text-mr-muted">Rate {item.rate} · {item.source || 'Source not recorded'}</p>
    </div>
    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#0b1025] p-3 text-sm">
      <p><span className="block text-xs text-mr-muted">GBP movement</span><strong className="font-mono">−{money(item.gbp_minor, 'GBP')}</strong></p>
      <p><span className="block text-xs text-mr-muted">EUR movement</span><strong className="font-mono">+{money(item.eur_minor, 'EUR')}</strong></p>
    </div>
    <p className="mt-3 text-xs text-mr-muted">Rate date {dateTime(item.rate_date)} · Quote expires {dateTime(item.expires_at)}</p>
  </article>
}
