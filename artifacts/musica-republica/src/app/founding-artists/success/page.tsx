import Link from 'next/link'

export default function FoundingArtistPaymentRetired() {
  return (
    <main className="min-h-screen bg-mr-bg flex items-center justify-center px-6 py-20">
      <section className="card p-8 max-w-lg text-center">
        <h1 className="text-2xl font-bold mb-4">This payment flow is no longer available</h1>
        <p className="text-mr-muted mb-6">
          This old confirmation link cannot verify payments. Tide payments are
          confirmed manually. If you have already paid, contact support with
          your artist name and payment reference. Do not pay again.
        </p>
        <a className="text-mr-purple-lt underline" href="mailto:build@musicarepublica.com">Contact support</a>
        <Link className="block mt-6 text-mr-muted underline" href="/founding-artists">Back to Founding Artists</Link>
      </section>
    </main>
  )
}
