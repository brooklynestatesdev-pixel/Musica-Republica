import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'artist') redirect('/login?callbackUrl=/artist/dashboard')

  return (
    <div className="min-h-screen bg-mr-bg">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex gap-8">
        {/* Sidebar */}
        <aside className="hidden md:block w-52 flex-shrink-0">
          <nav className="flex flex-col gap-1 sticky top-24">
            <DashNav href="/artist/dashboard" label="Overview" icon={<GridIcon />} />
            <DashNav href="/artist/dashboard/upload" label="Upload Track" icon={<UploadIcon />} />
            <DashNav href="/artist/dashboard/earnings" label="Earnings" icon={<EarningsIcon />} />
            <DashNav href="/artist/dashboard/referrals" label="Referrals" icon={<ReferralIcon />} />
          </nav>
        </aside>

        {/* Mobile tab bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex" style={{ background: 'rgba(14,18,41,0.97)', borderTop: '1px solid #1e2445', backdropFilter: 'blur(12px)' }}>
          <MobileNav href="/artist/dashboard" label="Overview" icon={<GridIcon />} />
          <MobileNav href="/artist/dashboard/upload" label="Upload" icon={<UploadIcon />} />
          <MobileNav href="/artist/dashboard/earnings" label="Earnings" icon={<EarningsIcon />} />
          <MobileNav href="/artist/dashboard/referrals" label="Referrals" icon={<ReferralIcon />} />
        </div>

        <main className="flex-1 min-w-0 pb-20 md:pb-0">{children}</main>
      </div>
    </div>
  )
}

function DashNav({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-pm-muted hover:text-white hover:bg-white/5 transition-colors">
      <span className="w-4 h-4 flex-shrink-0">{icon}</span>
      {label}
    </Link>
  )
}

function MobileNav({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link href={href} className="flex-1 flex flex-col items-center gap-1 py-3 text-pm-muted hover:text-white transition-colors">
      <span className="w-5 h-5">{icon}</span>
      <span className="text-[10px]">{label}</span>
    </Link>
  )
}

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16">
      <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  )
}
function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  )
}
function EarningsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16">
      <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  )
}
function ReferralIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}
