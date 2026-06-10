import Link from 'next/link'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-8 text-center">
      <div>
        <div className="text-9xl font-black text-swiss-accent">404</div>
        <h1 className="text-4xl font-black uppercase">NOT FOUND</h1>
        <p className="mt-4 text-sm">The page you are looking for does not exist.</p>
        <Link href="/login" className="mt-8 inline-block border-4 border-swiss-black px-6 py-3 font-black uppercase">Back to Home</Link>
      </div>
    </div>
  )
}
