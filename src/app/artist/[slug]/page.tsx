'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import TrackCard from '@/components/TrackCard'
import AvatarImage from '@/components/AvatarImage'
import FollowButton from '@/components/FollowButton'
import ShareButtons from '@/components/ShareButtons'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import Footer from '@/components/Footer'
import { PLATFORM_MESSAGES } from '@/lib/platformMessages'

function SocialLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  if (!/^https?:\/\//i.test(href)) return null
  if (!href) return null
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" title={label}
      className="flex items-center justify-center w-9 h-9 rounded-xl transition-all hover:scale-110"
      style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)' }}>
      {icon}
    </a>
  )
}

export default function ArtistProfilePage() {
  const { slug } = useParams() as { slug: string }
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  useEffect(() => {
    fetch(`/api/artist/${slug}`)
      .then(r => { if (!r.ok) { setNotFound(true); setLoading(false); return null } return r.json() })
      .then(d => { if (d) { setData(d); setLoading(false) } })
      .catch(() => setLoading(false))
  }, [slug])

  if (loading) return (
    <div className="min-h-screen bg-mr-bg">
      <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse space-y-4">
        <div className="h-48 bg-mr-surface rounded-2xl border border-mr-border" />
        <div className="h-64 bg-mr-surface rounded-2xl border border-mr-border" />
      </div>
    </div>
  )

  if (notFound || !data) return (
    <div className="min-h-screen bg-mr-bg">
      <div className="max-w-5xl mx-auto px-4 py-24 text-center">
        <p className="text-mr-muted text-lg">Artist not found.</p>
        <Link href="/browse" className="text-mr-purple-lt hover:underline text-sm mt-2 inline-block">Browse artists</Link>
      </div>
    </div>
  )

  const { artist, tracks } = data
  const profileUrl = typeof window !== 'undefined' ? window.location.href : `https://musicarepublica.com/artist/${slug}`

  const hasSocials = artist.socialInstagram || artist.socialFacebook || artist.socialTwitter || artist.socialTiktok
  const hasPlatforms = artist.youtubeUrl || artist.spotifyUrl || artist.appleMusicUrl || artist.websiteUrl ||
    artist.soundcloudUrl || artist.bandcampUrl || artist.patreonUrl || artist.discordUrl ||
    artist.twitchUrl || artist.mixcloudUrl || artist.beatportUrl || artist.reverbnationUrl

  return (
    <div className="min-h-screen bg-mr-bg pb-24">
      {/* Artist header */}
      <section className="relative overflow-hidden pt-14 pb-12 px-4">
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden>
          <img src="/cinematic/guitarist-mic.jpg" alt="" aria-hidden
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.10, objectPosition: 'center 20%' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(7,9,26,0.65) 0%, rgba(7,9,26,0.28) 40%, rgba(7,9,26,0.92) 100%)' }} />
        </div>

        <div className="max-w-5xl mx-auto relative z-10">
          <div className="flex items-start gap-6 flex-wrap">
            {/* Avatar */}
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden flex-shrink-0 relative"
              style={{ background: 'linear-gradient(135deg,rgba(26,42,108,0.6),rgba(124,58,237,0.5))', border: '2px solid rgba(124,58,237,0.25)' }}>
              <AvatarImage src={artist.avatarUrl} alt={artist.artistName} initials={artist.artistName} className="text-4xl font-bold" />
              {artist.foundingArtist && (
                <div className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg,#92400e,#d97706)', border: '2px solid #07091a' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#fef3c7">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h1 className="font-display font-bold text-3xl md:text-4xl text-mr-white">{artist.artistName}</h1>
                {(artist.country || artist.location) && <p className="text-sm text-mr-muted mt-2">{[artist.location, artist.country].filter(Boolean).join(', ')} · {artist.artistType === 'ai-assisted' ? 'AI-assisted artist' : 'Independent artist'}</p>}
                {artist.bannerUrl && /^(https?:\/\/|\/api\/files\/)/i.test(artist.bannerUrl) && <img src={artist.bannerUrl} alt={`${artist.artistName} banner`} className="w-full max-h-48 object-cover rounded-xl mt-4" />}
                {artist.foundingArtist && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                    style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    Verified Founding Artist #{String(artist.foundingArtistNumber).padStart(3, '0')}
                  </span>
                )}
                {!artist.foundingArtist && artist.historicalFoundingNumber && <span className="text-xs text-mr-muted">Historical founding registration #{artist.historicalFoundingNumber}</span>}
              </div>

              <div className="flex flex-wrap gap-2 items-center mb-3">
                {artist.genre && (
                  <span className="px-3 py-1 rounded-full text-sm font-medium" style={{ background: 'rgba(124,58,237,0.15)', color: '#9d5cf7', border: '1px solid rgba(124,58,237,0.2)' }}>
                    {artist.genre}
                  </span>
                )}
                <span className="text-sm text-mr-muted">Joined {formatDate(artist.createdAt)}</span>
                <span className="text-sm text-mr-muted">·</span>
                <span className="text-sm text-mr-muted">{tracks.length} track{tracks.length !== 1 ? 's' : ''}</span>
                {artist.followerCount > 0 && (
                  <>
                    <span className="text-sm text-mr-muted">·</span>
                    <span className="text-sm text-mr-muted">{artist.followerCount.toLocaleString()} follower{artist.followerCount !== 1 ? 's' : ''}</span>
                  </>
                )}
              </div>

              {artist.bio && <p className="text-[0.9375rem] text-mr-muted leading-relaxed max-w-xl mb-4">{artist.bio}</p>}

              {/* Social + platform links */}
              {(hasSocials || hasPlatforms) && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {artist.socialInstagram && <SocialLink href={artist.socialInstagram} label="Instagram" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>} />}
                  {artist.socialFacebook && <SocialLink href={artist.socialFacebook} label="Facebook" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>} />}
                  {artist.socialTwitter && <SocialLink href={artist.socialTwitter} label="X / Twitter" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>} />}
                  {artist.socialTiktok && <SocialLink href={artist.socialTiktok} label="TikTok" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V9.13a8.16 8.16 0 0 0 4.77 1.52V7.2a4.85 4.85 0 0 1-1-.51z"/></svg>} />}
                  {artist.youtubeUrl && <SocialLink href={artist.youtubeUrl} label="YouTube" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>} />}
                  {artist.spotifyUrl && <SocialLink href={artist.spotifyUrl} label="Spotify" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>} />}
                  {artist.appleMusicUrl && <SocialLink href={artist.appleMusicUrl} label="Apple Music" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M23.994 6.124a9.23 9.23 0 0 0-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 0 0-1.877-.726 10.496 10.496 0 0 0-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026C4.786.07 4.043.15 3.34.428 2.004.958 1.04 1.88.475 3.208a7.044 7.044 0 0 0-.39 1.818c-.02.15-.032.303-.041.455C.01 5.749 0 6.02 0 6.31V17.67c.01.15.02.3.03.45.03.5.099 1 .273 1.48.42 1.15 1.15 2.03 2.23 2.64.49.27 1.02.43 1.57.52.41.07.83.1 1.25.1.15.01.3.01.45.01h11.25c.45 0 .9-.03 1.35-.09.48-.07.95-.19 1.4-.4 1.12-.54 1.9-1.38 2.35-2.56.19-.5.3-1.01.34-1.54.02-.25.03-.5.03-.75V6.31c0-.062 0-.124-.002-.186zM12 18.274c-3.46 0-6.272-2.811-6.272-6.274C5.728 8.537 8.54 5.726 12 5.726c3.46 0 6.272 2.811 6.272 6.274 0 3.463-2.812 6.274-6.272 6.274zm0-10.647c-2.41 0-4.373 1.963-4.373 4.373S9.59 16.373 12 16.373s4.373-1.963 4.373-4.373S14.41 7.627 12 7.627zM18.34 5.5a1.37 1.37 0 1 1 0-2.74 1.37 1.37 0 0 1 0 2.74z"/></svg>} />}
                  {artist.soundcloudUrl && <SocialLink href={artist.soundcloudUrl} label="SoundCloud" icon={<svg width="16" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M1.175 12.225c-.015-.067-.028-.134-.028-.202 0-.068.013-.135.028-.202l.013-.067c.012-.048.025-.096.04-.143.09-.303.25-.575.463-.79a1.99 1.99 0 0 1 1.4-.585c.252 0 .494.048.722.135l.166.065.064-.168a4.048 4.048 0 0 1 3.795-2.694c1.103 0 2.094.445 2.82 1.16.726.715 1.175 1.707 1.175 2.81v.004a3.63 3.63 0 0 1 3.623 3.626 3.63 3.63 0 0 1-3.623 3.626H1.8a1.8 1.8 0 0 1-1.8-1.8c0-.51.216-.974.562-1.308.346-.334.82-.54 1.343-.54h.085l-.015-.073z"/></svg>} />}
                  {artist.bandcampUrl && <SocialLink href={artist.bandcampUrl} label="Bandcamp" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M0 18.75l7.437-13.5H24l-7.438 13.5z"/></svg>} />}
                  {artist.patreonUrl && <SocialLink href={artist.patreonUrl} label="Patreon" icon={<svg width="14" height="15" viewBox="0 0 24 24" fill="currentColor"><circle cx="14.5" cy="9" r="7"/><rect x="0" y="1" width="4" height="22"/></svg>} />}
                  {artist.discordUrl && <SocialLink href={artist.discordUrl} label="Discord" icon={<svg width="16" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.1 18.079.111 18.1.13 18.114a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>} />}
                  {artist.twitchUrl && <SocialLink href={artist.twitchUrl} label="Twitch" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z"/></svg>} />}
                  {artist.mixcloudUrl && <SocialLink href={artist.mixcloudUrl} label="Mixcloud" icon={<svg width="17" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M15.925 0c-1.33 0-2.532.611-3.347 1.57-.815-.959-2.017-1.57-3.347-1.57C6.846 0 4.97 1.795 4.81 4.076c-2.737.41-4.81 2.76-4.81 5.596C0 12.647 2.353 15 5.33 15h13.34C21.646 15 24 12.647 24 9.672c0-2.836-2.073-5.186-4.81-5.596C19.03 1.795 17.154 0 15.925 0z"/></svg>} />}
                  {artist.beatportUrl && <SocialLink href={artist.beatportUrl} label="Beatport" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm.75 17.25h-1.5v-6.75H9.75V9h1.5V7.5h1.5V9h1.5v1.5h-1.5v6.75z"/></svg>} />}
                  {artist.reverbnationUrl && <SocialLink href={artist.reverbnationUrl} label="ReverbNation" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L9.17 9.17 0 12l9.17 2.83L12 24l2.83-9.17L24 12l-9.17-2.83z"/></svg>} />}
                  {artist.websiteUrl && <SocialLink href={artist.websiteUrl} label="Website" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>} />}
                </div>
              )}

              {/* Follow + Share row */}
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <FollowButton artistId={artist.id} artistSlug={artist.slug} />
                <button
                  onClick={() => setShareOpen(v => !v)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
                  style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                  </svg>
                  Share
                </button>
              </div>
            </div>
          </div>

          {/* Inline share panel */}
          {shareOpen && (
            <div className="mt-5 max-w-lg">
              <ShareButtons url={profileUrl} artistName={artist.artistName} />
            </div>
          )}
        </div>
      </section>

      {/* P20 — Platform attribution strip */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center gap-2.5 py-2.5 px-4 rounded-xl" style={{ background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.14)' }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(157,92,247,0.7)" strokeWidth="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
          <span className="text-xs font-semibold" style={{ color: 'rgba(157,92,247,0.8)' }}>
            {PLATFORM_MESSAGES.attributionStrip}
          </span>
          <span className="text-xs text-mr-muted hidden sm:inline">·</span>
          <span className="text-xs text-mr-muted hidden sm:inline">{PLATFORM_MESSAGES.primary}</span>
        </div>
      </div>

      {/* Tracks */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6">
        {tracks.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-mr-muted">No tracks published yet.</p>
          </div>
        ) : (
          <>
            <h2 className="font-display font-semibold text-lg mb-5 text-mr-white">
              Tracks <span className="text-mr-muted font-normal text-sm ml-1">({tracks.length})</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {tracks.map((track: any) => (
                <TrackCard key={track.id} track={{ ...track, artist }} />
              ))}
            </div>
          </>
        )}

        {/* Share section below tracks */}
        <div className="mt-10 mb-4">
          <div className="card p-5 mb-6" style={{ background: 'rgba(124,58,237,0.04)', borderColor: 'rgba(124,58,237,0.2)' }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#9d5cf7' }}>{PLATFORM_MESSAGES.tagline2}</p>
            <p className="text-sm text-mr-muted">{PLATFORM_MESSAGES.primary}</p>
          </div>
          <h3 className="font-display font-semibold text-base mb-3 text-mr-white">Share {artist.artistName}&apos;s profile</h3>
          <ShareButtons url={profileUrl} artistName={artist.artistName} compact />
        </div>
      </main>
      <Footer />
    </div>
  )
}
