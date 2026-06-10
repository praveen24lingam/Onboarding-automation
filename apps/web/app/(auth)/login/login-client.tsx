'use client'

import { FormEvent, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { api } from '@/lib/api'

export default function LoginClient() {
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const error = searchParams.get('error')
  const googleAuthEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === 'true'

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
    <main className="min-h-screen bg-[#F5F3FF] font-sans text-[#1E1B4B]">
      <div className="grid min-h-screen lg:grid-cols-2">
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-violet-600 to-violet-800 p-12 lg:flex lg:items-center lg:justify-center">
          <div className="absolute -left-20 top-16 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 right-10 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

          <div className="relative z-10 max-w-md text-center text-white">
            <h1 className="text-4xl font-extrabold">Welcome back.</h1>
            <p className="mt-2 text-white/70">Your onboarding command center.</p>

            <div className="mt-12 rounded-2xl border border-white/20 bg-white/10 p-6 text-left shadow-xl backdrop-blur">
              <div className="text-sm font-semibold text-white/80">Dashboard Overview</div>
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-3"><span className="h-3 w-3 rounded-full bg-violet-300" />Active Journeys</span>
                  <span className="font-semibold">12</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-3"><span className="h-3 w-3 rounded-full bg-emerald-300" />On Track</span>
                  <span className="font-semibold">8</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-3"><span className="h-3 w-3 rounded-full bg-rose-300" />Delayed</span>
                  <span className="font-semibold">2</span>
                </div>
              </div>
              <div className="mt-6 h-2 rounded-full bg-white/20">
                <div className="h-full w-[70%] rounded-full bg-violet-200" />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {['✦ Track Journeys', '✦ Review Tasks', '✦ Zero Spreadsheets'].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="flex min-h-screen items-center justify-center bg-[#F5F3FF] p-5 md:p-8">
          <div className="mx-auto w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 shadow-xl">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-600 text-xl font-bold text-white">
                N
              </div>
              <h1 className="mt-3 text-lg font-bold text-indigo-950">NavGurukul</h1>
              <p className="mt-1 text-xs text-gray-400">People & Culture Platform</p>
            </div>

            <div className="my-6 border-t border-gray-100" />

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-600">
                {error === 'invalid_link'
                  ? 'This link is invalid or expired. Please request a new one.'
                  : 'Your account is not registered. Contact P&C.'}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                if (googleAuthEnabled) signIn('google')
              }}
              disabled={!googleAuthEnabled}
              className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-gray-200 bg-white px-4 py-3 font-semibold text-gray-700 transition-all duration-200 hover:border-violet-300 hover:bg-violet-50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            {!googleAuthEnabled && (
              <p className="mt-3 rounded-xl bg-violet-50 px-4 py-3 text-xs font-medium text-violet-700">
                Google sign-in needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local.
              </p>
            )}

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs font-medium text-gray-400">OR</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="magic-email" className="text-xs font-bold uppercase tracking-widest text-gray-500">
                LOGIN WITH MAGIC LINK
              </label>
              <input
                id="magic-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="your@personal.email"
                className="mt-3 w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-700 outline-none transition-all duration-200 placeholder:text-gray-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
              <button
                type="submit"
                disabled={loading}
                className="mt-4 w-full rounded-xl bg-violet-600 py-3 font-semibold text-white transition-all duration-200 hover:bg-violet-700 hover:shadow-[0_4px_14px_rgba(124,58,237,0.4)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Send Link'}
              </button>
            </form>

            {sent && (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                Check your inbox. Link expires in 72 hours.
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
