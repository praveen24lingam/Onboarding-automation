'use client'

import { useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { api } from '@/lib/api'

export default function MagicLinkClient() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')

  useEffect(() => {
    if (!token) {
      router.push('/login?error=invalid_link')
      return
    }

    api.get(`/api/v1/auth/magic-link/verify?token=${token}`).then(() => router.push('/employee/dashboard')).catch(() => router.push('/login?error=invalid_link'))
  }, [token, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="border-4 border-swiss-black p-12 text-center">
        <div className="mx-auto h-12 w-12 animate-spin border-4 border-swiss-black border-t-swiss-accent" />
        <p className="mt-4 font-black uppercase tracking-widest">Verifying your link...</p>
      </div>
    </div>
  )
}

