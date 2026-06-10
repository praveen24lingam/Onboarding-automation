import { Suspense } from 'react'
import MagicLinkClient from './magic-client'

export default function MagicPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <MagicLinkClient />
    </Suspense>
  )
}

