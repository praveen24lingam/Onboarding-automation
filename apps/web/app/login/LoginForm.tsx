'use client'

import { FormEvent, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { api } from '@/lib/api'

const ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: 'Could not start Google sign-in. Please try again.',
  OAuthCallback: 'Google sign-in failed. Please try again.',
  CredentialsSignin: 'Invalid or expired magic link.',
  Default: 'Authentication failed. Please try again.',
}

export function LoginForm() {
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [loadingGoogle, setLoadingGoogle] = useState(false)
  const [loadingMagic, setLoadingMagic] = useState(false)
  const [magicSent, setMagicSent] = useState(false)
  const [emailError, setEmailError] = useState('')

  const authError = searchParams.get('error')
  const errorMessage = authError ? ERROR_MESSAGES[authError] || ERROR_MESSAGES.Default : null

  const handleGoogleSignIn = async () => {
    setLoadingGoogle(true)
    try {
      await signIn('google', { callbackUrl: '/dashboard' })
    } catch {
      toast('Google sign-in failed', 'error')
    } finally {
      setLoadingGoogle(false)
    }
  }

  const handleMagicLink = async (e: FormEvent) => {
    e.preventDefault()
    setEmailError('')

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Please enter a valid email address')
      return
    }

    setLoadingMagic(true)
    try {
      await api.post('/api/v1/auth/magic-link', { email })
      setMagicSent(true)
      toast('Magic link sent to your email', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send magic link'
      toast(message, 'error')
    } finally {
      setLoadingMagic(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center swiss-grid-pattern p-4">
      <div className="swiss-dots pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-swiss-black/50">
            NavGurukul
          </p>
          <h1 className="mt-2 text-4xl font-black uppercase tracking-tight">
            Onboarding
          </h1>
          <p className="mt-2 text-sm text-swiss-black/60">
            Internal employee onboarding platform
          </p>
        </div>

        <Card shadow="lg">
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
          </CardHeader>
          <CardBody className="flex flex-col gap-6">
            {errorMessage && (
              <div
                role="alert"
                className="border-2 border-swiss-accent bg-swiss-white px-4 py-3 text-xs font-bold uppercase text-swiss-accent"
              >
                {errorMessage}
              </div>
            )}

            <Button
              variant="secondary"
              fullWidth
              loading={loadingGoogle}
              onClick={handleGoogleSignIn}
            >
              <GoogleIcon />
              Continue with Google
            </Button>

            <div className="flex items-center gap-4">
              <div className="h-0.5 flex-1 bg-swiss-black" />
              <span className="text-xs font-extrabold uppercase text-swiss-black/40">Or</span>
              <div className="h-0.5 flex-1 bg-swiss-black" />
            </div>

            {magicSent ? (
              <div className="border-2 border-swiss-black bg-swiss-muted px-4 py-6 text-center">
                <p className="text-sm font-bold uppercase">Check your email</p>
                <p className="mt-2 text-sm text-swiss-black/60">
                  We sent a magic link to <strong>{email}</strong>. Click the link to sign in.
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-4"
                  onClick={() => setMagicSent(false)}
                >
                  Use a different email
                </Button>
              </div>
            ) : (
              <form onSubmit={handleMagicLink} className="flex flex-col gap-4">
                <Input
                  label="Work Email"
                  type="email"
                  placeholder="you@navgurukul.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={emailError}
                  required
                  autoComplete="email"
                />
                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  loading={loadingMagic}
                >
                  Send Magic Link
                </Button>
              </form>
            )}
          </CardBody>
        </Card>

        <p className="mt-6 text-center text-xs text-swiss-black/40">
          Access restricted to authorized NavGurukul employees only.
        </p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c3.42-3.15 5.388-7.79 5.388-13.32z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" />
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
    </svg>
  )
}
