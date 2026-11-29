'use client'

import Link from 'next/link'
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { trackEvent } from '@/lib/analytics'

type Action = { id: string; label: string; href?: string; event: string }
type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  actions?: Action[]
  mode?: 'ai' | 'verified'
}

function suggestionsFor(pathname: string): string[] {
  if (pathname.startsWith('/signup/artist')) {
    return ['What do I do on this page?', 'How do artist earnings work?', 'How do I upload music?']
  }
  if (pathname.startsWith('/founding-artists')) {
    return ['What is a Founding Artist?', 'How much does it cost?', 'What benefits are included?']
  }
  if (pathname.startsWith('/artist/dashboard')) {
    return ['Where do I upload a track?', 'How do payouts work?', 'How do I edit my profile?']
  }
  if (pathname.startsWith('/ai-music')) {
    return ['What kinds of AI music are welcome?', 'Can AI musicians join?', 'How do I become an artist?']
  }
  if (pathname.startsWith('/browse') || pathname.startsWith('/discover')) {
    return ['How do I find new artists?', 'How do fans purchase music?', 'How do I join as a fan?']
  }
  return ['How do I join as an artist?', 'How do artist earnings work?', 'What is a Founding Artist?']
}

export default function AssistantWidget() {
  const pathname = usePathname() || '/'
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const suggestions = useMemo(() => suggestionsFor(pathname), [pathname])
  const firstName = session?.user?.name?.trim().split(/\s+/)[0]

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    inputRef.current?.focus()
    return () => window.removeEventListener('keydown', handleKey)
  }, [open])

  function openAssistant() {
    setOpen(true)
    trackEvent('assistant_opened', { page: pathname })
  }

  async function sendMessage(text: string, suggested = false) {
    const question = text.trim()
    if (!question || loading) return

    if (suggested) {
      trackEvent('assistant_suggested_question', { page: pathname, question_type: 'quick_action' })
    }
    trackEvent('assistant_question_submitted', { page: pathname })

    const userMessage: Message = {
      id: `${Date.now()}-user`,
      role: 'user',
      content: question,
    }
    const previous = messages.slice(-6)
    setMessages(current => [...current, userMessage])
    setDraft('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          history: previous.map(({ role, content }) => ({ role, content })),
          page: pathname,
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Musica AI could not respond right now.')
      setMessages(current => [...current, {
        id: `${Date.now()}-assistant`,
        role: 'assistant',
        content: data.answer,
        actions: Array.isArray(data.actions) ? data.actions : [],
        mode: data.mode === 'ai' ? 'ai' : 'verified',
      }])
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Musica AI could not respond right now.')
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    void sendMessage(draft)
  }

  function handleAction(action: Action) {
    trackEvent(
      action.id === 'support' || action.id === 'support_email'
        ? 'assistant_support_escalated'
        : 'assistant_cta_clicked',
      { action: action.event, page: pathname },
    )
    if (action.id === 'install_app') {
      setOpen(false)
      window.dispatchEvent(new Event('mr:open-install'))
    }
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={openAssistant}
          aria-label="Ask Musica AI"
          data-floating-launcher
          className="fixed bottom-4 right-4 z-[65] inline-flex items-center gap-2 rounded-full border px-3 py-2.5 text-xs font-semibold text-white shadow-2xl transition hover:-translate-y-0.5"
          style={{
            background: 'linear-gradient(135deg, #1a2a6c 0%, #7c3aed 56%, #e91e8c 100%)',
            borderColor: 'rgba(255,255,255,0.18)',
            boxShadow: '0 12px 34px rgba(0,0,0,0.4), 0 0 28px rgba(124,58,237,0.34)',
          }}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="m12 3 1.9 5.8L20 11l-6.1 2.1L12 19l-2-5.9L4 11l6-2.2L12 3Z" />
              <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
            </svg>
          </span>
          <span>Ask Musica AI</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="musica-ai-title"
          className="fixed inset-0 z-[90] flex flex-col overflow-hidden border border-[#29254b] bg-[#090c20] text-white sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(680px,calc(100dvh-40px))] sm:w-[min(430px,calc(100vw-32px))] sm:rounded-[26px] sm:shadow-[0_24px_90px_rgba(0,0,0,0.58)]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <header className="relative flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4"
            style={{ background: 'linear-gradient(115deg,rgba(26,42,108,0.5),rgba(124,58,237,0.23),rgba(233,30,140,0.12)' }}>
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-[#0b1028] shadow-[0_0_25px_rgba(124,58,237,0.35)]">
                <img src="/icons/mr-icon-192.png" alt="" className="h-8 w-8 rounded-xl object-cover" />
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#090c20] bg-purple-400 text-[10px]" aria-hidden="true">✦</span>
              </div>
              <div className="min-w-0">
                <h2 id="musica-ai-title" className="font-display text-base font-bold tracking-wide">Musica AI</h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Musica Republica Assistant
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-slate-300 transition hover:bg-white/10 hover:text-white" aria-label="Close Musica AI">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m18 6-12 12M6 6l12 12" /></svg>
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5" aria-live="polite">
            {messages.length === 0 && (
              <div>
                <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-white/10 bg-white/[0.055] px-4 py-3.5 text-[13px] leading-relaxed text-slate-200">
                  <p className="mb-2 font-semibold text-white">{firstName ? `Hi ${firstName} 👋` : 'Hi 👋'} I’m Musica AI.</p>
                  <p>I can help you understand the platform, artist profiles, music uploads, earnings, referrals and more. I’ll stick to published Musica Republica information and say when I can’t verify something.</p>
                </div>
                <div className="mt-5">
                  <p className="mb-2.5 px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Suggested for this page</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map(suggestion => (
                      <button key={suggestion} type="button" onClick={() => void sendMessage(suggestion, true)}
                        className="rounded-full border border-purple-300/20 bg-purple-400/[0.07] px-3 py-2 text-left text-[11px] font-medium leading-tight text-purple-100 transition hover:border-purple-300/45 hover:bg-purple-400/[0.13]">
                        {suggestion}
                      </button>
                    ))}
                    <button type="button" onClick={() => {
                      trackEvent('assistant_suggested_question', { page: pathname, question_type: 'install' })
                      setOpen(false)
                      window.dispatchEvent(new Event('mr:open-install'))
                    }} className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-2 text-[11px] text-slate-300 transition hover:bg-white/10">
                      Install Musica Republica
                    </button>
                  </div>
                </div>
              </div>
            )}

            {messages.map(message => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                  message.role === 'user'
                    ? 'rounded-br-sm bg-gradient-to-br from-[#5232b5] to-[#742f99] text-white shadow-lg shadow-purple-950/20'
                    : 'rounded-tl-sm border border-white/10 bg-white/[0.055] text-slate-200'
                }`}>
                  {message.role === 'assistant' && message.mode === 'verified' && (
                    <p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-purple-200/70">Verified platform information</p>
                  )}
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  {message.actions && message.actions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {message.actions.map(action => action.id === 'install_app' ? (
                        <button key={action.id} type="button" onClick={() => handleAction(action)}
                          className="rounded-lg border border-purple-300/25 bg-purple-400/10 px-3 py-2 text-xs font-semibold text-purple-100 hover:bg-purple-400/20">
                          {action.label}
                        </button>
                      ) : action.href?.startsWith('mailto:') ? (
                        <a key={action.id} href={action.href} onClick={() => handleAction(action)}
                          className="rounded-lg border border-purple-300/25 bg-purple-400/10 px-3 py-2 text-xs font-semibold text-purple-100 hover:bg-purple-400/20">
                          {action.label}
                        </a>
                      ) : action.href ? (
                        <Link key={action.id} href={action.href} onClick={() => handleAction(action)}
                          className="rounded-lg border border-purple-300/25 bg-purple-400/10 px-3 py-2 text-xs font-semibold text-purple-100 hover:bg-purple-400/20">
                          {action.label}
                        </Link>
                      ) : null)}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-white/10 bg-white/[0.055] px-4 py-3" aria-label="Musica AI is responding">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-300 [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-300 [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-300" />
                </div>
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-rose-300/15 bg-rose-400/[0.06] px-3 py-2 text-xs text-rose-200" role="alert">
                {error}{' '}
                <Link href="/promoters#contact" onClick={() => trackEvent('assistant_support_escalated', { page: pathname, action: 'support' })} className="font-semibold underline underline-offset-2">Contact support</Link>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-white/10 bg-[#0b0e22] p-3 sm:p-4">
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-[#07091a] p-2 transition focus-within:border-purple-400/45 focus-within:shadow-[0_0_0_3px_rgba(124,58,237,0.12)]">
              <textarea
                ref={inputRef}
                value={draft}
                onChange={event => setDraft(event.target.value.slice(0, 1200))}
                onKeyDown={event => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    void sendMessage(draft)
                  }
                }}
                maxLength={1200}
                rows={1}
                placeholder="Ask about Musica Republica…"
                aria-label="Your question for Musica AI"
                className="max-h-28 min-h-10 flex-1 resize-y border-0 bg-transparent px-2 py-2 text-[13px] leading-relaxed text-white outline-none placeholder:text-slate-600 focus:ring-0"
              />
              <button type="submit" disabled={!draft.trim() || loading} aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#e91e8c] text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>
              </button>
            </div>
            <p className="mt-2 px-1 text-[10px] leading-relaxed text-slate-600">Chat isn’t saved to your account. If AI mode is enabled, your question and recent chat context are sent to OpenAI. Don’t share passwords, payment details or private account information.</p>
          </form>
        </section>
      )}
    </>
  )
}
