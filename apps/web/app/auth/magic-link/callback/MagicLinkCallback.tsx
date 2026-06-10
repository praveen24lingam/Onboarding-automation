'use client'

import { useEffect, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { LoadingSkeleton, LoadingSkeletonGroup } from '@/components/ui/LoadingSkeleton'

type CallbackStatus = 'loading' | 'success' | 'error'

export function MagicLinkCallback() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = useState<CallbackStatus>('loading')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const token = searchParams.get('token')

    if (!token) {
      setStatus('error')
      setErrorMessage('Invalid magic link. No token provided.')
      return
    }

    signIn('magic-link', {
      token,
      redirect: false,
    }).then((result) => {
      if (result?.ok) {
        setStatus('success')
        router.replace('/dashboard')
      } else {
        setStatus('error')
        setErrorMessage('This magic link is invalid or has expired.')
      }
    }).catch(() => {
      setStatus('error')
      setErrorMessage('Failed to verify magic link. Please try again.')
    })
  }, [searchParams, router])

  return (
    <div className="flex min-h-screen items-center justify-center swiss-grid-pattern p-4">
      <Card shadow="lg" className="w-full max-w-md">
        <CardBody className="py-12 text-center">
          {status === 'loading' && (
            <>
              <LoadingSkeletonGroup>
                <LoadingSkeleton variant="title" />
                <LoadingSkeleton variant="text" lines={2} />
              </LoadingSkeletonGroup>
              <p className="mt-6 text-sm font-bold uppercase text-swiss-black/60">
                Verifying your magic link...
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <p className="text-lg font-black uppercase">Signing you in</p>
              <p className="mt-2 text-sm text-swiss-black/60">Redirecting to your dashboard...</p>
            </>
          )}

          {status === 'error' && (
            <>
              <p className="text-lg font-black uppercase text-swiss-accent">
                Verification Failed
              </p>
              <p className="mt-2 text-sm text-swiss-black/60">{errorMessage}</p>
              <Button
                variant="primary"
                className="mt-6"
                onClick={() => router.replace('/login')}
              >
                Back to Login
              </Button>
            </>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
