'use client'
import CreditConversion from '@/components/CreditConversion'

import { useCallback, useEffect, useMemo, useState } from 'react'

export const dynamic = 'force-dynamic'

type ReferralData = {
  programme?: { enabled:boolean; conversionEnabled:boolean }
  artist: { name: string; slug: string; referralCode: string; legacyFounder: boolean; founderVerified: boolean; founderNumber: number | null }
  balances: { currency: string; availableMinor: number; pendingMinor: number; usedMinor: number; withdrawnMinor: number; recoveryMinor: number }[]
  rewards: { id: number; level: number; currency: string; amount_minor: number; status: string; available_after: string | null; created_at: string }[]
  ledger: { id: number; currency: string; amount_minor: number; kind: string; created_at: string }[]
  referrals: { totalArtists: number; pending: number; qualified: number; history: { id: number; status: string; created_at: string; artist_name: string | null }[] }
  legacy: { commissions: { id: number; level: number; currency: string; amount_pence: number; status: string; created_at: string }[] }
}

const money = (minor: number, currency: string) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format((minor || 0) / 100)
const date = (value: string | null) => value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Not scheduled'

export default function ReferralsPage() {
  const [data, setData] = useState<ReferralData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')
  const [tab, setTab] = useState<'rewards' | 'ledger' | 'legacy'>('rewards')
  const [origin, setOrigin] = useState('')

  useEffect(() => setOrigin(window.location.origin), [])
  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/artist/membership', { cache: 'no-store' })
      const result = await response.json()
      if (!response.ok || result.error) throw new Error(result.error || 'Referral records could not be loaded.')
      setData(result)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Referral records could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => { void load() }, [load])
  const referralUrl = useMemo(() => data ? `${origin}/signup/artist?ref=${encodeURIComponent(data.artist.referralCode)}` : '', [data, origin])

  async function copy() {
    try {
      await navigator.clipboard.writeText(referralUrl)
      setCopied('Referral link copied.')
    } catch {
      setCopied('Copy was not available in this browser. Select and copy the link above.')
    }
    window.setTimeout(() => setCopied(''), 2800)
  }

  if (loading && !data) return <div className="space-y-4" aria-label="Loading referrals"><div className="h-40 animate-pulse rounded-2xl bg-mr-surface" /><div className="h-28 animate-pulse rounded-2xl bg-mr-surface" /><div className="h-52 animate-pulse rounded-2xl bg-mr-surface" /></div>
  if (error && !data) return <div className="card p-8 text-center"><h1 className="font-display text-2xl font-bold">Referral records are unavailable</h1><p className="mt-2 text-sm text-mr-muted">{error}</p><button className="btn-secondary mt-5 w-auto" onClick={() => void load()}>Try again</button></div>
  if (!data) return null

  const balance = (currency: string) => data.balances.find(item => item.currency === currency)

  return (
    <div className="space-y-6 pb-2">
      <header className="page-header">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mr-purple-lt">Artist community</p>
        <h1 className="section-title mt-1">Referrals</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mr-muted">Invite independent artists into the community. Qualification and credit are recorded only when the approved rules and verification steps are complete.</p>
      </header>
      <CreditConversion onConverted={load} />

      <section className="card overflow-hidden">
        <div className="grid lg:grid-cols-[1fr_0.72fr]">
          <div className="p-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-purple-lt">Your personal link</p>
            <h2 className="mt-2 font-display text-2xl font-bold">Bring another artist in.</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-mr-muted">Share the artist signup link below. Referral credit is not guaranteed by signup alone; eligibility depends on an approved programme and a verified qualifying membership.</p>
            <label className="mr-label mt-5" htmlFor="referral-link">Artist signup link</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input id="referral-link" className="mr-input min-w-0 font-mono text-sm" readOnly value={referralUrl} />
              <button className="btn-primary w-full shrink-0 px-5 py-3 sm:w-auto" onClick={() => void copy()} disabled={!referralUrl}>Copy link</button>
            </div>
            <p className="mt-2 min-h-5 text-xs text-mr-muted" aria-live="polite">{copied}</p>
          </div>
          <div className="border-t border-mr-border bg-[#0b1025] p-5 sm:p-7 lg:border-l lg:border-t-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Current qualifications</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-mr-border p-4"><p className="font-display text-3xl font-bold">{data.referrals.totalArtists}</p><p className="mt-1 text-xs text-mr-muted">Artists referred</p></div>
              <div className="rounded-xl border border-mr-border p-4"><p className="font-display text-3xl font-bold text-amber-200">{data.referrals.pending}</p><p className="mt-1 text-xs text-mr-muted">Awaiting qualification</p></div>
              <div className="col-span-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-4"><p className="font-display text-2xl font-bold text-emerald-200">{data.referrals.qualified}</p><p className="mt-1 text-xs text-mr-muted">Qualified referrals (not a payout promise)</p></div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Balances by currency</p><h2 className="mt-1 font-display text-xl font-bold">Verified referral value</h2></div>
        <div className="grid gap-4 md:grid-cols-2">
          {(['EUR', 'GBP'] as const).map(currency => {
            const item = balance(currency)
            return <article key={currency} className="card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">{currency} balance</p><p className="mt-2 font-display text-3xl font-bold">{money(item?.availableMinor ?? 0, currency)}</p><p className="mt-1 text-xs text-mr-muted">Available, verified credit</p></div><span className="rounded-lg border border-mr-border px-2.5 py-1 font-mono text-xs">{currency}</span></div>
              <div className="mt-5 grid grid-cols-2 gap-y-3 border-t border-mr-border pt-4 text-xs">
                <span className="text-mr-muted">Pending review</span><span className="text-right">{money(item?.pendingMinor ?? 0, currency)}</span>
                <span className="text-mr-muted">Applied to membership</span><span className="text-right">{money(item?.usedMinor ?? 0, currency)}</span>
                <span className="text-mr-muted">Withdrawn</span><span className="text-right">{money(item?.withdrawnMinor ?? 0, currency)}</span>
                <span className="text-mr-muted">Recovery balance</span><span className="text-right">{money(item?.recoveryMinor ?? 0, currency)}</span>
              </div>
              {currency === 'GBP' && <p className="mt-4 text-xs leading-relaxed text-amber-200">{data.programme?.conversionEnabled?'Approved GBP credit can be converted to EUR using a displayed quote before confirmation.':'GBP credit stays separate until quoted conversion is enabled.'} Withdrawals are not implemented or approved.</p>}
            </article>
          })}
        </div>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Activity</p><h2 className="mt-1 font-display text-xl font-bold">Referral records</h2></div>
          <button className="btn-ghost" onClick={() => void load()} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh records'}</button>
        </div>
        {error && <p className="form-error mb-3" role="alert">{error}</p>}
        <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-mr-border bg-[#0b1025] p-1" role="tablist" aria-label="Referral record views">
          {([
            ['rewards', 'Current rewards'],
            ['ledger', 'Credit ledger'],
            ['legacy', 'Historical records'],
          ] as const).map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm ${tab === key ? 'bg-mr-purple/20 text-mr-purple-lt' : 'text-mr-muted hover:text-mr-white'}`}>{label}</button>)}
        </div>

        {tab === 'rewards' && (data.rewards.length ? <div className="space-y-2">{data.rewards.map(reward => <article key={reward.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div><p className="font-semibold">Level {reward.level} reward <span className="ml-2 text-xs font-normal text-mr-muted">#{reward.id}</span></p><p className="mt-1 text-xs text-mr-muted">Recorded {date(reward.created_at)} · {reward.available_after ? `Available after ${date(reward.available_after)}` : 'Availability not set'}</p></div>
          <div className="flex items-center gap-3"><span className="font-mono text-sm font-semibold">{money(reward.amount_minor, reward.currency)}</span><span className="badge" style={{ color: reward.status === 'available' ? '#86efac' : '#fcd34d', background: reward.status === 'available' ? 'rgba(34,197,94,.1)' : 'rgba(245,158,11,.1)' }}>{reward.status.replaceAll('_', ' ')}</span></div>
        </article>)}</div> : <Empty title="No current rewards recorded" detail="A referral only earns a reward when an approved qualification is satisfied and the reward is recorded." />)}

        {tab === 'ledger' && (data.ledger.length ? <div className="space-y-2">{data.ledger.map(entry => <article key={entry.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div><p className="font-semibold capitalize">{entry.kind.replaceAll('_', ' ')}</p><p className="mt-1 text-xs text-mr-muted">Ledger entry #{entry.id} · {date(entry.created_at)}</p></div>
          <p className={`font-mono text-sm font-semibold ${entry.amount_minor < 0 ? 'text-rose-200' : 'text-emerald-200'}`}>{entry.amount_minor > 0 ? '+' : ''}{money(entry.amount_minor, entry.currency)}</p>
        </article>)}</div> : <Empty title="The credit ledger is empty" detail="Verified credit movements will be itemised here. Balances in EUR and GBP remain separate." />)}

        {tab === 'legacy' && <div className="space-y-4">
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4 text-sm leading-relaxed text-amber-100">Preserved historical records are not automatically spendable or payout authorization. {data.programme?.enabled?'The approved paid-founder programme pays £15 / £5 / £2 GBP once after verified qualification and commission approval. Historical rows require individual evidence review.':'Programme activation and individual payment evidence are required before old records become eligible credit.'}</div>
          {data.referrals.history.length ? <div className="space-y-2"><h3 className="font-semibold">Artist referral history</h3>{data.referrals.history.map(referral => <article key={referral.id} className="card flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-semibold">{referral.artist_name || 'Artist record'}</p><p className="mt-1 text-xs text-mr-muted">Referral #{referral.id} · {date(referral.created_at)}</p></div><span className="badge" style={{ background: 'rgba(148,163,184,.1)', color: '#cbd5e1' }}>{referral.status.replaceAll('_', ' ')}</span></article>)}</div> : <Empty title="No preserved artist referrals" detail="New referrals and their qualification state will be listed here." />}
          {data.legacy.commissions.length ? <div className="space-y-2"><h3 className="font-semibold">Legacy commission records</h3>{data.legacy.commissions.map(item => <article key={item.id} className="card flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-semibold">Legacy level {item.level} record <span className="text-xs font-normal text-mr-muted">#{item.id}</span></p><p className="mt-1 text-xs text-mr-muted">{date(item.created_at)} · Historical status: {item.status}</p></div><span className="font-mono text-sm">{money(item.amount_pence, item.currency)}</span></article>)}</div> : <Empty title="No legacy commissions" detail="Old commission records, if any, remain separate from verified current rewards." />}
        </div>}
      </section>

      {(data.artist.founderVerified || data.artist.legacyFounder) && <section className="card p-5"><h2 className="font-display text-lg font-bold">{data.artist.founderVerified ? `Verified founding artist${data.artist.founderNumber ? ` #${String(data.artist.founderNumber).padStart(3, '0')}` : ''}` : 'Historical founder record'}</h2><p className="mt-2 text-sm leading-relaxed text-mr-muted">Founder status is distinct from the monthly membership and referral ledger. The historic £25 payment was one-time; there is no founder renewal fee.</p></section>}
    </div>
  )
}

function Empty({ title, detail }: { title: string; detail: string }) {
  return <div className="card border-dashed p-8 text-center"><p className="font-semibold">{title}</p><p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-mr-muted">{detail}</p></div>
}
