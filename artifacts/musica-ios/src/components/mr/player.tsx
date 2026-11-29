import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pause, Play, X, Loader2 } from 'lucide-react';
import { playProtected } from '@/lib/native';
import { Art, errMsg } from './kit';

export type PlayableTrack = { id: string; title: string; coverUrl?: string | null; artistName?: string };
type Ctx = { current: PlayableTrack | null; playing: boolean; loading: boolean; toggle: (t: PlayableTrack) => void };
const PlayerContext = createContext<Ctx | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const [current, setCurrent] = useState<PlayableTrack | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const a = new Audio();
    audio.current = a;
    const onPlay = () => setPlaying(true), onPause = () => setPlaying(false);
    const onTime = () => setProgress(a.duration ? a.currentTime / a.duration : 0);
    a.addEventListener('play', onPlay); a.addEventListener('pause', onPause); a.addEventListener('ended', onPause); a.addEventListener('timeupdate', onTime);
    a.addEventListener('error', () => { setPlaying(false); setError('This recording could not be played.'); });
    return () => { a.pause(); if (urlRef.current) URL.revokeObjectURL(urlRef.current); };
  }, []);

  const toggle = async (t: PlayableTrack) => {
    const a = audio.current; if (!a) return;
    if (current?.id === t.id && urlRef.current) { if (a.paused) a.play().catch(() => {}); else a.pause(); return; }
    a.pause(); setCurrent(t); setError(null); setLoading(true); setProgress(0);
    try {
      const url = await playProtected(t.id);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = url; a.src = url; await a.play();
    } catch (e) { setError(errMsg(e)); }
    finally { setLoading(false); }
  };

  const close = () => { audio.current?.pause(); if (urlRef.current) URL.revokeObjectURL(urlRef.current); urlRef.current = null; setCurrent(null); setError(null); };

  return (
    <PlayerContext.Provider value={{ current, playing, loading, toggle }}>
      {children}
      {current && (
        <div className="fixed inset-x-0 z-40 px-safe md:left-60" style={{ bottom: 'calc(4.25rem + var(--sab))' }} data-testid="mini-player">
          <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-border bg-[#0e1229]/95 shadow-xl backdrop-blur">
            <div className="flex items-center gap-3 p-2 pr-1">
              <Art src={current.coverUrl} name={current.title} className="h-11 w-11" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{current.title}</p>
                <p className="truncate text-xs text-muted-foreground" aria-live="polite">{error ?? (current.artistName ? `${current.artistName} · preview` : 'Preview')}</p>
              </div>
              <button className="tap flex items-center justify-center rounded-full" aria-label={playing ? 'Pause' : 'Play'} onClick={() => toggle(current)} data-testid="button-player-toggle">
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <button className="tap flex items-center justify-center rounded-full text-muted-foreground" aria-label="Close player" onClick={close} data-testid="button-player-close"><X className="h-5 w-5" /></button>
            </div>
            <div className="h-0.5 bg-border"><div className="h-full origin-left bg-[#fb923c]" style={{ transform: `scaleX(${progress})` }} /></div>
          </div>
        </div>
      )}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const c = useContext(PlayerContext);
  if (!c) throw new Error('PlayerProvider missing');
  return c;
}

export function PlayButton({ track, size = 'md' }: { track: PlayableTrack; size?: 'md' | 'lg' }) {
  const { current, playing, loading, toggle } = usePlayer();
  const active = current?.id === track.id;
  const dim = size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';
  return (
    <button onClick={() => toggle(track)} aria-label={active && playing ? `Pause ${track.title}` : `Play preview of ${track.title}`}
      className={`${dim} flex shrink-0 items-center justify-center rounded-full bg-primary text-white transition-transform active:scale-95`} data-testid={`button-play-${track.id}`}>
      {active && loading ? <Loader2 className="h-5 w-5 animate-spin" /> : active && playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
    </button>
  );
}
