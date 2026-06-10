import { Suspense } from 'react'
import { LoadingSkeleton, LoadingSkeletonGroup } from '@/components/ui/LoadingSkeleton'
import { MagicLinkCallback } from './MagicLinkCallback'

export default function MagicLinkCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center p-4">
          <LoadingSkeletonGroup className="w-full max-w-md">
            <LoadingSkeleton variant="title" />
            <LoadingSkeleton variant="text" lines={2} />
          </LoadingSkeletonGroup>
        </div>
      }
    >
      <MagicLinkCallback />
    </Suspense>
  )
}
