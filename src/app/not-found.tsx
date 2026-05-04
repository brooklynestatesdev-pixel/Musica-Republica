import Link from 'next/link'
import Navbar from '@/components/Navbar'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-mr-bg">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-32 text-center">
        <p className="text-7xl font-display font-bold text-mr-purple mb-4">404</p>
        <h1 className="text-2xl font-display font-bold text-mr-white mb-3">Page not found</h1>
        <p className="text-mr-muted mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <Link href="/" className="btn-primary inline-block">Go home</Link>
      </div>
    </div>
  )
}
