'use client'

import { useCallback, useEffect, useState } from 'react'

type LegacyCommission = {
  id: string
  level: number
  amount_pence: number
  currency: string
  artist_name: string
  source_artist_id: string | null
  source_artist_name: string | null
  source_verified: boolean
}

type ReferralReward = {
  id: string
  source_kind: string
  source_artist_id: string
  source_key: string
  status: string
  artist_name: string
  amount_minor: number
  currency: string
}

type FundingReversal = { source_key: string; reason: string; created_at: string }

type ConversionRecord = {
  id: string | number
  artist_name: string
  gbp_minor: number
  eur_minor: number
  rate: string
  rate_date: string
  source: string
  expires_at: string
  status: string
  created_at: string
  consumed_at: string | null
}

type ReferralRule = { kind: string; currency: string; rates: number[] }
type AdminData = {
  conversions: ConversionRecord[]
  legacyCommissions: LegacyCommission[]
  rewards: ReferralReward[]
  fundingReversals: FundingReversal[]
  config: {
    settings: {
      referral: { enabled: boolean; rules: ReferralRule[] }
      creditsApproved: boolean
      conversion?: { enabled: boolean }
    }
  }
}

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
    throw new Error('The server returned an unreadable response.')
  }
  if (!response.ok || result.error) {
    throw new Error(typeof result.error === 'string' ? result.error : 'Membership audit data could not be loaded.')
  }
  return result
}

