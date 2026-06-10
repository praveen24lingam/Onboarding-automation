import Link from 'next/link'

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-8 text-center">
      <div>
        <div className="text-9xl font-black text-swiss-accent">403</div>
        <h1 className="text-4xl font-black uppercase">FORBIDDEN</h1>
        <p className="mt-4 text-sm">You do not have permission to access this page.</p>
        <Link href="/login" className="mt-8 inline-block border-4 border-swiss-black px-6 py-3 font-black uppercase">Back to Home</Link>
      </div>
    </div>
  )
}
