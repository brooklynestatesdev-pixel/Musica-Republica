'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  referralCode: string
  artistName: string
}

export default function RefRedirector({ referralCode, artistName }: Props) {
  const router = useRouter()

  useEffect(() => {
    if (referralCode) {
      // Set the cookie client-side — no proxy URL issues
      const maxAge = 60 * 60 * 24 * 7 // 7 days
      document.cookie = `mr_ref=${encodeURIComponent(referralCode)}; Max-Age=${maxAge}; Path=/; SameSite=Lax`
      // Use Next.js router for a relative client-side navigation — always correct
      router.replace(`/signup/artist?ref=${encodeURIComponent(referralCode)}`)
    } else {
      router.replace('/signup/artist')
    }
  }, [referralCode, router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-2 border-mr-purple-lt border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-mr-muted text-sm">
          {referralCode ? `Joining via ${artistName || 'referral'}…` : 'Redirecting…'}
        </p>
      </div>
    </div>
  )
}
