import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type KnowledgeEntry = {
  id: string
  keywords: string[]
  answer: string
  actions: string[]
}

type KnowledgeBase = {
  version: number
  entries: KnowledgeEntry[]
}

type ChatMessage = { role: 'user' | 'assistant'; content: string }

const WINDOW_MS = 5 * 60 * 1000
const MAX_REQUESTS = 12
const rateLimits = new Map<string, { count: number; resetAt: number }>()

const ACTIONS: Record<string, { label: string; href?: string; event: string }> = {
  artist_signup: { label: 'Create Artist Account', href: '/signup/artist', event: 'artist_signup' },
  fan_signup: { label: 'Join as a Fan', href: '/signup/fan', event: 'fan_signup' },
  artist_dashboard: { label: 'Open Artist Dashboard', href: '/artist/dashboard', event: 'artist_dashboard' },
  upload_music: { label: 'Upload Music', href: '/artist/dashboard/upload', event: 'upload_music' },
  artist_profile: { label: 'Edit Artist Profile', href: '/artist/dashboard/profile', event: 'artist_profile' },
  artist_earnings: { label: 'View Earnings', href: '/artist/dashboard/earnings', event: 'artist_earnings' },
  artist_referrals: { label: 'Open Referrals', href: '/artist/dashboard/referrals', event: 'artist_referrals' },
  browse_music: { label: 'Explore Music', href: '/browse', event: 'browse_music' },
  fan_library: { label: 'Open Fan Library', href: '/fan/library', event: 'fan_library' },
  founding_artists: { label: 'Become a Founding Artist', href: '/founding-artists', event: 'founding_artists' },
  ai_music: { label: 'View AI Music', href: '/ai-music', event: 'ai_music' },
  support: { label: 'Contact Support', href: '/promoters#contact', event: 'support' },
  support_email: { label: 'Email Musica Republica', href: 'mailto:build@musicarepublica.com', event: 'support_email' },
  promoters: { label: 'Contact the Promoter Team', href: '/promoters#contact', event: 'promoters' },
  investor_contact: { label: 'Promoters & Investors', href: '/promoters-and-investors#contact', event: 'investor_contact' },
  reset_password: { label: 'Reset Password', href: '/forgot-password', event: 'reset_password' },
  login: { label: 'Go to Login', href: '/login', event: 'login' },
  about: { label: 'About Musica Republica', href: '/about', event: 'about' },
  roadmap: { label: 'View the Roadmap', href: '/roadmap', event: 'roadmap' },
  privacy: { label: 'Read the Privacy Policy', href: '/legal#privacy', event: 'privacy' },
  install_app: { label: 'Install Musica Republica', event: 'install_app' },
}

function limited(ip: string): boolean {
  const now = Date.now()
  for (const [key, entry] of rateLimits) {
    if (entry.resetAt <= now) rateLimits.delete(key)
  }

  const current = rateLimits.get(ip)
  if (!current || current.resetAt <= now) {
    rateLimits.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }
  current.count += 1
  return current.count > MAX_REQUESTS
}

function normalizeMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return []
  return value.slice(-6).flatMap(item => {
    if (!item || typeof item !== 'object') return []
    const candidate = item as Record<string, unknown>
    if (candidate.role !== 'user' && candidate.role !== 'assistant') return []
    if (typeof candidate.content !== 'string') return []
    const content = candidate.content.trim().slice(0, 1200)
    return content ? [{ role: candidate.role, content }] : []
  })
}

const GENERIC_TERMS = new Set(['platform', 'music', 'official', 'information'])
const STOP_WORDS = new Set([
  'the', 'does', 'do', 'how', 'what', 'who', 'when', 'where', 'why', 'is', 'are',
  'was', 'were', 'a', 'an', 'it', 'to', 'i', 'me', 'can', 'you', 'here', 'and',
  'from', 'for', 'of', 'with', 'on', 'your', 'our', 'they', 'that', 'this', 'if',
  'in', 'not', 'like', 'my', 'much', 'about',
])

