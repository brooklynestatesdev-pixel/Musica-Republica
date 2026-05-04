'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-mr-bg flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-6xl font-display font-bold text-mr-purple mb-4">500</p>
        <h1 className="text-2xl font-display font-bold text-mr-white mb-3">Something went wrong</h1>
        <p className="text-mr-muted mb-8">An unexpected error occurred.</p>
        <div className="flex gap-4 justify-center">
          <button onClick={reset} className="btn-primary">Try again</button>
          <Link href="/" className="btn-secondary">Go home</Link>
        </div>
      </div>
    </div>
  )
}
