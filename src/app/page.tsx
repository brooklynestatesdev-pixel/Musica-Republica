import Link from 'next/link'
import Navbar from '@/components/Navbar'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-pm-black">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-24 pb-32 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(201,168,76,0.08),transparent)]" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 badge-gold mb-6 px-4 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-pm-gold animate-pulse" />
            The independent artist platform
          </div>
          <h1 className="font-display font-bold text-5xl md:text-7xl leading-tight mb-6">
            Your music.<br />
            <span className="text-pm-gold">Your revenue.</span>
          </h1>
          <p className="text-pm-light text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Musica Republica lets independent artists sell their tracks directly to fans — no label, no middleman, no bullshit. Keep 90% of every sale.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup/artist" className="btn-primary w-auto px-8 py-4 text-base">
              Start Selling Free
            </Link>
            <Link href="/browse" className="btn-secondary w-auto px-8 py-4 text-base">
              Browse Music
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-pm-border">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-3 gap-8 text-center">
          {[
            { value: '90%', label: 'Revenue to artists' },
            { value: 'Free', label: 'To join and upload' },
            { value: '$0', label: 'Monthly fees' },
          ].map(stat => (
            <div key={stat.label}>
              <div className="font-display font-bold text-3xl md:text-4xl text-pm-gold mb-2">{stat.value}</div>
              <div className="text-sm text-pm-muted">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">How it works</h2>
            <p className="text-pm-muted text-base max-w-lg mx-auto">Three steps to start earning from your music today.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create your artist page', desc: 'Sign up free in under 2 minutes. Customize your profile and set your genre.' },
              { step: '02', title: 'Upload your tracks', desc: 'Upload any audio format. Set your own price — from $0.50 to whatever you want.' },
              { step: '03', title: 'Get paid', desc: 'Fans buy directly. You keep 90% of every sale. Withdraw anytime via Stripe.' },
            ].map(item => (
              <div key={item.step} className="card p-6">
                <div className="font-display font-bold text-5xl text-pm-gold/20 mb-4">{item.step}</div>
                <h3 className="font-semibold text-base mb-2">{item.title}</h3>
                <p className="text-sm text-pm-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Referral section */}
      <section className="py-24 px-4 bg-pm-dark border-y border-pm-border">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 badge-gold mb-6 px-4 py-1.5">
            Referral Program
          </div>
          <h2 className="section-title mb-4">Grow your network, grow your income</h2>
          <p className="text-pm-muted text-base mb-8 leading-relaxed">
            Every artist gets a personal referral link. When another artist joins through your link, you both get credit. Build a community and earn bonuses as your network grows.
          </p>
          <Link href="/signup/artist" className="btn-primary w-auto px-8 py-4 text-base inline-block">
            Get your referral link
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="section-title mb-4">Ready to start?</h2>
          <p className="text-pm-muted mb-8">Join artists already selling on Musica Republica.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup/artist" className="btn-primary w-auto px-8">Start as an artist</Link>
            <Link href="/signup/fan" className="btn-secondary w-auto px-8">Join as a fan</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-pm-border py-10 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-display font-bold text-sm">
            <span className="w-2 h-2 rounded-full bg-pm-gold" />
            Musica Republica
          </div>
          <div className="flex gap-6 text-sm text-pm-muted">
            <Link href="/browse" className="hover:text-white transition-colors">Browse</Link>
            <Link href="/signup/artist" className="hover:text-white transition-colors">Sell Music</Link>
            <Link href="/login" className="hover:text-white transition-colors">Log in</Link>
          </div>
          <p className="text-xs text-pm-muted">© {new Date().getFullYear()} Musica Republica</p>
        </div>
      </footer>
    </div>
  )
}