function words(value: string): string[] {
  return value.toLowerCase()
    .replace(/[^a-z0-9%£]+/g, ' ')
    .split(/\s+/)
    .filter(word => (word.length > 2 || word === 'ai') && !GENERIC_TERMS.has(word) && !STOP_WORDS.has(word))
}

function findAnswer(question: string, history: ChatMessage[], page: string, entries: KnowledgeEntry[]) {
  const contextualQuestion = /\b(this page|this screen|here|do this)\b/i.test(question)
  if (contextualQuestion) {
    let contextualEntryId = ''
    if (page === '/signup/artist') contextualEntryId = 'artist-signup'
    else if (page === '/signup/fan') contextualEntryId = 'fan-signup'
    else if (page.startsWith('/founding-artists')) contextualEntryId = 'founding-artist'
    else if (page === '/ai-music') contextualEntryId = 'ai-music'
    else if (page.startsWith('/artist/dashboard/upload')) contextualEntryId = 'upload-music'
    else if (page.startsWith('/artist/dashboard/earnings')) contextualEntryId = 'payments-payouts'
    else if (page.startsWith('/artist/dashboard/profile')) contextualEntryId = 'artist-profile'
    else if (page.startsWith('/browse') || page.startsWith('/discover')) contextualEntryId = 'browse-purchase'

    const contextualEntry = entries.find(entry => entry.id === contextualEntryId)
    if (contextualEntry) {
      return {
        answer: contextualEntry.answer,
        actionIds: contextualEntry.actions,
        source: contextualEntry.id,
      }
    }
    if (page.startsWith('/artist/dashboard')) {
      return {
        answer: 'You’re in the Artist Dashboard. Use the dashboard links to open your profile, earnings, referrals or track uploads.',
        actionIds: ['artist_dashboard', 'upload_music', 'artist_profile'],
        source: 'artist-dashboard-context',
      }
    }
  }

  const priorQuestion = [...history].reverse().find(message => message.role === 'user')?.content || ''
  const followUp = /\b(it|that|this|they|them|there|those|how much|what about|and)\b/i.test(question)
  const searchable = `${question} ${followUp ? priorQuestion : ''}`.trim()
  const queryWords = new Set(words(searchable))

  const ranked = entries.map(entry => {
    const keywordTokens = [...new Set(entry.keywords.flatMap(words))]
    let score = 0
    for (const token of keywordTokens) {
      if (queryWords.has(token)) score += 2
      else if ([...queryWords].some(word => word.length > 4 && (token.startsWith(word) || word.startsWith(token)))) score += 1
    }
    const normalizedQuestion = searchable.toLowerCase()
    if (entry.keywords.some(keyword =>
      words(keyword).length >= 2 && normalizedQuestion.includes(keyword.toLowerCase())
    )) score += 8
    return { entry, score }
  }).sort((a, b) => b.score - a.score)

  if (!ranked[0] || ranked[0].score < 3) {
    return {
      answer: "I don’t have enough verified Musica Republica information to answer that confidently. I can help you contact the team for a reliable answer.",
      actionIds: ['support', 'support_email'],
      source: 'support',
    }
  }
  return {
    answer: ranked[0].entry.answer,
    actionIds: ranked[0].entry.actions,
    source: ranked[0].entry.id,
  }
}

function safePage(value: unknown): string {
  if (typeof value !== 'string') return '/'
  const page = value.split('?')[0].split('#')[0]
  return /^\/[a-zA-Z0-9/_-]{0,100}$/.test(page) ? page : '/'
}

function formatActions(actionIds: string[]) {
  return [...new Set(actionIds)]
    .map(id => ({ id, ...ACTIONS[id] }))
    .filter(action => Boolean(action.label))
}

