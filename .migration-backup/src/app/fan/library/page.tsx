'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { formatCurrency, formatDate } from '@/lib/utils'
import PlayButton from '@/components/PlayButton'
import CoverImage from '@/components/CoverImage'

export default function FanLibraryPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [library, setLibrary] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login?callbackUrl=/fan/library'); return }
    if (status === 'loading') return
    fetch('/api/fan/library')
      .then(r => r.json())
      .then(d => { setLibrary(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [status])

  if (status === 'loading' || loading) return (
    <div className="min-h-screen bg-mr-bg">
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-3">
        {[1,2,3,4].map(i => (
          <div key={i} className="card p-5 flex gap-4 animate-pulse">
            <div className="w-16 h-16 rounded-xl bg-mr-border flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-mr-border rounded w-1/3" />
              <div className="h-3 bg-mr-border rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-mr-bg pb-24">

      {/* ── Cinematic page banner ── */}
      <section className="relative overflow-hidden pt-14 pb-10 px-4">
        {/* Concert crowd raised hands: fan identity, being in the moment */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <img
            src="/cinematic/concert-crowd-raised.jpg"
            alt=""
            aria-hidden
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.09, objectPosition: 'center 25%' }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(7,9,26,0.72) 0%, rgba(7,9,26,0.30) 50%, rgba(7,9,26,0.90) 100%)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 55% 60% at 50% 20%, rgba(234,88,12,0.04) 0%, transparent 65%)' }} />
        </div>
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="font-display font-bold text-4xl md:text-5xl mb-1" style={{ letterSpacing: '-0.02em' }}>My Library</h1>
              <p className="text-mr-muted text-[0.9375rem] mt-1 leading-relaxed">
                {library.length === 0 ? 'Your purchased music will appear here.' : `${library.length} track${library.length !== 1 ? 's' : ''} purchased`}
              </p>
            </div>
            {library.length > 0 && (
              <Link href="/browse" className="btn-secondary py-2 px-5 w-auto text-sm flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                Browse more
              </Link>
            )}
          </div>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 sm:px-6">
        <Link href="/payments" className="block text-mr-purple-lt underline mb-6">View pending Tide payments and submit payment references →</Link>
        {library.length === 0 ? (
          <div className="card p-16 text-center">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-mr-purple/60">
                <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
              </svg>
            </div>
            <h2 className="font-display font-bold text-xl mb-2">No music yet</h2>
            <p className="text-mr-muted text-sm mb-8 max-w-md mx-auto">Browse our catalog and support independent artists. All purchases go directly to the artist.</p>
            <Link href="/browse" className="btn-primary w-auto px-8 inline-flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              Browse Music
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {library.map((item: any) => {
              const playerTrack = {
                id: item.track.id,
                title: item.track.title,
                artistName: item.artist.artistName,
                artistSlug: item.artist.slug,
                coverUrl: item.track.coverUrl || '',
                fileUrl: item.track.fileUrl,
                priceCents: item.track.priceCents,
                currency: item.track.currency,
              }
              return (
                <div key={item.purchaseId} className="card p-4 sm:p-5 flex items-center gap-4 hover:border-mr-purple/20 transition-all">
                  <div
                    className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.55),rgba(124,58,237,0.28))' }}
                  >
                    <CoverImage src={item.track.coverUrl} alt={item.track.title} rounded="rounded-xl" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link href={`/track/${item.track.id}`} className="font-semibold text-[0.9375rem] text-mr-white hover:text-mr-purple-lt transition-colors truncate block leading-snug">
                      {item.track.title}
                    </Link>
                    <Link href={`/artist/${item.artist.slug}`} className="text-sm text-mr-muted hover:text-mr-white transition-colors truncate block leading-snug">
                      {item.artist.artistName}
                    </Link>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      {item.track.genre && <span className="text-sm text-mr-muted">{item.track.genre}</span>}
                      <span className="text-sm text-mr-muted">Purchased {formatDate(item.purchasedAt)}</span>
                      {item.demo === 'demo' && (
                        <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'rgba(22,163,74,0.15)', color: '#4ade80' }}>Demo purchase</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <PlayButton track={playerTrack} size="md" />
                    {item.track.downloadsEnabled && (
                      <a
                        href={item.track.fileUrl}
                        download
                        className="p-2.5 rounded-xl border border-mr-border hover:border-mr-purple/40 text-mr-muted hover:text-mr-white transition-all"
                        title="Download"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
