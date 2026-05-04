'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'

export default function Navbar() {
  const { data: session } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="border-b border-pm-border bg-pm-black/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-[15px]">
          <span className="w-2.5 h-2.5 rounded-full bg-pm-gold inline-block" />
          Musica Republica
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/browse" className="nav-link">Browse</Link>
          {session ? (
            <>
              {session.user.role === 'artist' && (
                <Link href="/artist/dashboard" className="nav-link">Dashboard</Link>
              )}
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 text-sm text-pm-light hover:text-white transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-pm-gold/20 border border-pm-gold/30 flex items-center justify-center text-pm-gold text-xs font-bold">
                    {session.user.name?.[0]?.toUpperCase()}
                  </span>
                  <span>{session.user.name}</span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 card py-1 shadow-xl z-50">
                    {session.user.role === 'artist' && (
                      <>
                        <Link href="/artist/dashboard" className="block px-4 py-2 text-sm text-pm-light hover:text-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                        <Link href="/artist/dashboard/upload" className="block px-4 py-2 text-sm text-pm-light hover:text-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>Upload Track</Link>
                        <Link href="/artist/dashboard/referrals" className="block px-4 py-2 text-sm text-pm-light hover:text-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>Referrals</Link>
                        <div className="border-t border-pm-border my-1" />
                      </>
                    )}
                    <button
                      onClick={() => { signOut({ callbackUrl: '/' }); setMenuOpen(false) }}
                      className="block w-full text-left px-4 py-2 text-sm text-pm-muted hover:text-white hover:bg-white/5 transition-colors"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">Log in</Link>
              <Link href="/signup/artist" className="btn-primary py-2 px-5 w-auto text-sm">
                Start Selling
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-pm-muted" onClick={() => setMenuOpen(!menuOpen)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen
              ? <path d="M18 6L6 18M6 6l12 12" />
              : <path d="M3 12h18M3 6h18M3 18h18" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-pm-border bg-pm-dark px-4 py-4 flex flex-col gap-3">
          <Link href="/browse" className="text-sm text-pm-light" onClick={() => setMenuOpen(false)}>Browse</Link>
          {session ? (
            <>
              {session.user.role === 'artist' && (
                <Link href="/artist/dashboard" className="text-sm text-pm-light" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              )}
              <button onClick={() => signOut({ callbackUrl: '/' })} className="text-left text-sm text-pm-muted">Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-pm-light" onClick={() => setMenuOpen(false)}>Log in</Link>
              <Link href="/signup/artist" className="text-sm text-pm-gold" onClick={() => setMenuOpen(false)}>Start Selling</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
