'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type MembershipResponse = {
  membership: {
    status: string
    cohort: string
    trialEndsAt: string | null
    daysRemaining: number | null
    currentAccess: boolean
    billingHold: boolean
    blockedReason: string | null
  }
}

function statusLabel(membership: MembershipResponse['membership']) {
  if (membership.billingHold) return 'Billing on hold'
  if (membership.status === 'founder_active') return 'Verified founder'
  if (membership.status === 'trial_active') return 'Free trial'
  if (membership.status === 'active') return 'Membership active'
  if (membership.currentAccess) return 'Access preserved'
  return membership.status.replaceAll('_', ' ')
}

export default function MembershipSummary() {
  const [membership, setMembership] = useState<MembershipResponse['membership'] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/artist/membership', { cache: 'no-store' })
      const data = await response.json()
      if (!response.ok || data.error) throw new Error(data.error || 'Membership details could not be loaded.')
      setMembership(data.membership)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Membership details could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  return (
    <section className="card p-5 sm:p-6" aria-labelledby="membership-summary-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-mr-muted">Your account</p>
          <h2 id="membership-summary-title" className="font-display text-xl font-bold mt-1">Membership</h2>
          {loading ? (
            <div className="mt-3 h-5 w-40 animate-pulse rounded bg-mr-border" aria-label="Loading membership" />
          ) : error ? (
            <p className="mt-2 text-sm text-rose-300" role="status">{error}</p>
          ) : membership ? (
            <>
              <p className="mt-2 flex items-center gap-2 text-sm text-mr-light">
                <span className={`inline-block h-2 w-2 rounded-full ${membership.currentAccess ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                <span className="capitalize">{statusLabel(membership)}</span>
              </p>
              {membership.status === 'trial_active' && membership.daysRemaining !== null && (
                <p className="mt-1 text-sm text-mr-muted">
                  {membership.daysRemaining} {membership.daysRemaining === 1 ? 'day' : 'days'} remain in your 7-day trial.
                  {membership.trialEndsAt && ` Trial ends ${new Date(membership.trialEndsAt).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})}.`}
                </p>
              )}
              {membership.blockedReason && <p className="mt-2 max-w-lg text-xs leading-relaxed text-amber-200">{membership.blockedReason}</p>}
            </>
          ) : null}
        </div>
        <Link href="/artist/dashboard/membership" className="btn-secondary w-auto px-4 py-2.5 text-sm">
          Manage subscription
        </Link>
      </div>
      <p className="mt-4 border-t border-mr-border pt-3 text-xs leading-relaxed text-mr-muted">
        Standard membership is €10 monthly after a 7-day trial. No automatic charges are enabled.
      </p>
      {error && <button onClick={() => void load()} className="mt-3 text-sm text-mr-purple-lt underline underline-offset-4">Try again</button>}
    </section>
  )
}
