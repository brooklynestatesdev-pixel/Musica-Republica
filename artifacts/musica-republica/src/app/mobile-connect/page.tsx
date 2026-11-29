import { Suspense } from 'react'
import Connect from './Connect'
export const metadata = { title: 'Connect your iPhone', robots: { index: false, follow: false } }
export default function Page() {
  return <Suspense fallback={<p>Loading secure sign-in…</p>}><Connect /></Suspense>
}
