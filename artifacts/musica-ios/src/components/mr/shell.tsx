import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { Compass, Library, LayoutDashboard, MessageCircle, UserRound, Settings, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { brand } from './kit';

const tabs = [
  { href: '/', label: 'Discover', icon: Compass, match: (p: string) => p === '/' || p.startsWith('/artist') || p.startsWith('/track') },
  { href: '/library', label: 'Library', icon: Library, match: (p: string) => p.startsWith('/library') },
  { href: '/studio', label: 'Studio', icon: LayoutDashboard, match: (p: string) => p.startsWith('/studio') },
  { href: '/assistant', label: 'Ask', icon: MessageCircle, match: (p: string) => p.startsWith('/assistant') },
  { href: '/account', label: 'Account', icon: UserRound, match: (p: string) => p.startsWith('/account') || p.startsWith('/settings') },
];

function useOnline() {
  const [on, setOn] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const u = () => setOn(true), d = () => setOn(false);
    window.addEventListener('online', u); window.addEventListener('offline', d);
    return () => { window.removeEventListener('online', u); window.removeEventListener('offline', d); };
  }, []);
  return on;
}

export function Shell({ children }: { children: ReactNode }) {
  const [path] = useLocation();
  const online = useOnline();
  useEffect(() => { window.scrollTo(0, 0); }, [path]);

  return (
    <div className="min-h-[100dvh]">
      {/* Desktop preview rail */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-border bg-[#0e1229]/80 p-5 md:flex">
        <Link href="/" className="mb-8 flex items-center gap-2" data-testid="link-home-desktop">
          <img src={brand('logo.png')} alt="Musica Republica" className="h-10 w-auto" />
        </Link>
        <nav className="space-y-1" aria-label="Primary">
          {[...tabs, { href: '/settings', label: 'Settings', icon: Settings, match: (p: string) => p.startsWith('/settings') }].map(t => (
            <Link key={t.href} href={t.href} className={cn('tap flex items-center gap-3 rounded-xl px-3 text-sm font-medium', t.match(path) ? 'bg-primary/20 text-white' : 'text-muted-foreground hover:text-white')} data-testid={`link-nav-desktop-${t.label.toLowerCase()}`}>
              <t.icon className="h-5 w-5" />{t.label}
            </Link>
          ))}
        </nav>
        <p className="mt-auto text-xs text-muted-foreground">Independent artists. Real recordings.</p>
      </aside>

      <header className="pt-safe sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur md:hidden">
        <div className="px-safe flex h-12 items-center justify-between">
          <Link href="/" className="flex items-center" data-testid="link-home"><img src={brand('logo.png')} alt="Musica Republica" className="h-8 w-auto" /></Link>
          <Link href="/settings" aria-label="Settings" className="tap flex items-center justify-center text-muted-foreground" data-testid="link-settings"><Settings className="h-5 w-5" /></Link>
        </div>
      </header>

      {!online && (
        <div role="status" className="sticky top-0 z-30 flex items-center justify-center gap-2 bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white md:ml-60" data-testid="status-offline">
          <WifiOff className="h-4 w-4" />Offline. Showing what was already loaded.
        </div>
      )}

      <main className="px-safe mx-auto max-w-2xl pb-44 pt-5 md:ml-60 md:max-w-3xl md:px-10 lg:mx-auto lg:pl-72">{children}</main>

      <nav aria-label="Primary" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-[#07091a]/95 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-2xl px-1">
          {tabs.map(t => {
            const on = t.match(path);
            return (
              <Link key={t.href} href={t.href} aria-current={on ? 'page' : undefined} className={cn('flex h-[4.25rem] flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium', on ? 'text-white' : 'text-muted-foreground')} data-testid={`link-tab-${t.label.toLowerCase()}`}>
                <t.icon className={cn('h-6 w-6', on && 'text-[#9d5cf7]')} />{t.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
