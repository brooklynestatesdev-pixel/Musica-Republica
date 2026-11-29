'use client'

import { useEffect, useState } from 'react'

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

type InstallPlatform = 'ios' | 'android' | 'desktop'

export default function InstallExperience() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null)
  const [platform, setPlatform] = useState<InstallPlatform>('desktop')
  const [isOpen, setIsOpen] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isInstalling, setIsInstalling] = useState(false)
  const [isSuppressed, setIsSuppressed] = useState(false)

  useEffect(() => {
    try {
      const dismissedUntil = Number(localStorage.getItem('mr-install-dismissed-until') || 0)
      setIsSuppressed(dismissedUntil > Date.now())
    } catch {
      // Installation instructions remain usable when storage is unavailable.
    }

    const ua = navigator.userAgent
    const ios = /iphone|ipad|ipod/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    setPlatform(ios ? 'ios' : /android/i.test(ua) ? 'android' : 'desktop')

    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
    setIsInstalled(standalone)

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault()
      setPromptEvent(event as InstallPromptEvent)
    }
    const handleInstalled = () => {
      setIsInstalled(true)
      setIsOpen(false)
      setPromptEvent(null)
    }
    const handleOpenRequest = () => setIsOpen(true)

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    window.addEventListener('mr:open-install', handleOpenRequest)

    if ('serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Installation prompts remain available if service workers are blocked.
      })
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
      window.removeEventListener('mr:open-install', handleOpenRequest)
    }
  }, [])

  function closeInstructions() {
    setIsOpen(false)
    setIsSuppressed(true)
    try {
      localStorage.setItem('mr-install-dismissed-until', String(Date.now() + 30 * 24 * 60 * 60 * 1000))
    } catch {
      // Do not block closing if browser storage is disabled.
    }
  }

  if (isInstalled) return null

  async function install() {
    if (!promptEvent) return
    setIsInstalling(true)
    try {
      await promptEvent.prompt()
      const choice = await promptEvent.userChoice
      if (choice.outcome === 'accepted') setIsOpen(false)
      setPromptEvent(null)
    } finally {
      setIsInstalling(false)
    }
  }

  const title = platform === 'ios'
    ? 'Add Musica Republica to your Home Screen'
    : platform === 'android' && promptEvent
      ? 'Install Musica Republica'
      : 'Install Musica Republica on this device'

  return (
    <>
      {!isSuppressed && <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        data-floating-launcher
        className="fixed bottom-4 left-4 z-[60] inline-flex items-center gap-1.5 rounded-full border px-3 py-2.5 text-[11px] font-semibold text-white shadow-xl transition hover:-translate-y-0.5 hover:border-purple-400/60"
        style={{
          background: 'rgba(14,18,41,0.94)',
          borderColor: 'rgba(124,58,237,0.4)',
          boxShadow: '0 8px 28px rgba(0,0,0,0.35), 0 0 18px rgba(124,58,237,0.14)',
          backdropFilter: 'blur(14px)',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" strokeWidth="1.8" aria-hidden="true">
          <rect x="5" y="2" width="14" height="20" rx="3" />
          <path d="M10 18h4" />
          <path d="M12 6v6m-3-3 3 3 3-3" />
        </svg>
        <span className="hidden min-[380px]:inline">Install Musica Republica</span>
        <span className="min-[380px]:hidden">Install app</span>
      </button>}

      {isOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeInstructions()
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-title"
            className="w-full max-w-md rounded-t-3xl border p-6 text-white shadow-2xl sm:rounded-3xl"
            style={{
              background: 'linear-gradient(150deg, #111733, #0b0e22)',
              borderColor: '#29254b',
              paddingBottom: 'max(24px, env(safe-area-inset-bottom))',
            }}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img src="/icons/mr-icon-192.png" alt="" className="h-12 w-12 rounded-2xl" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-300">Musica Republica</p>
                  <h2 id="install-title" className="mt-1 text-xl font-bold">{title}</h2>
                </div>
              </div>
              <button type="button" onClick={closeInstructions} className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Close install instructions">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m18 6-12 12M6 6l12 12" /></svg>
              </button>
            </div>
            <p className="mb-5 text-sm leading-relaxed text-slate-300">
              Get faster access to independent music, artists, your dashboard and community—right from your home screen.
            </p>

            {promptEvent ? (
              <div className="flex gap-3">
                <button type="button" onClick={install} disabled={isInstalling} className="btn-primary flex-1">
                  {isInstalling ? 'Opening install…' : 'Install'}
                </button>
                <button type="button" onClick={closeInstructions} className="btn-secondary flex-1">Maybe later</button>
              </div>
            ) : platform === 'ios' ? (
              <ol className="space-y-3">
                {[
                  <>Open this page in <strong className="text-white">Safari</strong>.</>,
                  <>Tap the <strong className="text-white">Share</strong> icon <span aria-label="share" role="img">□↑</span> at the bottom of the screen.</>,
                  <>Scroll the share menu and tap <strong className="text-white">Add to Home Screen</strong>.</>,
                  <>Tap <strong className="text-white">Add</strong>. The Musica Republica icon will appear on your Home Screen.</>,
                ].map((step, index) => (
                  <li key={index} className="flex items-start gap-3 text-sm leading-relaxed text-slate-300">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-500/20 text-xs font-bold text-purple-200">{index + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
                <li className="pt-1 text-xs text-slate-500">If this page is open in another browser, use Safari for these steps.</li>
              </ol>
            ) : platform === 'android' ? (
              <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-slate-300">
                <p>In Chrome, open the browser menu <strong className="text-white">⋮</strong> and choose <strong className="text-white">Install app</strong> or <strong className="text-white">Add to Home screen</strong>.</p>
                <p className="text-xs text-slate-500">The exact wording can vary by browser. Open this website in Chrome if the option is not shown.</p>
              </div>
            ) : (
              <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-slate-300">
                <p>In Chrome or Edge, select the install icon in the address bar, or open the browser menu and choose <strong className="text-white">Install Musica Republica</strong>.</p>
                <p>It opens in its own app-style window and can be launched from your desktop or app menu.</p>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  )
}