async function readKnowledgeBase(): Promise<KnowledgeBase> {
  const filePath = path.join(process.cwd(), 'public', 'musica-ai-knowledge.json')
  const raw = await readFile(filePath, 'utf8')
  const parsed = JSON.parse(raw) as KnowledgeBase
  if (!Array.isArray(parsed.entries)) throw new Error('Knowledge base is invalid')
  return parsed
}

async function generateWithOpenAI(
  apiKey: string,
  message: string,
  history: ChatMessage[],
  page: string,
  role: string,
  entries: KnowledgeEntry[],
) {
  const facts = entries.map(entry => ({
    id: entry.id,
    answer: entry.answer,
    actionIds: entry.actions,
  }))
  const system = [
    'You are Musica AI, the concise, friendly assistant for Musica Republica.',
    'Answer only from the verified knowledge entries supplied below. Do not use outside knowledge for platform prices, rules, feature status, or procedures.',
    'If the information is missing or ambiguous, say so clearly and offer the support action.',
    'Never ask for or reveal passwords, reset links, payment-card data, secret keys, private account data, or other users’ information.',
    'Do not claim you can see or change a user account. Do not invent account-specific earnings, payment status, availability, or dates.',
    'Use the current route and the verified user role to tailor navigation advice. User role: ' + role + '. Current page: ' + page + '.',
    'Return only valid JSON with the shape {"answer":"short plain-language response","actionIds":["known_action_id"]}. Use only action IDs listed in the knowledge entries.',
    'Verified knowledge entries: ' + JSON.stringify(facts),
  ].join('\n')

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        ...history.map(item => ({ role: item.role, content: item.content })),
        { role: 'user', content: message },
      ],
    }),
    signal: AbortSignal.timeout(20_000),
  })

  if (!response.ok) throw new Error('Assistant provider request failed')
  const data = await response.json()
  const content = data?.choices?.[0]?.message?.content
  if (typeof content !== 'string') throw new Error('Assistant provider returned no answer')
  const parsed = JSON.parse(content)
  const answer = typeof parsed.answer === 'string' ? parsed.answer.trim().slice(0, 1800) : ''
  const actionIds = Array.isArray(parsed.actionIds)
    ? parsed.actionIds.filter((id: unknown): id is string => typeof id === 'string' && id in ACTIONS).slice(0, 3)
    : []
  if (!answer) throw new Error('Assistant provider returned an empty answer')
  return { answer, actionIds, source: 'verified_knowledge' }
}

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > 20_000) {
    return NextResponse.json({ error: 'Please send a shorter message.' }, { status: 413 })
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown'
  if (limited(ip)) {
    return NextResponse.json({ error: 'You’ve reached the short-term message limit. Please try again in a few minutes.' }, { status: 429 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Please send a valid message.' }, { status: 400 })
  }

  const message = typeof body.message === 'string' ? body.message.trim() : ''
  if (!message || message.length > 1200) {
    return NextResponse.json({ error: 'Please enter a message up to 1,200 characters.' }, { status: 400 })
  }

  const history = normalizeMessages(body.history)
  const page = safePage(body.page)
  const session = await getServerSession(authOptions)
  const role = session?.user?.role || 'visitor'

  try {
    const knowledgeBase = await readKnowledgeBase()
    let result = findAnswer(message, history, page, knowledgeBase.entries)

    if (process.env.OPENAI_API_KEY) {
      try {
        result = await generateWithOpenAI(
          process.env.OPENAI_API_KEY,
          message,
          history,
          page,
          role,
          knowledgeBase.entries,
        )
      } catch {
        // Fall back to verified fixed answers if the model provider is unavailable.
      }
    }

    return NextResponse.json({
      answer: result.answer,
      actions: formatActions(result.actionIds),
      source: result.source,
      mode: result.source === 'verified_knowledge' ? 'ai' : 'verified',
      knowledgeVersion: knowledgeBase.version,
    })
  } catch {
    return NextResponse.json({
      error: 'Musica AI could not load its verified information just now. Please try again or contact support.',
    }, { status: 503 })
  }
}
