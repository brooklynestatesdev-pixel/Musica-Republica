import { redirect } from 'next/navigation'
import Link from 'next/link'
import NotificationBell from '@/components/NotificationBell'
import { getArtistAccess } from '@/lib/artist-access'
import EmailVerificationNotice from '@/components/EmailVerificationNotice'
import MembershipSummary from '@/components/MembershipSummary'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, artist } = await getArtistAccess()
  if (!user) redirect('/login?callbackUrl=/artist/dashboard')
  if (user.role !== 'artist') redirect('/')
  if (!artist) redirect('/auth/complete-profile')

  return (
    <div data-artist-dashboard className="min-h-screen bg-mr-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex gap-8">
        {/* Sidebar */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <nav className="flex flex-col gap-1 sticky top-24">
            <NotificationBell />
            {!artist.verifiedFoundingNumber && <DashNav href="/artist/payment" label="Become a Founding Artist" icon={<StarIcon />} highlight />}
            <DashNav href="/artist/dashboard/membership" label="Manage Subscription" icon={<EarningsIcon />} />
            <DashNav href="/artist/dashboard" label="Overview" icon={<GridIcon />} />
            <DashNav href="/artist/dashboard/upload" label="Upload Track" icon={<UploadIcon />} />
            <DashNav href="/artist/dashboard/studio" label="Music Video Studio" icon={<GridIcon />} />
            <DashNav href="/artist/dashboard/earnings" label="Earnings" icon={<EarningsIcon />} />
            <DashNav href="/artist/dashboard/followers" label="Followers" icon={<FollowersIcon />} />
            <DashNav href="/artist/dashboard/announcements" label="Announcements" icon={<AnnouncementIcon />} />
            <DashNav href="/artist/dashboard/referrals" label="Referrals" icon={<ReferralIcon />} />
            <DashNav href="/artist/dashboard/profile" label="Edit Profile" icon={<ProfileIcon />} />
            {artist?.verifiedFoundingNumber && (
              <DashNav
                href="/artist/dashboard/founding"
                label="Founding Artist"
                icon={<StarIcon />}
                highlight
              />
            )}
          </nav>
        </aside>

        {/* Mobile tab bar */}
        <nav aria-label="Mobile artist dashboard" className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex" style={{ background: 'rgba(14,18,41,0.97)', borderTop: '1px solid #1e2445', backdropFilter: 'blur(12px)' }}>
          <MobileNav href="/artist/dashboard" label="Overview" icon={<GridIcon />} />
          <MobileNav href="/artist/dashboard/upload" label="Upload" icon={<UploadIcon />} />
          <MobileNav href="/artist/dashboard/studio" label="Studio" icon={<GridIcon />} />
          <MobileNav href="/artist/dashboard/followers" label="Followers" icon={<FollowersIcon />} />
          <MobileNav href="/artist/dashboard/announcements" label="Announce" icon={<AnnouncementIcon />} />
          <MobileNav href="/artist/dashboard/referrals" label="Referrals" icon={<ReferralIcon />} />
        </nav>

        <main className="flex-1 min-w-0 pb-20 md:pb-0">
          {artist.foundingArtist && !artist.verifiedFoundingNumber && <section className="card p-4 mb-5 text-sm">
            Your historical Founding Artist registration {artist.foundingArtistNumber ? `#${artist.foundingArtistNumber}` : ''} is preserved. It is separate from verified payment membership. If you already paid, contact support to reconcile your evidence before paying again. Existing access is preserved pending approved migration terms.
          </section>}
          <EmailVerificationNotice /><MembershipSummary />{children}
        </main>
      </div>
    </div>
  )
}

function DashNav({ href, label, icon, highlight }: { href: string; label: string; icon: React.ReactNode; highlight?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[0.9375rem] transition-colors"
      style={highlight ? { color: '#f59e0b', background: 'rgba(245,158,11,0.07)' } : { color: '#7e8fad' }}
    >
      <span className="w-4 h-4 flex-shrink-0">{icon}</span>
      {label}
    </Link>
  )
}

function MobileNav({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link href={href} className="flex-1 flex flex-col items-center gap-1 py-3 text-pm-muted hover:text-white transition-colors">
      <span className="w-5 h-5">{icon}</span>
      <span className="text-xs font-medium">{label}</span>
    </Link>
  )
}

function GridIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
}
function UploadIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
}
function EarningsIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
}
function ReferralIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
}
function ProfileIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
}
function StarIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
}
function FollowersIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
}
function AnnouncementIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><path d="M22 2L11 13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
}
