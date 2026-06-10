'use client'

import { FormEvent, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { api } from '@/lib/api'

export default function LoginClient() {
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const error = searchParams.get('error')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/api/v1/auth/magic-link/request', { personal_email: email })
      setSent(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative flex h-[200px] items-center justify-center bg-swiss-black text-white lg:h-auto">
        <div className="absolute inset-0 bg-swiss-grid bg-swiss-grid opacity-15" />
        <div className="relative z-10 p-8 text-center">
          <h1 className="text-5xl font-black uppercase tracking-tight lg:text-8xl">ONBOARDING. ORGANIZED.</h1>
          <p className="mt-4 text-sm font-medium uppercase tracking-widest">NavGurukul People & Culture Platform</p>
        </div>
      </section>
      <section className="flex items-center justify-center bg-white p-8 lg:p-12">
        <div className="w-full max-w-xl">
          <div className="text-center">
            <div className="text-2xl font-black uppercase tracking-[0.4em]">NAVGURUKUL</div>
            <div className="text-sm text-gray-500">People & Culture Platform</div>
            <div className="mx-auto my-8 w-12 border-b-4 border-swiss-black" />
          </div>
          {error && <div className="mb-4 border-4 border-swiss-accent p-3 text-xs font-black uppercase text-swiss-accent">{error === 'invalid_link' ? 'This link is invalid or expired. Please request a new one.' : 'Your account is not registered. Contact P&C.'}</div>}
          <Button fullWidth className="mb-4" onClick={() => signIn('google')}><span>SIGN IN WITH GOOGLE</span></Button>
          <div className="my-6 flex items-center gap-3"><div className="h-0.5 flex-1 bg-gray-200" /><span className="text-xs font-black uppercase text-gray-400">OR</span><div className="h-0.5 flex-1 bg-gray-200" /></div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <div className="mb-2 text-xs font-black uppercase tracking-widest">LOGIN WITH MAGIC LINK</div>
              <div className="flex flex-col gap-3 md:flex-row">
                <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="your@personal.email" className="flex-1" />
                <Button type="submit" variant="secondary" loading={loading}>SEND LINK</Button>
              </div>
            </div>
          </form>
          {sent && <div className="mt-4 border-4 border-green-600 p-4 text-sm font-bold">Check your inbox. Link expires in 72 hours.</div>}
        </div>
      </section>
    </div>
  )
}

