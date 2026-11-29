import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-8xl font-display font-bold text-mr-purple mb-4">404</p>
        <h1 className="text-2xl font-display font-bold text-mr-white mb-3">Page not found</h1>
        <p className="text-mr-muted mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <Link href="/" className="btn-primary inline-flex w-auto px-8">Go home</Link>
      </div>
    </div>
  )
}
