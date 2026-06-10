import { Suspense } from 'react'
import MagicLinkClient from '../../(auth)/magic/magic-client'

export default function AuthMagicPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <MagicLinkClient />
    </Suspense>
  )
}
