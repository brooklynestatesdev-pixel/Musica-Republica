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
    { href: '/browse',    label: 'Browse'    },
    { href: '/charts',    label: 'Charts'    },
    { href: '/promoters', label: 'Promoters' },
  ]

  const isActive = (href: string) => pathname === href || (pathname?.startsWith(href + '/') ?? false)

  return (
    <nav className="border-b border-mr-border backdrop-blur-md sticky top-0 z-50" style={{ background: 'rgba(7,9,26,0.95)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 flex-shrink-0">
          <Image src="/logo.jpg" alt="Musica Republica" width={38} height={38} className="rounded-lg object-contain bg-white p-0.5" />
          <span className="font-display font-bold text-sm hidden sm:block text-mr-white tracking-wide">Musica Republica</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(l => (
            <Link key={l.href} href={l.href}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${isActive(l.href) ? 'text-mr-white bg-white/5' : 'text-mr-muted hover:text-mr-white'}`}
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
                <Link href="/artist/dashboard" className={`text-sm transition-colors ${isActive('/artist/dashboard') ? 'text-mr-white' : 'text-mr-muted hover:text-mr-white'}`}>
                  Dashboard
                </Link>
              )}
              {session.user.role === 'fan' && (
                <Link href="/fan/library" className={`text-sm transition-colors flex items-center gap-1.5 ${isActive('/fan/library') ? 'text-mr-white' : 'text-mr-muted hover:text-mr-white'}`}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
                  Library
                </Link>
              )}
              {session.user.role === 'admin' && (
                <Link href="/admin" className="text-sm text-mr-red-lt hover:text-mr-red transition-colors">Admin</Link>
              )}
              <div className="relative">
                <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-mr-navy to-mr-purple flex items-center justify-center text-white text-xs font-bold">
                    {session.user.name?.[0]?.toUpperCase()}
                  </span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 card py-1 shadow-2xl z-50" style={{ border: '1px solid #1e2445' }}>
                    <p className="px-4 py-2.5 text-xs text-mr-muted truncate border-b border-mr-border">{session.user.email}</p>
                    {session.user.role === 'artist' && (
                      <>
                        <Link href="/artist/dashboard" className="block px-4 py-2.5 text-sm text-mr-light hover:text-mr-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                        <Link href="/artist/dashboard/upload" className="block px-4 py-2.5 text-sm text-mr-light hover:text-mr-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>Upload Track</Link>
                        <Link href="/artist/dashboard/referrals" className="block px-4 py-2.5 text-sm text-mr-light hover:text-mr-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>Referrals</Link>
                        <div className="border-t border-mr-border my-1" />
                      </>
                    )}
                    {session.user.role === 'fan' && (
                      <>
                        <Link href="/fan/library" className="block px-4 py-2.5 text-sm text-mr-light hover:text-mr-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>My Library</Link>
                        <div className="border-t border-mr-border my-1" />
                      </>
                    )}
                    {session.user.role === 'admin' && (
                      <>
                        <Link href="/admin" className="block px-4 py-2.5 text-sm text-mr-red-lt hover:text-mr-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>Admin Panel</Link>
                        <div className="border-t border-mr-border my-1" />
                      </>
                    )}
                    <button onClick={() => { signOut({ callbackUrl: '/' }); setMenuOpen(false) }} className="block w-full text-left px-4 py-2.5 text-sm text-mr-muted hover:text-mr-white hover:bg-white/5 transition-colors">
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-mr-muted hover:text-mr-white transition-colors px-4 py-2">Login</Link>
              <Link href="/signup/artist" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white py-2 px-5 rounded-xl transition-all hover:-translate-y-0.5"
                style={{ background: 'linear-gradient(135deg,#1a2a6c,#7c3aed)', boxShadow: '0 0 16px rgba(124,58,237,0.3)' }}>
                Join Early
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-mr-muted p-2" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M3 12h18M3 6h18M3 18h18" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-mr-border px-4 py-4 flex flex-col gap-1" style={{ background: 'rgba(14,18,41,0.98)' }}>
          {navLinks.map(l => (
            <Link key={l.href} href={l.href} className={`px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive(l.href) ? 'text-mr-white bg-white/5' : 'text-mr-light'}`} onClick={() => setMenuOpen(false)}>
              {l.label}
            </Link>
          ))}
          <div className="border-t border-mr-border mt-2 pt-3">
            {session ? (
              <>
                {session.user.role === 'artist' && (
                  <>
                    <Link href="/artist/dashboard" className="block px-3 py-2.5 text-sm text-mr-light" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                    <Link href="/artist/dashboard/upload" className="block px-3 py-2.5 text-sm text-mr-light" onClick={() => setMenuOpen(false)}>Upload Track</Link>
                    <Link href="/artist/dashboard/referrals" className="block px-3 py-2.5 text-sm text-mr-light" onClick={() => setMenuOpen(false)}>Referrals</Link>
                  </>
                )}
                {session.user.role === 'fan' && (
                  <Link href="/fan/library" className="block px-3 py-2.5 text-sm text-mr-light" onClick={() => setMenuOpen(false)}>My Library</Link>
                )}
                {session.user.role === 'admin' && (
                  <Link href="/admin" className="block px-3 py-2.5 text-sm text-mr-red-lt" onClick={() => setMenuOpen(false)}>Admin Panel</Link>
                )}
                <div className="mt-2 pt-2 border-t border-mr-border">
                  <button onClick={() => { signOut({ callbackUrl: '/' }); setMenuOpen(false) }} className="px-3 py-2.5 text-sm text-mr-muted w-full text-left">Sign out</button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <Link href="/login" className="px-3 py-2.5 text-sm text-mr-light" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link href="/signup/artist" className="btn-primary text-center py-2.5" onClick={() => setMenuOpen(false)}>Join Early</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
