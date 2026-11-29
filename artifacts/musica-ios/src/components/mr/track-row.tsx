import { Link } from 'wouter';
import { Art } from './kit';
import { PlayButton, usePlayer } from './player';

export type Track = {
  id: string; title: string; genre?: string | null; coverUrl?: string | null; playCount?: number; isDemo?: boolean; isPublished?: boolean;
  artist?: { id: string; artistName: string; slug: string; avatarUrl?: string | null; location?: string | null; country?: string | null };
};

export function TrackRow({ t, artistName }: { t: Track; artistName?: string }) {
  const { current, playing } = usePlayer();
  const name = t.artist?.artistName ?? artistName ?? '';
  const live = current?.id === t.id && playing;
  return (
    <li className="flex items-center gap-3 py-2" data-testid={`row-track-${t.id}`}>
      <Link href={`/track/${t.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl">
        <Art src={t.coverUrl || t.artist?.avatarUrl} name={t.title} className="h-14 w-14" />
        <div className="min-w-0">
          <p className="flex items-center gap-2 truncate font-semibold">
            {live && <span className="eq" aria-hidden><span /><span /><span /></span>}
            <span className="truncate">{t.title}</span>
          </p>
          <p className="truncate text-sm text-muted-foreground">
            {[name, t.genre].filter(Boolean).join(' · ')}{t.isDemo ? ' · demo' : ''}
          </p>
        </div>
      </Link>
      <PlayButton track={{ id: t.id, title: t.title, coverUrl: t.coverUrl, artistName: name }} />
    </li>
  );
}
