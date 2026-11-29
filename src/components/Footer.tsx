import Link from 'next/link'
import Image from 'next/image'
import { PLATFORM_MESSAGES } from '@/lib/platformMessages'

export default function Footer() {
  return (
    <footer className="border-t border-mr-border" style={{ background: '#07091a' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-10">

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10 mb-12">

          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4">
              <Image
                src="/logo.png"
                alt="Musica Republica"
                width={38}
                height={38}
                style={{ width: 38, height: 38, borderRadius: 12, objectFit: 'cover', boxShadow: '0 0 10px rgba(124,58,237,0.3)' }}
              />
              <span className="font-display font-bold text-[0.9375rem] text-mr-white">Musica Republica</span>
            </Link>
            <p className="text-[0.9375rem] font-semibold text-mr-white leading-snug max-w-[220px] mb-1">
              {PLATFORM_MESSAGES.tagline2}
            </p>
            <p className="text-[0.9375rem] text-mr-muted leading-relaxed max-w-[220px]">
              {PLATFORM_MESSAGES.primary}
            </p>
            <div className="flex gap-2.5 mt-5">
              <a
                href="mailto:build@musicarepublica.com"
                title="Email us"
                className="w-9 h-9 rounded-lg border border-mr-border flex items-center justify-center text-mr-muted hover:text-mr-white hover:border-mr-purple/40 transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect width="20" height="16" x="2" y="4" rx="2"/>
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <p className="text-sm font-semibold text-mr-white uppercase tracking-widest mb-5">Product</p>
            <ul className="flex flex-col gap-4">
              <li><Link href="/browse"    className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Browse Music</Link></li>
              <li><Link href="/discover"  className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Discover Artists</Link></li>
              <li><Link href="/charts"    className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Charts</Link></li>
              <li><Link href="/promoters" className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">For Promoters</Link></li>
              <li><Link href="/signup/fan" className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Fan Signup</Link></li>
            </ul>
          </div>

          {/* Artists */}
          <div>
            <p className="text-sm font-semibold text-mr-white uppercase tracking-widest mb-5">Artists</p>
            <ul className="flex flex-col gap-4">
              <li><Link href="/artist-apply"               className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Apply as Artist</Link></li>
              <li><Link href="/founding-artists"           className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Founding Artists</Link></li>
              <li><Link href="/ai-music"                  className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">AI Music</Link></li>
              <li><Link href="/music-video"               className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Music Video Studio</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <p className="text-sm font-semibold text-mr-white uppercase tracking-widest mb-5">Company</p>
            <ul className="flex flex-col gap-4">
              <li><Link href="/about"                      className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">About Us</Link></li>
              <li><Link href="/roadmap"                    className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Roadmap</Link></li>
              <li><Link href="/promoters-and-investors"    className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Promoters &amp; Investors</Link></li>
              <li><Link href="/legal"                      className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/legal#privacy"              className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/promoters-and-investors#contact" className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Contact Us</Link></li>
              <li><a href="mailto:legal@musicarepublica.com" className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">Legal Enquiries</a></li>
            </ul>
          </div>
        </div>

        <nav aria-label="Coming soon features" className="border-t border-mr-border pt-6 pb-8">
          <p className="text-sm font-semibold text-mr-white uppercase tracking-widest mb-5">Coming Soon</p>
          <ul className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">
            {[
              ['live-events', 'Live Events'],
              ['ticketing', 'Ticketing'],
              ['merchandise', 'Merchandise'],
              ['artist-marketplace', 'Artist Marketplace'],
              ['promoter-dashboard', 'Promoter Dashboard'],
              ['distribution', 'Distribution'],
              ['ai-tools', 'AI Collaboration Tools'],
              ['analytics', 'Analytics'],
            ].map(([feature, label]) => (
              <li key={feature}>
                <Link href={`/coming-soon/${feature}`} className="text-[0.9375rem] text-mr-muted hover:text-mr-white transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Platform tagline row */}
        <div className="border-t border-mr-border pt-6 pb-4 text-center">
          <p className="text-sm font-semibold" style={{ color: '#c9a84c', letterSpacing: '0.04em' }}>
            {PLATFORM_MESSAGES.shortName} — {PLATFORM_MESSAGES.primary}
          </p>
          <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.38)', letterSpacing: '0.06em' }}>
            {PLATFORM_MESSAGES.tagline2}
          </p>
        </div>

        <div className="border-t border-mr-border pt-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[0.9375rem] text-mr-muted">
            © {new Date().getFullYear()} Musica Republica. All rights reserved.
          </p>
          <p className="text-[0.9375rem] text-mr-muted">
            Artists keep <span className="text-mr-white font-medium">80%</span>
            {' · '}
            100% royalty ownership
          </p>
        </div>
      </div>
    </footer>
  )
}
