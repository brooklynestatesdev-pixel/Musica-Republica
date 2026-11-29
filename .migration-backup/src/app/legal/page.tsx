import Footer from '@/components/Footer'
import Link from 'next/link'
import { pageMetadata } from '@/lib/metadata'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({
  title: 'Legal, Terms and Privacy',
  description: 'Read Musica Republica’s terms of service, privacy policy and operational information, including content ownership, payments and account responsibilities.',
  path: '/legal',
})

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-mr-bg pb-24">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-12">
          <h1 className="font-display font-bold text-4xl mb-3">Legal</h1>
          <p className="text-mr-muted">Operational information reviewed: 23 November 2026. Legal terms require founder and qualified legal review.</p>
        </div>

        <div className="space-y-12">
          <Section title="Terms of Service">
            <P>By using Musica Republica ("the Platform"), you agree to these Terms of Service. These terms govern your use of the website and all related services.</P>

            <H3>1. Eligibility</H3>
            <P>You must be at least 18 years old or have parental consent to use the Platform. Artists must own or have the right to sell the music they upload.</P>

            <H3>2. Artist Revenue Share</H3>
            <P>Artists retain <strong>80% of each sale</strong>. Musica Republica retains a 20% platform fee to cover payment processing, hosting, and platform operations. This is subject to change with 30 days' notice.</P>

            <H3>3. Content Ownership</H3>
            <P>Artists retain 100% ownership of their music. Uploading content to the Platform grants Musica Republica a limited, non-exclusive licence to display, stream, and distribute that content solely for the purpose of operating the Platform.</P>
            <P>Fans who purchase music receive a personal, non-transferable licence to stream and download (where enabled) the purchased track for personal use only. No resale, redistribution, or commercial use is permitted.</P>

            <H3>4. Prohibited Content</H3>
            <P>You may not upload content that infringes third-party copyright, contains illegal material, or violates our community guidelines. We reserve the right to remove content and suspend accounts that violate these terms.</P>

            <H3>5. Payments & Refunds</H3>
            <P>All sales are final unless the delivered file is materially different from what was described. Refund requests must be made within 7 days of purchase and are reviewed on a case-by-case basis.</P>

            <H3>6. Account Termination</H3>
            <P>We reserve the right to suspend or terminate accounts that violate these Terms. Artists will receive any outstanding earned funds owed at the time of termination, less applicable fees.</P>
          </Section>

          <Section title="Privacy Policy">
            <P>We take your privacy seriously. This policy explains what data we collect and how it is used.</P>

            <H3>Data We Collect</H3>
            <ul className="list-disc list-inside text-mr-light text-[0.9375rem] space-y-1.5 leading-relaxed">
              <li>Account information (name, email, password hash)</li>
              <li>Artist profile data (artist name, bio, genre)</li>
              <li>Uploaded music files and cover art</li>
              <li>Purchase records and transaction history</li>
              <li>Usage data (play counts, referral tracking)</li>
            </ul>

            <H3>How We Use Your Data</H3>
            <P>We use your data solely to operate the Platform: processing payments, displaying content, tracking sales, and improving the service. We do not sell personal data to third parties.</P>

            <H3>Third-Party Services</H3>
            <P>Normal artist membership begins with a seven-day trial and has a €10 EUR monthly price. Monthly cash checkout is not enabled until an approved compatible EUR payment method is configured; Tide UK checkout is GBP-only. No automatic debits are configured, and existing access is preserved pending approved migration and access terms. Founding Artist membership costs £25 GBP once, with no founder renewal fee. The team verifies a successful Tide payment before activating founder membership; submitting a reference or returning from Tide is not payment proof. Configured song purchases use separate price-matched GBP Tide checkouts (£5–£3,000), with manual verification before full access. Verified referral credits are separate from cash withdrawals; pending historical proposals are not spendable. Provider receipts, refunds and chargebacks require independent evidence and manual handling. Historical GBP and USD records are retained without conversion.</P>

            <H3>Cookies</H3>
            <P>We use essential cookies for authentication sessions. No advertising or tracking cookies are used.</P>

            <H3>Data Deletion</H3>
            <P>To request deletion of your account and associated data, email us at privacy@musicarepublica.com. Deletion will be processed within 30 days.</P>
          </Section>

          <Section title="Referral Programme">
            <P>Artists can invite others to join the Platform using their unique referral link. Referral rewards are credited at our discretion and may change. Referral credits have no cash value and cannot be withdrawn. The referral programme is provided as a goodwill incentive and does not constitute a binding financial arrangement.</P>
          </Section>

          <Section title="Artist Participation & Future Opportunities">
            <P>Musica Republica is building a long-term platform for independent artists. We are exploring ways to give artists a greater stake in the platform's success over time — including participation models that could align artist interests with platform growth.</P>
            <P>Any future participation, equity, token, or ownership scheme would be subject to applicable laws, regulatory requirements, and formal legal agreements at the time they are introduced. <strong>Nothing on this website constitutes a current offer or promise of equity, securities, or financial returns.</strong> Any such programme, if introduced, would be optional, clearly disclosed, and legally structured.</P>
          </Section>

          <Section title="Contact">
            <P>For legal enquiries, DMCA takedown notices, or privacy requests:</P>
            <ul className="list-none space-y-2 text-[0.9375rem] text-mr-light">
              <li>📧 legal@musicarepublica.com</li>
              <li>📧 privacy@musicarepublica.com</li>
              <li>
                <Link href="/promoters#contact" className="text-mr-purple-lt hover:underline">Contact form →</Link>
              </li>
            </ul>
          </Section>
        </div>
      </main>
      <Footer />
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display font-bold text-2xl mb-5 pb-4" style={{ borderBottom: '1px solid #1e2445' }}>{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="font-semibold text-mr-white text-[1.0625rem] mt-6 mb-2.5">{children}</h3>
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-mr-light text-[0.9375rem] leading-relaxed">{children}</p>
}
