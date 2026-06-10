'use client'

import { ReactNode, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { UserRole } from '@navgurukul/types'
import { LoadingSkeleton, LoadingSkeletonGroup } from '@/components/ui/LoadingSkeleton'

const ROLE_DASHBOARDS: Record<UserRole, string> = {
  [UserRole.PNC]: '/dashboard',
  [UserRole.MANAGER]: '/dashboard',
  [UserRole.BUDDY]: '/dashboard',
  [UserRole.EMPLOYEE]: '/journey',
}

export interface ProtectedRouteProps {
  children: ReactNode
  allowedRoles?: UserRole[]
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role && allowedRoles) {
      if (!allowedRoles.includes(session.user.role)) {
        router.replace(ROLE_DASHBOARDS[session.user.role])
      }
    }
  }, [status, session, allowedRoles, router])

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-swiss-white p-8">
        <LoadingSkeletonGroup className="w-full max-w-md">
          <LoadingSkeleton variant="title" />
          <LoadingSkeleton variant="text" lines={3} />
          <LoadingSkeleton variant="card" />
        </LoadingSkeletonGroup>
      </div>
    )
  }

  if (status === 'unauthenticated') return null

  if (allowedRoles && session?.user?.role && !allowedRoles.includes(session.user.role)) {
    return null
  }

  return <>{children}</>
}
