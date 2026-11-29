'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'

const GENRES = ['Pop','Rock','Hip Hop','R&B','Electronic','Dance','Jazz','Classical','Country','Folk','Reggae','Metal','Punk','Indie','Alternative','Soul','Funk','Blues','Latin','Afrobeats','Amapiano','Gospel','Lo-Fi','Ambient','Experimental','AI Generated','Other']

export default function EditProfilePage() {
  const [artist, setArtist] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    artistName: '', location: '', country: '', artistType: 'independent', bannerUrl: '',
    bio: '', genre: '', avatarUrl: '',
    socialInstagram: '', socialFacebook: '', socialTwitter: '', socialTiktok: '',
    youtubeUrl: '', spotifyUrl: '', appleMusicUrl: '', websiteUrl: '',
    soundcloudUrl: '', bandcampUrl: '', patreonUrl: '', discordUrl: '',
    twitchUrl: '', mixcloudUrl: '', beatportUrl: '', reverbnationUrl: '',
  })

  useEffect(() => {
    fetch('/api/artist/me')
      .then(r => r.json())
      .then(d => {
        setArtist(d.artist)
        setForm({
          artistName: d.artist.artistName || '', location: d.artist.location || '', country: d.artist.country || '',
          artistType: d.artist.artistType || 'independent', bannerUrl: d.artist.bannerUrl || '',
          bio: d.artist.bio || '',
          genre: d.artist.genre || '',
          avatarUrl: d.artist.avatarUrl || '',
          socialInstagram: d.artist.socialInstagram || '',
          socialFacebook: d.artist.socialFacebook || '',
          socialTwitter: d.artist.socialTwitter || '',
          socialTiktok: d.artist.socialTiktok || '',
          youtubeUrl: d.artist.youtubeUrl || '',
          spotifyUrl: d.artist.spotifyUrl || '',
          appleMusicUrl: d.artist.appleMusicUrl || '',
          websiteUrl: d.artist.websiteUrl || '',
          soundcloudUrl: d.artist.soundcloudUrl || '',
          bandcampUrl: d.artist.bandcampUrl || '',
          patreonUrl: d.artist.patreonUrl || '',
          discordUrl: d.artist.discordUrl || '',
          twitchUrl: d.artist.twitchUrl || '',
          mixcloudUrl: d.artist.mixcloudUrl || '',
          beatportUrl: d.artist.beatportUrl || '',
          reverbnationUrl: d.artist.reverbnationUrl || '',
        })
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  function update(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function save() {
    setSaving(true); setError(''); setSaved(false)
    try {
      const res = await fetch('/api/artist/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) { const d = await res.json(); setError(d.error || 'Save failed'); return }
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch { setError('Save failed') }
    finally { setSaving(false) }
  }

  // Profile completeness
  const checks = [
    { label: 'Artist name', done: !!artist?.artistName },
    { label: 'Bio (20+ chars)', done: !!form.bio && form.bio.length > 20 },
    { label: 'Genre', done: !!form.genre },
    { label: 'Profile photo URL', done: !!form.avatarUrl },
    { label: 'At least one social link', done: !!(form.socialInstagram || form.socialFacebook || form.socialTwitter || form.socialTiktok) },
    { label: 'At least one platform link', done: !!(form.youtubeUrl || form.spotifyUrl || form.appleMusicUrl) },
  ]
  const completePct = Math.round((checks.filter(c => c.done).length / checks.length) * 100)

  if (loading) return (
    <div className="animate-pulse space-y-4">
      {[1,2,3].map(i => <div key={i} className="h-24 rounded-2xl border border-mr-border" style={{background:'#0e1229'}} />)}
    </div>
  )

  return (
    <div className="max-w-2xl">
      <h1 className="font-display font-bold text-2xl text-mr-white mb-1">Edit Profile</h1>
      <p className="text-mr-muted text-sm mb-8">Update your artist profile, social links, and platform presence.</p>

      {/* Completeness */}
      <div className="rounded-2xl p-5 mb-8" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-[0.9375rem] text-mr-white">Profile Completeness</h2>
          <span className="font-bold text-lg" style={{ color: completePct === 100 ? '#4ade80' : completePct >= 60 ? '#f59e0b' : '#9d5cf7' }}>{completePct}%</span>
        </div>
        <div className="w-full rounded-full h-2 mb-4" style={{ background: '#1e2445' }}>
          <div className="h-2 rounded-full transition-all duration-500"
            style={{ width: `${completePct}%`, background: completePct === 100 ? '#16a34a' : completePct >= 60 ? '#d97706' : '#7c3aed' }} />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {checks.map(c => (
            <div key={c.label} className="flex items-center gap-2 text-sm">
              <span style={{ color: c.done ? '#4ade80' : '#374151' }}>{c.done ? '✓' : '○'}</span>
              <span style={{ color: c.done ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)' }}>{c.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {/* Basic */}
        <section className="rounded-2xl p-5" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
          <h2 className="font-semibold text-[0.9375rem] text-mr-white mb-4">Basic Info</h2>
          <div className="space-y-4">
            {(['artistName', 'location', 'country', 'bannerUrl'] as const).map(field => <label key={field} className="block text-sm">
              {{ artistName: 'Artist name', location: 'City / location', country: 'Country', bannerUrl: 'Banner image URL' }[field]}
              <input className="mr-input block mt-2" value={form[field]} type={field === 'bannerUrl' ? 'url' : 'text'} onChange={e => update(field, e.target.value)} maxLength={field === 'bannerUrl' ? 2048 : 120} />
            </label>)}
            <label className="block text-sm">Artist type<select className="mr-input mt-2" value={form.artistType} onChange={e => update('artistType', e.target.value)}><option value="independent">Independent</option><option value="ai-assisted">AI-assisted</option></select></label>
            <label className="block text-sm">Upload profile or banner image
              <select id="profile-image-target" className="mr-input mt-2" defaultValue="avatarUrl"><option value="avatarUrl">Profile photo</option><option value="bannerUrl">Banner</option></select>
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="block mt-2" onChange={async e => {
                const file = e.target.files?.[0]; if (!file) return
                setError('')
                const body = new FormData(); body.set('file', file); body.set('type', 'image')
                try {
                  const r = await fetch('/api/upload', { method: 'POST', body }); const data = await r.json()
                  if (!r.ok) throw new Error(data.error)
                  const target = (document.getElementById('profile-image-target') as HTMLSelectElement).value
                  update(target, data.url)
                } catch (error: any) { setError(error.message || 'Image upload failed.') }
              }} />
            </label>
            <div>
              <label className="block text-sm text-mr-muted mb-1.5">Genre</label>
              <select value={form.genre} onChange={e => update('genre', e.target.value)}
                className="w-full rounded-xl px-4 py-3 text-[0.9375rem] text-mr-white bg-transparent outline-none"
                style={{ background: '#07091a', border: '1px solid #1e2445' }}>
                <option value="">Select genre…</option>
                {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-mr-muted mb-1.5">Bio <span className="text-mr-muted/50">({form.bio.length}/1000)</span></label>
              <textarea value={form.bio} onChange={e => update('bio', e.target.value)} maxLength={1000} rows={4}
                placeholder="Tell fans about yourself, your music, your journey…"
                className="w-full rounded-xl px-4 py-3 text-[0.9375rem] text-mr-white resize-none outline-none leading-relaxed"
                style={{ background: '#07091a', border: '1px solid #1e2445' }} />
            </div>
            <div>
              <label className="block text-sm text-mr-muted mb-1.5">Profile Photo URL</label>
              <input type="url" value={form.avatarUrl} onChange={e => update('avatarUrl', e.target.value)}
                placeholder="https://…"
                className="w-full rounded-xl px-4 py-3 text-[0.9375rem] text-mr-white outline-none"
                style={{ background: '#07091a', border: '1px solid #1e2445' }} />
            </div>
          </div>
        </section>

        {/* Social links */}
        <section className="rounded-2xl p-5" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
          <h2 className="font-semibold text-[0.9375rem] text-mr-white mb-4">Social Media</h2>
          <div className="space-y-3">
            {[
              { key: 'socialInstagram', label: 'Instagram', placeholder: 'https://instagram.com/yourname' },
              { key: 'socialFacebook', label: 'Facebook', placeholder: 'https://facebook.com/yourpage' },
              { key: 'socialTwitter', label: 'X / Twitter', placeholder: 'https://x.com/yourhandle' },
              { key: 'socialTiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@yourname' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-sm text-mr-muted mb-1.5">{label}</label>
                <input type="url" value={(form as any)[key]} onChange={e => update(key, e.target.value)}
                  placeholder={placeholder}
                  className="w-full rounded-xl px-4 py-3 text-[0.9375rem] text-mr-white outline-none"
                  style={{ background: '#07091a', border: '1px solid #1e2445' }} />
              </div>
            ))}
          </div>
        </section>

        {/* Platform links — Essential */}
        <section className="rounded-2xl p-5" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
          <h2 className="font-semibold text-[0.9375rem] text-mr-white mb-1">Music Platforms</h2>
          <p className="text-xs text-mr-muted mb-4">Essential platforms fans use to find and listen to your music.</p>
          <div className="space-y-3">
            {[
              { key: 'youtubeUrl', label: 'YouTube Channel', placeholder: 'https://youtube.com/@channel' },
              { key: 'spotifyUrl', label: 'Spotify Artist', placeholder: 'https://open.spotify.com/artist/…' },
              { key: 'appleMusicUrl', label: 'Apple Music', placeholder: 'https://music.apple.com/artist/…' },
              { key: 'soundcloudUrl', label: 'SoundCloud', placeholder: 'https://soundcloud.com/yourname' },
              { key: 'bandcampUrl', label: 'Bandcamp', placeholder: 'https://yourname.bandcamp.com' },
              { key: 'mixcloudUrl', label: 'Mixcloud', placeholder: 'https://mixcloud.com/yourname' },
              { key: 'beatportUrl', label: 'Beatport', placeholder: 'https://beatport.com/artist/…' },
              { key: 'websiteUrl', label: 'Website', placeholder: 'https://yourwebsite.com' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-sm text-mr-muted mb-1.5">{label}</label>
                <input type="url" value={(form as any)[key]} onChange={e => update(key, e.target.value)}
                  placeholder={placeholder}
                  className="w-full rounded-xl px-4 py-3 text-[0.9375rem] text-mr-white outline-none"
                  style={{ background: '#07091a', border: '1px solid #1e2445' }} />
              </div>
            ))}
          </div>
        </section>

        {/* Community & support links */}
        <section className="rounded-2xl p-5" style={{ background: '#0e1229', border: '1px solid #1e2445' }}>
          <h2 className="font-semibold text-[0.9375rem] text-mr-white mb-1">Community & Support</h2>
          <p className="text-xs text-mr-muted mb-4">Connect fans to your community spaces and support channels.</p>
          <div className="space-y-3">
            {[
              { key: 'patreonUrl', label: 'Patreon', placeholder: 'https://patreon.com/yourname' },
              { key: 'discordUrl', label: 'Discord Server', placeholder: 'https://discord.gg/yourserver' },
              { key: 'twitchUrl', label: 'Twitch', placeholder: 'https://twitch.tv/yourname' },
              { key: 'reverbnationUrl', label: 'ReverbNation', placeholder: 'https://reverbnation.com/yourname' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-sm text-mr-muted mb-1.5">{label}</label>
                <input type="url" value={(form as any)[key]} onChange={e => update(key, e.target.value)}
                  placeholder={placeholder}
                  className="w-full rounded-xl px-4 py-3 text-[0.9375rem] text-mr-white outline-none"
                  style={{ background: '#07091a', border: '1px solid #1e2445' }} />
              </div>
            ))}
          </div>
        </section>

        {error && <p className="text-sm" style={{ color: '#fb7185' }}>{error}</p>}

        <button onClick={save} disabled={saving}
          className="btn-primary w-full py-3.5 text-base font-semibold flex items-center justify-center gap-2">
          {saving ? 'Saving…' : saved ? '✓ Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}
