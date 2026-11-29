import { createContext, useContext, useCallback, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { currentUser, signIn as nativeSignIn, signOut as nativeSignOut } from '@/lib/native';

export type SessionUser = { id: string; name: string; email: string; role: string; artistId?: string | null; artistSlug?: string | null };

type Ctx = {
  user: SessionUser | null; loading: boolean; error: unknown;
  busy: boolean; authError: string | null;
  signIn: () => Promise<void>; signOut: () => Promise<void>; refresh: () => void;
};
const SessionContext = createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const q = useQuery({ queryKey: ['session'], queryFn: () => currentUser(), staleTime: 60_000, retry: 1 });

  const reset = useCallback(async () => {
    qc.removeQueries({ queryKey: ['me'] });
    await qc.invalidateQueries({ queryKey: ['session'] });
  }, [qc]);

  const signIn = useCallback(async () => {
    setBusy(true); setAuthError(null);
    try { await nativeSignIn(); await reset(); }
    catch (e) { setAuthError(e instanceof Error ? e.message : 'Sign-in did not complete.'); }
    finally { setBusy(false); }
  }, [reset]);

  const signOut = useCallback(async () => {
    setBusy(true); setAuthError(null);
    try { await nativeSignOut(); } catch (e) { setAuthError(e instanceof Error ? e.message : 'Sign-out failed.'); }
    finally { await reset(); setBusy(false); }
  }, [reset]);

  return (
    <SessionContext.Provider value={{ user: (q.data as SessionUser | null) ?? null, loading: q.isLoading, error: q.error, busy, authError, signIn, signOut, refresh: () => q.refetch() }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const c = useContext(SessionContext);
  if (!c) throw new Error('SessionProvider missing');
  return c;
}
