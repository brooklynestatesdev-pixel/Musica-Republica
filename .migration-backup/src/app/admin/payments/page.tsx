import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getPaymentUser } from '@/lib/payment-user'
import TideAdminPanel from '@/components/TideAdminPanel'

export const dynamic = 'force-dynamic'

export default async function TidePaymentsAdmin() {
  const user = await getPaymentUser()
  if (!user) redirect('/login?callbackUrl=/admin/payments')
  if (user.role !== 'admin') return <main className="p-10">Administrator access required.</main>
  return <main className="max-w-4xl mx-auto min-h-screen px-5 py-10">
    <Link href="/admin" className="text-mr-purple-lt underline">Back to control panel</Link>
    <h1 className="text-3xl font-bold my-6">Tide payments</h1>
    <TideAdminPanel />
  </main>
}
