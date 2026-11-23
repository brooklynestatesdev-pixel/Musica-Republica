'use client'
import AdminCreditConversions from '@/components/AdminCreditConversions'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Settings } from '@/lib/membership/domain'

export const dynamic = 'force-dynamic'

type Invoice = {
  id: number; status: string; currency: string; amount_minor: number; credit_minor: number; cash_minor: number
  provider: string | null; checkout_url: string | null; receipt_reference: string | null; period_start: string | null
  period_end: string | null; created_at: string; reversal_reason: string | null; artist_name: string
}
type Reward = { id: number; level: number; currency: string; amount_minor: number; status: string; available_after: string | null; created_at: string; artist_name: string }
type AdminData = {
  config: { id: number | null; settings: Settings }
  versions: unknown[]
  invoices: Invoice[]
  rewards: Reward[]
  recoveries: { artist_id: number; currency: string; outstanding_minor: number }[]
  delivery: { pending: number; failed: number }
  events: unknown[]
}

const prettyMoney = (minor: number, currency: string) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format((minor || 0) / 100)
const dateLabel = (value: string | null) => value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Not set'
const jsonSettings = (settings: Settings) => JSON.stringify(settings, null, 2)

export default function AdminMembershipsPage() {
  const [data, setData] = useState<AdminData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [json, setJson] = useState('')
  const [reason, setReason] = useState('')
  const [approved, setApproved] = useState(false)
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const [tab, setTab] = useState<'invoices' | 'rewards' | 'controls' | 'operations'>('invoices')
  const [reviewReason, setReviewReason] = useState<Record<number, string>>({})

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/admin/memberships', { cache: 'no-store' })
      const result = await response.json()
      if (!response.ok || result.error) throw new Error(result.error || 'Membership operations could not be loaded.')
      setData(result)
      setJson(jsonSettings(result.config.settings))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Membership operations could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])
  const parsed = useMemo(() => {
    try { return { value: JSON.parse(json) as Settings, error: '' } }
    catch (cause) { return { value: null, error: cause instanceof Error ? cause.message : 'Invalid JSON.' } }
  }, [json])

  async function post(action: string, payload: Record<string, unknown> = {}) {
    const response = await fetch('/api/admin/memberships', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...payload }),
    })
    const result = await response.json()
    if (!response.ok || result.error) throw new Error(result.error || 'The action could not be completed.')
    return result
  }

  async function run(action: string, payload: Record<string, unknown> = {}, success = 'Action completed.') {
    setBusy(action)
    setMessage('')
    setActionError('')
    try {
      await post(action, payload)
      setMessage(success)
      await load()
      return true
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'The action could not be completed.')
      return false
    } finally {
      setBusy('')
    }
  }

  async function saveConfig(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!parsed.value || parsed.error || !reason.trim() || !approved) return
    const saved = await run('save_config', { settings: parsed.value, reason: reason.trim(), approved: true }, 'Configuration saved with your recorded approval.')
    if (saved) {
      setReason('')
      setApproved(false)
    }
  }

  function confirmAction(action: string, prompt: string, payload: Record<string, unknown>, success: string) {
    if (window.confirm(prompt)) void run(action, payload, success)
  }

  if (loading && !data) return <div className="min-h-[60vh] space-y-4 p-4" aria-label="Loading membership administration"><div className="h-32 animate-pulse rounded-2xl bg-mr-surface" /><div className="h-64 animate-pulse rounded-2xl bg-mr-surface" /><div className="h-44 animate-pulse rounded-2xl bg-mr-surface" /></div>
  if (error && !data) return <main className="mx-auto max-w-5xl p-4 py-16"><section className="card p-8 text-center"><h1 className="font-display text-2xl font-bold">Membership operations unavailable</h1><p className="mt-2 text-sm text-mr-muted">{error}</p><p className="mt-3 text-xs text-mr-muted">Check that this account has administrator access, then retry.</p><button className="btn-secondary mt-5 w-auto" onClick={() => void load()}>Retry</button></section></main>
  if (!data) return null

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 pb-24 sm:px-6">
      <header className="page-header">
        <div className="flex flex-wrap items-center gap-3"><span className="rounded-md border border-rose-400/25 bg-rose-400/10 px-2 py-1 text-[11px] font-bold tracking-[0.16em] text-rose-200">ADMIN</span><p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Commercial review</p></div>
        <h1 className="section-title mt-2">Membership operations</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-mr-muted">Review invoices and rewards deliberately. Approvals record independently verified payments; they do not contact a payment provider. Notifications are queued, and the explicit outbox action can send email. No production reminder schedule is installed by this screen.</p>
      </header>
      <AdminCreditConversions />

      {(actionError || error) && <p className="form-error" role="alert">{actionError || error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4"><p className="text-xs text-mr-muted">Invoices awaiting review</p><p className="mt-1 font-display text-2xl font-bold">{data.invoices.filter(item => item.status === 'submitted' || item.status === 'manual_review').length}</p></div>
        <div className="card p-4"><p className="text-xs text-mr-muted">Referral rewards</p><p className="mt-1 font-display text-2xl font-bold">{data.rewards.length}</p></div>
        <div className="card p-4"><p className="text-xs text-mr-muted">Delivery outbox</p><p className="mt-1 font-display text-2xl font-bold">{data.delivery.pending} <span className="text-sm font-medium text-mr-muted">pending · {data.delivery.failed} failed</span></p></div>
      </section>

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-mr-border bg-[#0b1025] p-1" role="tablist" aria-label="Membership admin sections">
        {([
          ['invoices', 'Invoices'],
          ['rewards', 'Rewards & recoveries'],
          ['controls', 'Commercial controls'],
          ['operations', 'Manual operations'],
        ] as const).map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm ${tab === key ? 'bg-mr-purple/20 text-mr-purple-lt' : 'text-mr-muted hover:text-mr-white'}`}>{label}</button>)}
      </div>

      {tab === 'invoices' && <section className="space-y-3" aria-label="Membership invoices">
        {data.invoices.length === 0 ? <Empty title="No invoices to review" detail="Artist membership invoices will appear here when created. No external checkout is launched from this queue." /> : data.invoices.map(invoice => {
          const reviewable = invoice.status === 'submitted' || invoice.status === 'manual_review'
          const pending = invoice.status === 'pending'
          const reason = reviewReason[invoice.id] || ''
          return <article key={invoice.id} className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{invoice.artist_name || 'Artist'} · Invoice #{invoice.id}</h2><span className="badge" style={{ background: reviewable ? 'rgba(245,158,11,.12)' : 'rgba(148,163,184,.1)', color: reviewable ? '#fcd34d' : '#cbd5e1' }}>{invoice.status.replaceAll('_', ' ')}</span></div><p className="mt-1 text-xs text-mr-muted">Created {dateLabel(invoice.created_at)} · Period {dateLabel(invoice.period_start)}–{dateLabel(invoice.period_end)}</p></div>
              <p className="font-mono text-sm font-semibold">{prettyMoney(invoice.amount_minor, invoice.currency)}</p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#0b1025] p-3 text-xs sm:grid-cols-4">
              <p><span className="block text-mr-muted">Credit</span><strong>{prettyMoney(invoice.credit_minor, invoice.currency)}</strong></p>
              <p><span className="block text-mr-muted">Cash due</span><strong>{prettyMoney(invoice.cash_minor, invoice.currency)}</strong></p>
              <p><span className="block text-mr-muted">Provider</span><strong>{invoice.provider || 'Not assigned'}</strong></p>
              <p><span className="block text-mr-muted">Receipt reference</span><strong className="break-all">{invoice.receipt_reference || 'Not submitted'}</strong></p>
            </div>
            {invoice.checkout_url && <p className="mt-3 break-all text-xs text-mr-muted">Checkout URL: {invoice.checkout_url}</p>}
            {reviewable && <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-4">
              <p className="text-sm font-semibold text-amber-100">Manual verification required</p>
              <p className="mt-1 text-xs leading-relaxed text-mr-muted">Verify the received amount and currency against the external payment record before approval. Approval records cash received; it does not contact a provider.</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <button className="btn-primary w-full sm:w-auto" disabled={Boolean(busy) || invoice.currency !== 'EUR' || invoice.cash_minor < 0} onClick={() => confirmAction('approve_invoice', `Confirm you independently verified receipt of ${prettyMoney(invoice.cash_minor, invoice.currency)} for ${invoice.artist_name || 'this artist'}?`, { invoiceId: invoice.id, amountMinor: invoice.cash_minor, currency: 'EUR', verified: true }, `Invoice #${invoice.id} approved after manual verification.`)}>Approve verified cash</button>
                <button className="btn-secondary w-full sm:w-auto" disabled={Boolean(busy)} onClick={() => confirmAction('reject_invoice', `Reject invoice #${invoice.id}? This is a recorded commercial decision.`, { invoiceId: invoice.id }, `Invoice #${invoice.id} rejected.`)}>Reject invoice</button>
              </div>
            </div>}
            {(invoice.status === 'approved' || invoice.status === 'paid' || invoice.status === 'completed') && <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor={`reverse-${invoice.id}`}>Reason for reversing invoice {invoice.id}</label>
              <input id={`reverse-${invoice.id}`} className="mr-input min-h-10 py-2 text-sm" value={reason} onChange={event => setReviewReason(current => ({ ...current, [invoice.id]: event.target.value }))} placeholder="Reason required for reversal" />
              <button className="btn-secondary w-full border-rose-500/30 text-rose-200 sm:w-auto" disabled={reason.trim().length < 5 || Boolean(busy)} onClick={() => confirmAction('reverse_invoice', `Confirm the external refund/reversal was independently verified (this action does not issue money). Record invoice #${invoice.id} with reason: ${reason.trim()}?`, { invoiceId: invoice.id, reason: reason.trim(), verified: true }, `Invoice #${invoice.id} reversal recorded.`)}>Record verified reversal</button>
            </div>}
            {pending && <p className="mt-3 text-xs text-mr-muted">Artist has a pending invoice; no cash receipt has been submitted yet.</p>}
            {invoice.reversal_reason && <p className="mt-3 text-xs text-rose-200">Reversal reason: {invoice.reversal_reason}</p>}
          </article>
        })}
      </section>}

      {tab === 'rewards' && <section className="space-y-5">
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4 text-sm leading-relaxed text-amber-100">Approve a reward only after its available-after date and only when the currently approved commercial rules and qualifying transaction have been checked. Pending legacy commission records are not qualified reward promises.</div>
        {data.rewards.length ? <div className="space-y-2">{data.rewards.map(reward => {
          const eligibleDate = !reward.available_after || new Date(reward.available_after).getTime() <= Date.now()
          const canApprove = reward.status === 'pending' && eligibleDate && data.config.settings.referral.enabled && data.config.settings.referral.accountingApproved
          return <article key={reward.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div><p className="font-semibold">{reward.artist_name || 'Artist'} · Level {reward.level} · Reward #{reward.id}</p><p className="mt-1 text-xs text-mr-muted">{dateLabel(reward.created_at)} · Available after {dateLabel(reward.available_after)}</p></div>
            <div className="flex flex-wrap items-center gap-3"><span className="font-mono text-sm">{prettyMoney(reward.amount_minor, reward.currency)}</span><span className="badge" style={{ background: 'rgba(148,163,184,.1)', color: '#cbd5e1' }}>{reward.status.replaceAll('_', ' ')}</span>{reward.status === 'pending' && <button className="btn-secondary w-auto px-3 py-2 text-xs" disabled={!canApprove || Boolean(busy)} title={!eligibleDate ? 'The hold period has not ended.' : !canApprove ? 'Approved referral rules and accounting controls are required.' : undefined} onClick={() => confirmAction('approve_reward', `Approve reward #${reward.id} for ${reward.artist_name || 'this artist'}? Confirm the qualification and hold period first.`, { rewardId: reward.id }, `Reward #${reward.id} approved.`)}>Approve reward</button>}</div>
            {!eligibleDate && <p className="w-full text-xs text-amber-200">Not eligible yet: hold period has not ended.</p>}
            {eligibleDate && reward.status === 'pending' && !canApprove && <p className="w-full text-xs text-mr-muted">Approval unavailable until referral rules and accounting are explicitly approved.</p>}
          </article>
        })}</div> : <Empty title="No rewards recorded" detail="Reward records will appear here when the platform creates them from an approved qualification." />}
        <div><h2 className="mb-3 font-display text-lg font-bold">Outstanding recoveries</h2>{data.recoveries.length ? <div className="space-y-2">{data.recoveries.map((recovery, index) => <article key={`${recovery.artist_id}-${recovery.currency}-${index}`} className="card flex justify-between gap-3 p-4"><p className="text-sm">Artist #{recovery.artist_id}</p><p className="font-mono text-sm">{prettyMoney(recovery.outstanding_minor, recovery.currency)} <span className="text-mr-muted">{recovery.currency}</span></p></article>)}</div> : <Empty title="No recovery balances" detail="No outstanding reward recoveries are recorded." />}</div>
      </section>}

      {tab === 'controls' && <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <form className="card p-5 sm:p-6" onSubmit={saveConfig}>
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-purple-lt">Audited configuration</p><h2 className="mt-1 font-display text-xl font-bold">Commercial settings</h2></div><span className="rounded-md border border-mr-border px-2.5 py-1 font-mono text-xs text-mr-muted">Config {data.config.id ?? 'not saved'}</span></div>
          <p className="mt-3 text-sm leading-relaxed text-mr-muted">Edit the complete Settings object. Defaults are off. No proposed referral rates are prefilled. Validation runs on save; server validation remains authoritative.</p>
          <label htmlFor="settings-json" className="mr-label mt-5">Settings JSON</label>
          <textarea id="settings-json" className="mr-input min-h-[390px] font-mono text-xs leading-relaxed" spellCheck={false} value={json} onChange={event => setJson(event.target.value)} aria-describedby="json-help" />
          <p id="json-help" className="mt-2 text-xs text-mr-muted">Schema: terms, creditsApproved, enforcement, checkout and referral. Do not enable billing without actual owner verification.</p>
          {parsed.error && <p className="form-error mt-3 text-sm" role="alert">JSON error: {parsed.error}</p>}
          <label htmlFor="approval-reason" className="mr-label mt-5">Commercial reason / evidence summary</label>
          <textarea id="approval-reason" className="mr-input min-h-24" maxLength={500} value={reason} onChange={event => setReason(event.target.value)} placeholder="Record who approved what, and the evidence checked." />
          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-mr-light">
            <input type="checkbox" checked={approved} onChange={event => setApproved(event.target.checked)} className="mt-1 h-4 w-4 accent-violet-500" />
            <span>I have actual owner authorization for this exact settings change and have verified the evidence described above.</span>
          </label>
          <button className="btn-primary mt-5" disabled={!parsed.value || Boolean(parsed.error) || !reason.trim() || !approved || Boolean(busy)}>{busy === 'save_config' ? 'Saving…' : 'Save with explicit approval'}</button>
          <p className="mt-3 text-xs leading-relaxed text-mr-muted">This is a real configuration mutation. Do not submit proposed values for experimentation; saving requires documented owner approval.</p>
        </form>

        <aside className="space-y-4">
          <div className="card p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Payment route</p>
            <h2 className="mt-1 font-display text-xl font-bold">€10 monthly billing</h2>
            <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4 text-sm leading-relaxed text-amber-100">
              <strong>manual_external</strong> means an owner-approved EUR hosted checkout that an operator manually verifies. It is not an API integration, connected payment provider, or automated recurring billing.
            </div>
            <p className="mt-4 text-sm leading-relaxed text-mr-muted">Setting checkout enabled requires actual owner verification of a reusable, amount-matched EUR payment method and explicit approval evidence. Never assume a configured URL is safe or activate it merely to test. The historic Tide link is GBP-only and must never be used for monthly EUR fees.</p>
            <p className="mt-4 text-xs text-mr-muted">Current state: <strong className="capitalize text-mr-light">{data.config.settings.checkout.enabled ? 'Enabled in config — independently verify approval' : 'Disabled'}</strong></p>
          </div>
          <div className="card p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold">Founders and withdrawals</h2>
            <p className="mt-2 text-sm leading-relaxed text-mr-muted">Founding artist is a separate one-time £25 payment cohort; no founder renewal fee or repeat founder purchase. Do not merge founder history with monthly EUR memberships.</p>
            <p className="mt-3 text-sm leading-relaxed text-mr-muted">Referral balances remain separate by currency. Withdrawals are not implemented or approved. Do not imply rewards are cash payouts.</p>
          </div>
          <div className="card p-5">
            <h2 className="font-semibold">Configuration audit history</h2>
            <p className="mt-2 text-sm text-mr-muted">{data.versions.length} version record{data.versions.length === 1 ? '' : 's'} returned. Configuration changes require a reason and explicit approval.</p>
            <p className="mt-2 text-xs text-mr-muted">{data.events.length} membership event record{data.events.length === 1 ? '' : 's'} returned by the audit feed.</p>
          </div>
        </aside>
      </section>}

      {tab === 'operations' && <section className="grid gap-4 md:grid-cols-2">
        <article className="card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Reminder queue</p>
          <h2 className="mt-1 font-display text-xl font-bold">Membership reminders</h2>
          <p className="mt-2 text-sm leading-relaxed text-mr-muted">This action may enqueue communications. The interface does not send mail itself. Run only when the owner-approved reminder policy is active.</p>
          <button className="btn-secondary mt-5" disabled={Boolean(busy)} onClick={() => confirmAction('run_reminders', 'Run the membership reminder job? It may queue messages under the configured policy.', {}, 'Reminder job completed.')}>{busy === 'run_reminders' ? 'Running…' : 'Run reminders'}</button>
        </article>
        <article className="card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Outbox</p>
          <h2 className="mt-1 font-display text-xl font-bold">Queued delivery</h2>
          <p className="mt-2 text-sm leading-relaxed text-mr-muted">{data.delivery.pending} pending and {data.delivery.failed} failed delivery records. Dispatch sends queued outbox work; inspect policy and target before running.</p>
          <button className="btn-primary mt-5" disabled={Boolean(busy) || data.delivery.pending === 0} onClick={() => confirmAction('dispatch_outbox', `Dispatch ${data.delivery.pending} pending outbox item(s)? This may send queued communications.`, {}, 'Outbox dispatch completed.')}>{busy === 'dispatch_outbox' ? 'Dispatching…' : 'Dispatch outbox'}</button>
        </article>
      </section>}

      <div className="flex justify-end"><button className="btn-ghost" onClick={() => void load()} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh all data'}</button></div>
    </main>
  )
}

function Empty({ title, detail }: { title: string; detail: string }) {
  return <div className="card border-dashed p-8 text-center"><p className="font-semibold">{title}</p><p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-mr-muted">{detail}</p></div>
}
