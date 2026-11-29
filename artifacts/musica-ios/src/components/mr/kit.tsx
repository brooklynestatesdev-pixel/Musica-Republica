import { type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, WifiOff, Lock } from 'lucide-react';
import { asset } from '@/lib/native';
import { cn } from '@/lib/utils';

export const brand = (p: string) => `${import.meta.env.BASE_URL}${p}`;

export function btn(kind: 'primary' | 'ghost' | 'danger' | 'accent' = 'primary') {
  return cn(
    'tap inline-flex items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-transform active:scale-[.97] disabled:opacity-50 disabled:pointer-events-none',
    kind === 'primary' && 'bg-primary text-primary-foreground',
    kind === 'accent' && 'gradient-brand text-white',
    kind === 'ghost' && 'border border-border bg-card/60 text-foreground',
    kind === 'danger' && 'border border-destructive/60 text-[#fb7185]',
  );
}

export function errMsg(e: unknown) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 'You appear to be offline. Reconnect and try again.';
  if (e instanceof Error) return e.message || 'Something went wrong.';
  return 'Something went wrong.';
}

export function pence(minor: number | null | undefined, currency = 'GBP') {
  const v = Number(minor || 0) / 100;
  try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(v); } catch { return `${v.toFixed(2)} ${currency}`; }
}

export function dateStr(d?: string | null) {
  if (!d) return '';
  const x = new Date(d);
  return isNaN(x.getTime()) ? '' : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function Art({ src, name, className, round }: { src?: string | null; name: string; className?: string; round?: boolean }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const cls = cn('shrink-0 overflow-hidden bg-secondary', round ? 'rounded-full' : 'rounded-xl', className);
  if (src) return <img src={asset(src)} alt="" loading="lazy" className={cn(cls, 'object-cover')} />;
  return <div aria-hidden className={cn(cls, 'gradient-brand flex items-center justify-center font-display font-bold text-white/90')}>{initials || 'MR'}</div>;
}

export function Skel({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-muted', className)} />;
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3"><Skel className="h-14 w-14" /><div className="flex-1 space-y-2"><Skel className="h-4 w-2/3" /><Skel className="h-3 w-1/3" /></div></div>
      ))}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  return (
    <div role="alert" className="mr-surface flex flex-col items-center gap-3 p-6 text-center" data-testid="state-error">
      {offline ? <WifiOff className="h-6 w-6 text-[#fb923c]" /> : <AlertTriangle className="h-6 w-6 text-[#fb7185]" />}
      <p className="text-sm text-muted-foreground">{errMsg(error)}</p>
      {onRetry && <button className={btn('ghost')} onClick={onRetry} data-testid="button-retry"><RefreshCw className="h-4 w-4" />Try again</button>}
    </div>
  );
}

export function Empty({ title, children, icon }: { title: string; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="mr-surface flex flex-col items-center gap-2 px-6 py-10 text-center" data-testid="state-empty">
      {icon}
      <h3 className="text-base font-bold">{title}</h3>
      {children && <div className="text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

export function Notice({ title, children, tone = 'info' }: { title: string; children: ReactNode; tone?: 'info' | 'blocker' }) {
  return (
    <div className={cn('rounded-xl border p-4 text-sm', tone === 'blocker' ? 'border-[#ea580c]/50 bg-[#ea580c]/10' : 'border-border bg-card/70')}>
      <p className="mb-1 flex items-center gap-2 font-semibold">{tone === 'blocker' && <Lock className="h-4 w-4 text-[#fb923c]" />}{title}</p>
      <div className="text-muted-foreground">{children}</div>
    </div>
  );
}

export function PageHead({ title, kicker, right }: { title: string; kicker?: string; right?: ReactNode }) {
  return (
    <header className="mb-5 flex items-end justify-between gap-3 rise">
      <div>
        {kicker && <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#fb923c]">{kicker}</p>}
        <h1 className="text-[1.9rem] font-extrabold leading-tight">{title}</h1>
      </div>
      {right}
    </header>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="mr-surface p-3">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="font-display text-xl font-bold">{value}</p>
    </div>
  );
}
