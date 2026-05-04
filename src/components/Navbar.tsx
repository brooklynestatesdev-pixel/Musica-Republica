'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const { data: session } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()

  const navLinks = [
    { href: '/',       label: 'Home'     },
    { href: '/#features', label: 'Features' },
    { href: '/browse', label: 'Artists'  },
  ]

  return (
    <nav className="border-b border-mr-border bg-mr-bg/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 flex-shrink-0">
          <Image
            src="/logo.jpg"
            alt="Musica Republica"
            width={40}
            height={40}
            className="rounded-lg object-contain bg-white p-0.5"
          />
          <span className="font-display font-bold text-sm hidden sm:block text-mr-white tracking-wide">
            Musica Republica
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`nav-link px-4 py-2 rounded-lg transition-colors ${
                pathname === l.href ? 'text-mr-white bg-white/5' : ''
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Auth area */}
        <div className="hidden md:flex items-center gap-3">
          {session ? (
            <>
              {session.user.role === 'artist' && (
                <Link href="/artist/dashboard" className="nav-link">Dashboard</Link>
              )}
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 text-sm text-mr-light hover:text-mr-white transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-mr-navy to-mr-purple flex items-center justify-center text-white text-xs font-bold">
                    {session.user.name?.[0]?.toUpperCase()}
                  </span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 card py-1 shadow-2xl z-50 border border-mr-border">
                    <p className="px-4 py-2 text-xs text-mr-muted truncate">{session.user.email}</p>
                    <div className="border-t border-mr-border my-1" />
                    {session.user.role === 'artist' && (
                      <>
                        <Link href="/artist/dashboard" className="block px-4 py-2 text-sm text-mr-light hover:text-mr-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                        <Link href="/artist/dashboard/upload" className="block px-4 py-2 text-sm text-mr-light hover:text-mr-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>Upload Track</Link>
                        <Link href="/artist/dashboard/referrals" className="block px-4 py-2 text-sm text-mr-light hover:text-mr-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>Referrals</Link>
                        <div className="border-t border-mr-border my-1" />
                      </>
                    )}
                    <button
                      onClick={() => { signOut({ callbackUrl: '/' }); setMenuOpen(false) }}
                      className="block w-full text-left px-4 py-2 text-sm text-mr-muted hover:text-mr-white hover:bg-white/5 transition-colors"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link px-4 py-2">Login</Link>
              <Link
                href="/signup/artist"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white py-2 px-5 rounded-xl transition-all"
                style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 0 16px rgba(124,58,237,0.3)' }}
              >
                Join Early
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-mr-muted p-2" onClick={() => setMenuOpen(!menuOpen)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen
              ? <path d="M18 6L6 18M6 6l12 12" />
              : <path d="M3 12h18M3 6h18M3 18h18" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-mr-border bg-mr-surface px-4 py-4 flex flex-col gap-3">
          {navLinks.map(l => (
            <Link key={l.href} href={l.href} className="text-sm text-mr-light" onClick={() => setMenuOpen(false)}>{l.label}</Link>
          ))}
          <div className="border-t border-mr-border pt-3">
            {session ? (
              <button onClick={() => signOut({ callbackUrl: '/' })} className="text-left text-sm text-mr-muted">Sign out</button>
            ) : (
              <div className="flex flex-col gap-2">
                <Link href="/login" className="text-sm text-mr-light" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link href="/signup/artist" className="text-sm text-mr-purple-lt font-semibold" onClick={() => setMenuOpen(false)}>Join Early →</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