export default function AdminCreditConversions() {
  const [data, setData] = useState<AdminData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')
  const [legacyReasons, setLegacyReasons] = useState<Record<string, string>>({})
  const [legacyVerified, setLegacyVerified] = useState<Record<string, boolean>>({})
  const [reversalReasons, setReversalReasons] = useState<Record<string, string>>({})
  const [reversalVerified, setReversalVerified] = useState<Record<string, boolean>>({})

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/admin/memberships', { credentials: 'same-origin', cache: 'no-store' })
      const result = await readResponse(response) as unknown as AdminData
      if (!result.config?.settings?.referral) throw new Error('Referral programme settings were not included in the response.')
      setData({
        ...result,
        conversions: Array.isArray(result.conversions) ? result.conversions : [],
        legacyCommissions: Array.isArray(result.legacyCommissions) ? result.legacyCommissions : [],
        rewards: Array.isArray(result.rewards) ? result.rewards : [],
        fundingReversals: Array.isArray(result.fundingReversals) ? result.fundingReversals : [],
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Membership audit data could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  async function postReview(action: string, payload: Record<string, unknown>) {
    const response = await fetch('/api/admin/memberships', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload }),
    })
    const result = await readResponse(response)
    if (result.success !== true) throw new Error('The server did not confirm this review action.')
    return result
  }

  async function reviewLegacy(record: LegacyCommission) {
    const reason = (legacyReasons[record.id] || '').trim()
    if (record.currency.toUpperCase() !== 'GBP' || !record.source_verified || reason.length < 10 || reason.length > 500 || !legacyVerified[record.id] || busy) return
    setBusy(`legacy-${record.id}`)
    setActionError('')
    setMessage('')
    try {
      await postReview('review_legacy_commission', { legacyId: record.id, reason, verified: true })
      setMessage(`Legacy commission #${record.id} review recorded. The original historical row remains preserved; this is not a cash payout.`)
      await load()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'The legacy commission review could not be completed.')
    } finally {
      setBusy('')
    }
  }

  async function reverseFunding(sourceArtistId: string) {
    const reason = (reversalReasons[sourceArtistId] || '').trim()
    if (reason.length < 10 || reason.length > 500 || !reversalVerified[sourceArtistId] || busy) return
    setBusy(`reversal-${sourceArtistId}`)
    setActionError('')
    setMessage('')
    try {
      await postReview('reverse_founder_referral_funding', { sourceArtistId, reason, verified: true })
      setMessage('Verified founder referral funding reversal recorded. This may unwind or recovery-hold referral credits; it did not issue a bank refund or revoke founder recognition.')
      await load()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'The funding reversal could not be recorded.')
    } finally {
      setBusy('')
    }
  }

  if (loading && !data) return <div className="space-y-4" aria-label="Loading credit conversion audit">
    <div className="h-32 animate-pulse rounded-2xl bg-mr-surface" />
    <div className="h-56 animate-pulse rounded-2xl bg-mr-surface" />
  </div>

  if (error && !data) return <section className="card p-6 text-center sm:p-8">
    <h2 className="font-display text-xl font-bold">Credit conversion audit unavailable</h2>
    <p className="mt-2 text-sm text-mr-muted">{error}</p>
    <button type="button" className="btn-secondary mt-5 w-auto" onClick={() => void load()}>Retry</button>
  </section>
  if (!data) return null

  const { referral, conversion, creditsApproved } = data.config.settings
  const enabled = referral.enabled && conversion?.enabled === true
  const reversedKeys = new Set(data.fundingReversals.map(item => item.source_key))
  const founderSources = new Map<string, { name: string; sourceKeys: string[] }>()
  data.rewards.forEach(reward => {
    if (!reward.source_kind.toLowerCase().includes('founder') || !reward.source_artist_id || !reward.source_key) return
    const current = founderSources.get(reward.source_artist_id) || { name: reward.artist_name || 'Artist record', sourceKeys: [] }
    if (!current.sourceKeys.includes(reward.source_key)) current.sourceKeys.push(reward.source_key)
    founderSources.set(reward.source_artist_id, current)
  })
  const actionableFounderSources = [...founderSources.entries()]
    .map(([id, value]) => ({ id, ...value, unreversedKeys: value.sourceKeys.filter(key => !reversedKeys.has(key)) }))
    .filter(source => source.unreversedKeys.length > 0)

  return (
    <section className="space-y-5" aria-labelledby="admin-credit-conversions-title">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-purple-lt">Audit and evidence review</p>
        <h2 id="admin-credit-conversions-title" className="mt-1 font-display text-2xl font-bold">GBP to EUR credit conversions</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-mr-muted">Review programme state and recorded internal-credit movements. The two evidence-based actions below affect specific legacy/funding records only; there are no configuration controls or automatic approvals.</p>
      </header>

      {error && <p className="form-error" role="alert">{error}</p>}
      {actionError && <p className="form-error" role="alert">{actionError}</p>}
      {message && <p className="form-success" role="status">{message}</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        <article className="card p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Referral programme</p>
          <p className="mt-2 font-display text-xl font-bold">{referral.enabled ? 'Enabled' : 'Disabled'}</p>
          <p className="mt-1 text-sm text-mr-muted">Configured referral rules: {referral.rules?.length ?? 0}</p>
        </article>
        <article className="card p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Credit conversion</p>
          <p className="mt-2 font-display text-xl font-bold">{conversion?.enabled === true ? 'Enabled' : 'Disabled'}</p>
          <p className="mt-1 text-sm text-mr-muted">{enabled ? 'Referral and conversion switches are both enabled.' : 'Both referral and conversion must be enabled for an active programme.'}</p>
        </article>
      </div>

      <section className={`rounded-2xl border p-4 sm:p-5 ${creditsApproved ? 'border-emerald-400/20 bg-emerald-400/[0.04]' : 'border-amber-400/25 bg-amber-400/[0.04]'}`} aria-label="Eligibility approval status">
        <h3 className="font-semibold">{creditsApproved ? 'Credit approval recorded in settings' : 'Eligibility approval is not recorded'}</h3>
        <p className="mt-2 text-sm leading-relaxed text-mr-muted">
          {creditsApproved
            ? 'The settings response reports creditsApproved as enabled. This component does not infer who approved it or provide an approval control.'
            : 'Reminder: verify the required credit eligibility approval through the appropriate governance process. No approving actor is inferred here.'}
        </p>
      </section>

      <section aria-labelledby="active-referral-rules-title">
        <div className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Configured programme terms</p>
          <h3 id="active-referral-rules-title" className="mt-1 font-display text-xl font-bold">Referral rules and rates</h3>
        </div>
        {!referral.rules?.length ? (
          <div className="card border-dashed p-6 text-center">
            <p className="font-semibold">No referral rules returned</p>
            <p className="mt-2 text-sm text-mr-muted">The server returned no configured referral rules; no rates are assumed.</p>
          </div>
        ) : <div className="space-y-2">
          {referral.rules.map((rule, index) => <article key={`${rule.kind}-${rule.currency}-${index}`} className="card flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{rule.kind.replaceAll('_', ' ')} <span className="ml-1 font-mono text-xs text-mr-muted">{rule.currency}</span></p>
              <p className="mt-1 text-xs text-mr-muted">Rates exactly as configured in settings</p>
            </div>
            <p className="font-mono text-sm">{Array.isArray(rule.rates) && rule.rates.length ? rule.rates.map(String).join(' · ') : 'No rates listed'}</p>
          </article>)}
        </div>}
      </section>

      <section aria-labelledby="legacy-commission-review-title">
        <div className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Individual record review</p>
          <h3 id="legacy-commission-review-title" className="mt-1 font-display text-xl font-bold">Legacy commission evidence</h3>
        </div>
        <p className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-4 text-sm leading-relaxed text-amber-100">
          A review applies only to the selected GBP row when its source is already marked verified. The original historical record is preserved, not blanket-approved. A successful review may grant credit or apply a recovery; it is not a cash payout. Do not submit without independent evidence.
        </p>
        {data.legacyCommissions.length === 0 ? (
          <div className="card border-dashed p-6 text-center">
            <p className="font-semibold">No legacy commission records</p>
            <p className="mt-2 text-sm text-mr-muted">The server returned no legacy commission rows to review.</p>
          </div>
        ) : <div className="max-h-[680px] space-y-3 overflow-y-auto pr-1">
          {data.legacyCommissions.map(record => {
            const reason = legacyReasons[record.id] || ''
            const eligible = record.currency.toUpperCase() === 'GBP' && record.source_verified
            const sending = busy === `legacy-${record.id}`
            return <article key={record.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold">{record.artist_name || 'Artist record'} · Legacy commission #{record.id}</h4>
                  <p className="mt-1 text-xs text-mr-muted">Level {record.level} · Source artist: {record.source_artist_name || 'Not recorded'}{record.source_artist_id ? ` (#${record.source_artist_id})` : ''}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-semibold">{record.currency.toUpperCase() === 'GBP' ? money(record.amount_pence, 'GBP') : `${record.amount_pence} ${record.currency}`}</p>
                  <span className={`badge mt-1 ${record.source_verified ? 'text-emerald-200' : 'text-amber-200'}`} style={{ background: record.source_verified ? 'rgba(34,197,94,.1)' : 'rgba(245,158,11,.1)' }}>
                    {record.source_verified ? 'Source verified' : 'Source not verified'}
                  </span>
                </div>
              </div>
              {!eligible ? <p className="mt-3 text-xs leading-relaxed text-mr-muted">{record.currency.toUpperCase() !== 'GBP' ? 'Review is unavailable: only GBP rows are actionable.' : 'Review is unavailable: this row does not have a verified source.'}</p> : (
                <form className="mt-4 border-t border-mr-border pt-4" onSubmit={event => { event.preventDefault(); void reviewLegacy(record) }}>
                  <label className="mr-label" htmlFor={`legacy-reason-${record.id}`}>Independent evidence and review reason</label>
                  <textarea
                    id={`legacy-reason-${record.id}`}
                    className="mr-input min-h-24 text-sm"
                    maxLength={500}
                    value={reason}
                    onChange={event => setLegacyReasons(current => ({ ...current, [record.id]: event.target.value }))}
                    placeholder="Describe the independently checked evidence for this specific legacy source."
                    aria-describedby={`legacy-reason-help-${record.id}`}
                    required
                  />
                  <p id={`legacy-reason-help-${record.id}`} className="mt-1 text-xs text-mr-muted">{reason.trim().length}/500 characters; enter 10–500.</p>
                  <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-mr-light">
                    <input type="checkbox" className="mt-1 h-4 w-4 accent-violet-500" checked={Boolean(legacyVerified[record.id])} onChange={event => setLegacyVerified(current => ({ ...current, [record.id]: event.target.checked }))} />
                    <span>I independently verified the evidence for this exact record and understand that this is not a cash payout.</span>
                  </label>
                  <button type="submit" className="btn-secondary mt-4 sm:w-auto" disabled={reason.trim().length < 10 || reason.trim().length > 500 || !legacyVerified[record.id] || Boolean(busy)}>
                    {sending ? 'Recording review…' : 'Review verified legacy commission'}
                  </button>
                </form>
              )}
            </article>
          })}
        </div>}
      </section>

      <section aria-labelledby="founder-funding-reversal-title">
        <div className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Verified reversal record</p>
          <h3 id="founder-funding-reversal-title" className="mt-1 font-display text-xl font-bold">Founder referral funding reversals</h3>
        </div>
        <p className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-4 text-sm leading-relaxed text-amber-100">
          Use only after independently verifying a refund already made for the founder funding. This records the funding reversal and lets the server unwind or recovery-hold related referral credits. It does not send a bank refund or revoke founder recognition.
        </p>
        {actionableFounderSources.length === 0 ? (
          <div className="card border-dashed p-6 text-center">
            <p className="font-semibold">No unreversed founder funding keys</p>
            <p className="mt-2 text-sm text-mr-muted">No current founder-source rewards with unrecorded source keys were returned.</p>
          </div>
        ) : <div className="max-h-[680px] space-y-3 overflow-y-auto pr-1">
          {actionableFounderSources.map(source => {
            const reason = reversalReasons[source.id] || ''
            const sending = busy === `reversal-${source.id}`
            return <article key={source.id} className="card p-4 sm:p-5">
              <div>
                <h4 className="font-semibold">Founder source artist · {source.name}</h4>
                <p className="mt-1 text-xs text-mr-muted">Artist ID {source.id} · Unreversed source key{source.unreversedKeys.length === 1 ? '' : 's'}</p>
                <ul className="mt-2 max-h-24 space-y-1 overflow-y-auto rounded-lg bg-[#0b1025] p-3 font-mono text-xs text-mr-muted">
                  {source.unreversedKeys.map(key => <li key={key} className="break-all">{key}</li>)}
                </ul>
              </div>
              <form className="mt-4 border-t border-mr-border pt-4" onSubmit={event => { event.preventDefault(); void reverseFunding(source.id) }}>
                <label className="mr-label" htmlFor={`funding-reason-${source.id}`}>Verified refund evidence and reason</label>
                <textarea
                  id={`funding-reason-${source.id}`}
                  className="mr-input min-h-24 text-sm"
                  maxLength={500}
                  value={reason}
                  onChange={event => setReversalReasons(current => ({ ...current, [source.id]: event.target.value }))}
                  placeholder="Describe the independently verified refund already completed and evidence checked."
                  aria-describedby={`funding-reason-help-${source.id}`}
                  required
                />
                <p id={`funding-reason-help-${source.id}`} className="mt-1 text-xs text-mr-muted">{reason.trim().length}/500 characters; enter 10–500.</p>
                <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-mr-light">
                  <input type="checkbox" className="mt-1 h-4 w-4 accent-violet-500" checked={Boolean(reversalVerified[source.id])} onChange={event => setReversalVerified(current => ({ ...current, [source.id]: event.target.checked }))} />
                  <span>I verified that this funding refund already occurred and authorize recording the referral-credit reversal. This does not issue a refund.</span>
                </label>
                <button type="submit" className="btn-secondary mt-4 border-rose-500/30 text-rose-100 sm:w-auto" disabled={reason.trim().length < 10 || reason.trim().length > 500 || !reversalVerified[source.id] || Boolean(busy)}>
                  {sending ? 'Recording reversal…' : 'Record verified funding reversal'}
                </button>
              </form>
            </article>
          })}
        </div>}

        <div className="mt-5">
          <h4 className="mb-3 font-semibold">Recorded funding reversals</h4>
          {data.fundingReversals.length === 0 ? (
            <div className="card border-dashed p-5 text-center text-sm text-mr-muted">No funding reversals are recorded.</div>
          ) : <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {data.fundingReversals.map((item, index) => <article key={`${item.source_key}-${index}`} className="card p-4">
              <p className="break-all font-mono text-xs">{item.source_key}</p>
              <p className="mt-2 text-sm leading-relaxed">{item.reason}</p>
              <p className="mt-2 text-xs text-mr-muted">Recorded {dateTime(item.created_at)}</p>
            </article>)}
          </div>}
        </div>
      </section>

      <section aria-labelledby="admin-conversion-history-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Audit trail</p>
            <h3 id="admin-conversion-history-title" className="mt-1 font-display text-xl font-bold">Conversion history</h3>
          </div>
          <button type="button" className="btn-ghost" onClick={() => void load()} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh audit'}</button>
        </div>
        {data.conversions.length === 0 ? (
          <div className="card border-dashed p-6 text-center sm:p-8">
            <p className="font-semibold">No conversion records</p>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-mr-muted">No credit conversions were returned by the membership audit endpoint.</p>
          </div>
        ) : <div className="space-y-3">
          {[...data.conversions].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map(record => <article key={record.id} className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-semibold">{record.artist_name || 'Artist record'}</h4>
                  <span className="text-xs text-mr-muted">#{record.id}</span>
                  <span className="badge" style={{ color: record.consumed_at ? '#86efac' : '#fcd34d', background: record.consumed_at ? 'rgba(34,197,94,.1)' : 'rgba(245,158,11,.1)' }}>{record.status.replaceAll('_', ' ')}</span>
                </div>
                <p className="mt-1 text-xs text-mr-muted">Created {dateTime(record.created_at)}{record.consumed_at ? ` · Confirmed ${dateTime(record.consumed_at)}` : ''}</p>
              </div>
              <p className="text-xs text-mr-muted">Rate {record.rate} · {record.source || 'Source not recorded'}</p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#0b1025] p-3 text-sm">
              <p><span className="block text-xs text-mr-muted">GBP debit</span><strong className="font-mono">−{money(record.gbp_minor, 'GBP')}</strong></p>
              <p><span className="block text-xs text-mr-muted">EUR credit</span><strong className="font-mono">+{money(record.eur_minor, 'EUR')}</strong></p>
            </div>
            <div className="mt-3 grid gap-2 text-xs text-mr-muted sm:grid-cols-3">
              <p>Rate date: {dateTime(record.rate_date)}</p>
              <p>Quote expiry: {dateTime(record.expires_at)}</p>
              <p>Created: {dateTime(record.created_at)}</p>
            </div>
          </article>)}
        </div>}
      </section>

      <p className="text-xs leading-relaxed text-mr-muted">These are internal credit movements, not bank FX, payouts or evidence of external money movement. Conversion amounts and rates shown above are the server-recorded values.</p>
    </section>
  )
}
