import Link from 'next/link'
import Footer from '@/components/Footer'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({
  title: 'AI Music and Human-AI Collaborations',
  description: 'Explore AI-generated music, human-AI collaborations and experimental sounds. Learn how AI-assisted artists fit into the Musica Republica community.',
  path: '/ai-music',
})

export const dynamic = 'force-dynamic'

export default function AIMusicPage() {
  const sections = [
    {
      id: 'ai-republic',
      emoji: '🤖',
      title: 'AI Music Republic',
      color: '#9d5cf7',
      description: 'A dedicated home for AI-generated, AI-assisted, and AI-collaborative music on Musica Republica.',
      body: 'Whether you\'re using Suno, Udio, AIVA, Stable Audio, or a custom model — your music has a home here. We don\'t discriminate based on how music is made. What matters is the art.',
    },
    {
      id: 'human-ai',
      emoji: '🎸🤝🤖',
      title: 'Human + AI Collaborations',
      color: '#3b82f6',
      description: 'The future of music is collaborative — humans and AI creating together.',
      body: 'Some of the most innovative music emerging today combines human musicianship with AI tools. Musica Republica celebrates this hybrid creativity and gives it a dedicated stage.',
    },
    {
      id: 'future-sounds',
      emoji: '🔮',
      title: 'Future Sounds',
      color: '#06b6d4',
      description: 'Experimental, emerging, and boundary-pushing music that defines what comes next.',
      body: 'From generative compositions to neural audio synthesis — Future Sounds is a space for the music that doesn\'t fit neat categories. If you\'re pushing the envelope, you belong here.',
    },
    {
      id: 'experimental',
      emoji: '⚗️',
      title: 'Experimental AI Artists',
      color: '#f59e0b',
      description: 'A directory and showcase for artist projects driven entirely or significantly by AI systems.',
      body: 'AI artist projects — whether fully autonomous systems or artist-directed AI personas — are welcome and celebrated. List your AI project, share your methodology, and connect with a growing community of AI music creators.',
    },
  ]

  return (
    <div className="min-h-screen bg-mr-bg">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(124,58,237,0.12) 0%, transparent 70%)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 40% at 80% 60%, rgba(6,182,212,0.06) 0%, transparent 60%)' }} />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6"
            style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)' }}>
            <span className="text-sm font-semibold text-mr-purple-lt">AI Music on Musica Republica</span>
          </div>
          <h1 className="font-display font-bold text-5xl md:text-6xl text-mr-white mb-6" style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            Every Sound.<br />Every Creator.
          </h1>
          <p className="text-[1.125rem] max-w-2xl mx-auto leading-relaxed mb-4" style={{ color: 'rgba(255,255,255,0.6)' }}>
            Musica Republica welcomes human-created music, AI-created music, and human + AI collaborations.
            Whether you make music with a guitar, a DAW, or an AI model — there's a place for you here.
          </p>
          <p className="text-base max-w-xl mx-auto mb-10" style={{ color: 'rgba(255,255,255,0.4)' }}>
            We don't care how you make music. We care that you make it.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/founding-artists" className="btn-primary px-8 py-3.5 text-base font-semibold">
              Join as a Founding Artist
            </Link>
            <Link href="/browse" className="px-8 py-3.5 rounded-xl text-base font-semibold transition-all"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.8)' }}>
              Browse Music
            </Link>
          </div>
        </div>
      </section>

      {/* Sections */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid md:grid-cols-2 gap-6">
          {sections.map(s => (
            <div key={s.id} className="rounded-2xl p-6"
              style={{ background: '#0e1229', border: `1px solid ${s.color}22` }}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl"
                  style={{ background: `${s.color}15`, border: `1px solid ${s.color}30` }}>
                  {s.emoji.split('🤝')[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-display font-bold text-lg text-mr-white">{s.title}</h2>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ background: `${s.color}15`, color: s.color, border: `1px solid ${s.color}30` }}>
                      Coming Soon
                    </span>
                  </div>
                  <p className="text-sm font-medium mb-2" style={{ color: s.color }}>{s.description}</p>
                  <p className="text-sm text-mr-muted leading-relaxed">{s.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Philosophy */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 text-center">
        <div className="rounded-2xl p-8" style={{ background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.15)' }}>
          <h2 className="font-display font-bold text-2xl text-mr-white mb-4">Our Philosophy on AI Music</h2>
          <p className="text-mr-muted leading-relaxed mb-4">
            The music industry has always evolved with technology — from electric guitars to samplers to DAWs. AI is the next chapter. We believe artists who embrace it deserve the same platform, the same revenue share, and the same community as anyone else.
          </p>
          <p className="text-mr-muted leading-relaxed">
            Artists on Musica Republica keep <strong className="text-mr-white">up to 80% of their income</strong> and <strong className="text-mr-white">100% of their royalties</strong> — regardless of whether they use traditional instruments, software, or AI tools.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h2 className="font-display font-bold text-3xl text-mr-white mb-4">Be Part of the Future</h2>
        <p className="text-mr-muted mb-8 leading-relaxed">Join the first 1,000 Founding Artists and help build the platform that defines independent music for the next generation.</p>
        <Link href="/founding-artists" className="btn-primary px-10 py-4 text-base font-semibold inline-flex">
          Become a Founding Artist →
        </Link>
      </section>

      <Footer />
    </div>
  )
}
