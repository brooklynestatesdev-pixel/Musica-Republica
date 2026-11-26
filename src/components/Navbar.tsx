'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useSession, signOut } from 'next-auth/react'
import { useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

const NAV_LINKS = [
  { href: '/about',                     label: 'About Us'                },
  { href: '/',                          label: 'Home'                    },
  { href: '/browse',                    label: 'Browse'                  },
  { href: '/founding-artists',          label: 'Founding Artists'        },
  { href: '/ai-music',                  label: 'AI Music'                },
  { href: '/promoters-and-investors',   label: 'Promoters & Investors'   },
  { href: '/roadmap',                   label: 'Roadmap'                 },
]

const MORE_LINKS = [
  { href: '/coming-soon/live-events',      label: 'Live Events' },
  { href: '/coming-soon/ticketing',        label: 'Ticketing' },
  { href: '/coming-soon/merchandise',      label: 'Merchandise' },
  { href: '/coming-soon/artist-marketplace', label: 'Marketplace' },
  { href: '/coming-soon/distribution',     label: 'Distribution' },
  { href: '/coming-soon/analytics',        label: 'Analytics' },
]

function MoreDropdown() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const isActive = (href: string) => pathname === href || (pathname?.startsWith(href + '/') ?? false)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-haspopup="menu"
        className="flex items-center gap-1 px-3 py-2 rounded-lg text-[0.875rem] font-medium text-[#7e8fad] hover:text-white hover:bg-white/5 transition-all">
        More
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={`transition-transform ${open ? 'rotate-180' : ''}`}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-full mt-2 w-52 rounded-2xl py-1.5 shadow-2xl z-50"
          style={{ background: 'rgba(14,18,41,0.98)', border: '1px solid #1e2445', backdropFilter: 'blur(20px)' }}>
          <p className="px-3 pt-1 pb-2 text-xs font-semibold text-mr-muted uppercase tracking-wider">Coming Soon</p>
          {MORE_LINKS.filter(l => l.href.startsWith('/coming-soon')).map(l => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
              role="menuitem" aria-current={isActive(l.href) ? 'page' : undefined}
              className="flex items-center justify-between px-3 py-2 text-[0.875rem] text-[#7e8fad] hover:text-white hover:bg-white/5 transition-colors rounded-lg mx-1">
              {l.label}
              <span className="text-xs text-mr-muted">Soon</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Navbar() {
  const { data: session } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!profileOpen) return
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [profileOpen])

  useEffect(() => {
    setMobileOpen(false)
    setProfileOpen(false)
  }, [pathname])

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname === href || (pathname?.startsWith(href + '/') ?? false)
  }

  return (
    <nav
      className="sticky top-0 z-50 border-b transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(7,9,26,0.97)' : 'rgba(7,9,26,0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottomColor: scrolled ? '#1e2445' : 'rgba(30,36,69,0.55)',
        boxShadow: scrolled ? '0 1px 0 rgba(124,58,237,0.07), 0 4px 24px rgba(0,0,0,0.25)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 flex items-center justify-between gap-2 h-16">

        {/* ── Logo ── */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
          <Image
            src="/logo.png"
            alt="Musica Republica"
            width={40}
            height={40}
            style={{ width: 40, height: 40, borderRadius: 12, objectFit: 'cover', boxShadow: '0 0 12px rgba(124,58,237,0.35)' }}
            className="transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-display font-bold text-[0.9375rem] hidden min-[1280px]:block text-white tracking-wide">
            Musica Republica
          </span>
        </Link>

        {/* ── Desktop nav links ── */}
        <div className="hidden min-[1024px]:flex flex-1 min-w-0 items-center justify-center gap-0 whitespace-nowrap">
          {NAV_LINKS.map(l => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={`relative px-1.5 min-[1280px]:px-2 py-2 rounded-lg text-[0.7rem] min-[1280px]:text-[0.75rem] min-[1366px]:text-[0.8rem] font-medium transition-all duration-200 ${
                isActive(l.href)
                  ? 'text-white'
                  : 'text-[#7e8fad] hover:text-white hover:bg-white/5'
              }`}
            >
              {l.label}
              {isActive(l.href) && (
                <span
                  className="absolute left-3 right-3 rounded-full bg-mr-purple"
                  style={{ bottom: '-1px', height: '2px' }}
                />
              )}
            </Link>
          ))}
          <Link href="/music-video" aria-current={isActive('/music-video') ? 'page' : undefined}
            className={`relative whitespace-nowrap px-1.5 min-[1280px]:px-2 py-2 rounded-lg text-[0.7rem] min-[1280px]:text-[0.75rem] min-[1366px]:text-[0.8rem] font-medium transition-all duration-200 ${isActive('/music-video') ? 'text-white' : 'text-[#7e8fad] hover:text-white hover:bg-white/5'}`}>
            Music Video Studio
            {isActive('/music-video') && <span className="absolute left-1.5 right-1.5 rounded-full bg-mr-purple" style={{ bottom: '-1px', height: '2px' }} />}
          </Link>
          {/* Coming-soon pages remain grouped in More. */}
          <MoreDropdown />
        </div>

        {/* ── Right: auth + CTA ── */}
        <div className="hidden min-[1024px]:flex flex-shrink-0 items-center gap-2 min-[1280px]:gap-3">
          {session ? (
            <>
              {session.user.role === 'artist' && (
                <Link
                  href="/artist/dashboard"
                  aria-current={isActive('/artist/dashboard') ? 'page' : undefined}
                  className={`text-[0.8rem] min-[1366px]:text-[0.875rem] transition-colors ${
                    isActive('/artist/dashboard') ? 'text-white' : 'text-[#7e8fad] hover:text-white'
                  }`}
                >
                  Dashboard
                </Link>
              )}
              {session.user.role === 'fan' && (
                <Link
                  href="/fan/library"
                  aria-current={isActive('/fan/library') ? 'page' : undefined}
                  className={`text-[0.8rem] min-[1366px]:text-[0.875rem] transition-colors inline-flex items-center gap-1.5 ${
                    isActive('/fan/library') ? 'text-white' : 'text-[#7e8fad] hover:text-white'
                  }`}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                  </svg>
                  Library
                </Link>
              )}
              {session.user.role === 'admin' && (
                <Link href="/admin" aria-current={isActive('/admin') ? 'page' : undefined} className="text-[0.8rem] text-mr-red-lt hover:text-mr-red transition-colors">
                  Admin
                </Link>
              )}

              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(p => !p)}
                  className="focus:outline-none"
                  aria-label="Account menu"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                >
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-mr-navy to-mr-purple flex items-center justify-center text-white text-xs font-bold ring-2 ring-transparent hover:ring-mr-purple/40 transition-all">
                    {session.user.name?.[0]?.toUpperCase() ?? '?'}
                  </span>
                </button>

                {profileOpen && (
                  <div role="menu" className="absolute right-0 top-full mt-2 w-56 bg-mr-surface rounded-2xl py-1 shadow-2xl z-50 border border-mr-border">
                    <p className="px-4 py-2.5 text-sm text-mr-muted truncate border-b border-mr-border">
                      {session.user.email}
                    </p>
                    {session.user.role === 'artist' && (
                      <>
                        <Link role="menuitem" href="/artist/dashboard"          className="block px-4 py-2.5 text-[0.9375rem] text-mr-light hover:text-white hover:bg-white/5 transition-colors" onClick={() => setProfileOpen(false)}>Dashboard</Link>
                        <Link role="menuitem" href="/artist/dashboard/upload"   className="block px-4 py-2.5 text-[0.9375rem] text-mr-light hover:text-white hover:bg-white/5 transition-colors" onClick={() => setProfileOpen(false)}>Upload Track</Link>
                        <Link role="menuitem" href="/artist/dashboard/referrals" className="block px-4 py-2.5 text-[0.9375rem] text-mr-light hover:text-white hover:bg-white/5 transition-colors" onClick={() => setProfileOpen(false)}>Referrals</Link>
                        <div className="border-t border-mr-border my-1" />
                      </>
                    )}
                    {session.user.role === 'fan' && (
                      <>
                        <Link role="menuitem" href="/fan/library" className="block px-4 py-2.5 text-[0.9375rem] text-mr-light hover:text-white hover:bg-white/5 transition-colors" onClick={() => setProfileOpen(false)}>My Library</Link>
                        <div className="border-t border-mr-border my-1" />
                      </>
                    )}
                    {session.user.role === 'admin' && (
                      <>
                        <Link role="menuitem" href="/admin" className="block px-4 py-2.5 text-[0.9375rem] text-mr-red-lt hover:text-white hover:bg-white/5 transition-colors" onClick={() => setProfileOpen(false)}>Admin Panel</Link>
                        <div className="border-t border-mr-border my-1" />
                      </>
                    )}
                    <button
                      role="menuitem"
                      onClick={() => { signOut({ callbackUrl: window.location.origin + '/' }); setProfileOpen(false) }}
                      className="block w-full text-left px-4 py-2.5 text-[0.9375rem] text-mr-muted hover:text-white hover:bg-white/5 transition-colors"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                  className="text-[0.8rem] min-[1366px]:text-[0.875rem] text-[#7e8fad] hover:text-white transition-colors px-2 py-2 rounded-lg hover:bg-white/5"
              >
                Login
              </Link>
              <Link
                href="/founding-artists"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs min-[1366px]:text-sm font-semibold text-white py-2 px-3 min-[1366px]:py-2.5 min-[1366px]:px-4 rounded-xl transition-all hover:-translate-y-0.5 active:scale-95 active:translate-y-0"
                style={{
                  background: 'linear-gradient(135deg,#e91e8c,#7c3aed)',
                  boxShadow: '0 4px 18px rgba(233,30,140,0.38)',
                }}
              >
                Join The First 1,000
              </Link>
            </>
          )}
        </div>

        {/* ── Mobile: login + hamburger ── */}
        <div className="min-[1024px]:hidden flex items-center gap-2">
          {!session && (
            <Link
              href="/login"
              className="text-[0.875rem] font-medium text-[#8896b8] hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
            >
              Login
            </Link>
          )}
        <button
          className="p-2 rounded-lg text-[#7e8fad] hover:text-white hover:bg-white/5 transition-colors"
          onClick={() => setMobileOpen(o => !o)}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? 'mobile-navigation-drawer' : undefined}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {mobileOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <>
                <line x1="3" y1="6"  x2="21" y2="6"  />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
        </div>
      </div>

      {/* ── Mobile drawer ── */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="min-[1024px]:hidden border-t px-4 pt-3 pb-5 flex flex-col gap-1"
          style={{ background: 'rgba(10,13,30,0.98)', borderColor: '#1e2445' }}
        >
          {NAV_LINKS.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={`flex items-center justify-between px-4 py-3 rounded-xl text-[0.9375rem] font-medium transition-all ${
                isActive(l.href)
                  ? 'text-white bg-mr-purple/10 border border-mr-purple/20'
                  : 'text-[#8896b8] hover:text-white hover:bg-white/5'
              }`}
            >
              {l.label}
              {isActive(l.href) && (
                <span className="w-1.5 h-1.5 rounded-full bg-mr-purple flex-shrink-0" />
              )}
            </Link>
          ))}
          <div className="border-t border-mr-border my-1" />
          <Link href="/music-video" onClick={() => setMobileOpen(false)}
            aria-current={isActive('/music-video') ? 'page' : undefined}
            className={`px-4 py-3 rounded-xl text-[0.9375rem] ${isActive('/music-video') ? 'text-white bg-mr-purple/10 border border-mr-purple/20' : 'text-[#8896b8] hover:text-white hover:bg-white/5'}`}>
            Music Video Studio
          </Link>
          <p className="px-4 pt-1 pb-0.5 text-xs font-semibold text-mr-muted uppercase tracking-wider">Coming Soon</p>
          {MORE_LINKS.filter(l => l.href.startsWith('/coming-soon')).map(l => (
            <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between px-4 py-2.5 rounded-xl text-[0.875rem] text-[#8896b8] hover:text-white hover:bg-white/5 transition-all">
              {l.label}
              <span className="text-xs text-mr-muted">Soon</span>
            </Link>
          ))}
          <div className="border-t border-mr-border mt-2 pt-3 flex flex-col gap-1">
            {session ? (
              <>
                <p className="px-4 py-1.5 text-sm text-mr-muted">
                  Signed in as{' '}
                  <span className="text-mr-light">{session.user.name}</span>
                </p>
                {session.user.role === 'artist' && (
                  <>
                    <Link href="/artist/dashboard"           className="block px-4 py-2.5 text-[0.9375rem] text-[#8896b8] hover:text-white hover:bg-white/5 rounded-xl transition-all" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                    <Link href="/artist/dashboard/upload"    className="block px-4 py-2.5 text-[0.9375rem] text-[#8896b8] hover:text-white hover:bg-white/5 rounded-xl transition-all" onClick={() => setMobileOpen(false)}>Upload Track</Link>
                    <Link href="/artist/dashboard/referrals" className="block px-4 py-2.5 text-[0.9375rem] text-[#8896b8] hover:text-white hover:bg-white/5 rounded-xl transition-all" onClick={() => setMobileOpen(false)}>Referrals</Link>
                  </>
                )}
                {session.user.role === 'fan' && (
                  <Link href="/fan/library" className="block px-4 py-2.5 text-[0.9375rem] text-[#8896b8] hover:text-white hover:bg-white/5 rounded-xl transition-all" onClick={() => setMobileOpen(false)}>My Library</Link>
                )}
                {session.user.role === 'admin' && (
                  <Link href="/admin" className="block px-4 py-2.5 text-[0.9375rem] text-mr-red-lt hover:bg-white/5 rounded-xl transition-all" onClick={() => setMobileOpen(false)}>Admin Panel</Link>
                )}
                <button
                  onClick={() => { signOut({ callbackUrl: window.location.origin + '/' }); setMobileOpen(false) }}
                  className="mt-1 text-left px-4 py-2.5 text-[0.9375rem] text-mr-muted hover:text-white hover:bg-white/5 rounded-xl transition-all"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-3 text-[0.9375rem] text-[#8896b8] hover:text-white hover:bg-white/5 rounded-xl transition-all"
                  onClick={() => setMobileOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/founding-artists"
                  className="btn-primary mt-1"
                  onClick={() => setMobileOpen(false)}
                >
                  Join The First 1,000
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
