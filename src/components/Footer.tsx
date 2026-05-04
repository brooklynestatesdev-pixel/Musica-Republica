import Link from 'next/link'
import Image from 'next/image'

export default function Footer() {
  return (
    <footer className="border-t border-mr-border" style={{ background: '#07091a' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-10">

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10 mb-12">

          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4">
              <Image
                src="/logo.jpg"
                alt="Musica Republica"
                width={34}
                height={34}
                className="rounded-lg object-contain bg-white p-0.5"
              />
              <span className="font-display font-bold text-sm text-mr-white">Musica Republica</span>
            </Link>
            <p className="text-sm text-mr-muted leading-relaxed max-w-[220px]">
              The independent artist platform. Upload, sell, and own your music.
            </p>
            <div className="flex gap-2.5 mt-5">
              <a
                href="mailto:build@musicarepublica.com"
                title="Email us"
                className="w-8 h-8 rounded-lg border border-mr-border flex items-center justify-center text-mr-muted hover:text-mr-white hover:border-mr-purple/40 transition-all"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect width="20" height="16" x="2" y="4" rx="2"/>
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <p className="text-xs font-semibold text-mr-white uppercase tracking-widest mb-5">Product</p>
            <ul className="flex flex-col gap-3.5">
              <li>
                <Link href="/browse" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  Browse Music
                </Link>
              </li>
              <li>
                <Link href="/charts" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  Charts
                </Link>
              </li>
              <li>
                <Link href="/promoters" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  For Promoters
                </Link>
              </li>
              <li>
                <Link href="/signup/fan" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  Fan Signup
                </Link>
              </li>
            </ul>
          </div>

          {/* Artists */}
          <div>
            <p className="text-xs font-semibold text-mr-white uppercase tracking-widest mb-5">Artists</p>
            <ul className="flex flex-col gap-3.5">
              <li>
                <Link href="/signup/artist" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  Start Selling
                </Link>
              </li>
              <li>
                <Link href="/artist/dashboard/upload" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  Upload Track
                </Link>
              </li>
              <li>
                <Link href="/artist/dashboard/referrals" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  Referral Program
                </Link>
              </li>
              <li>
                <Link href="/artist/dashboard/earnings" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  Earnings
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <p className="text-xs font-semibold text-mr-white uppercase tracking-widest mb-5">Company</p>
            <ul className="flex flex-col gap-3.5">
              <li>
                <Link href="/legal" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/legal#privacy" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/promoters#contact" className="text-sm text-mr-muted hover:text-mr-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href="mailto:legal@musicarepublica.com"
                  className="text-sm text-mr-muted hover:text-mr-white transition-colors"
                >
                  Legal Enquiries
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-mr-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-mr-muted">
            © {new Date().getFullYear()} Musica Republica. All rights reserved.
          </p>
          <p className="text-sm text-mr-muted">
            Artists keep <span className="text-mr-white font-medium">80%</span>
            {' · '}
            100% royalty ownership
          </p>
        </div>
      </div>
    </footer>
  )
}
