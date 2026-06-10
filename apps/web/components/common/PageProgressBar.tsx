'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export function PageProgressBar() {
  const pathname = usePathname()
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(true)
    setProgress(30)

    const timer1 = setTimeout(() => setProgress(70), 100)
    const timer2 = setTimeout(() => setProgress(100), 300)
    const timer3 = setTimeout(() => {
      setVisible(false)
      setProgress(0)
    }, 600)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
    }
  }, [pathname])

  if (!visible) return null

  return (
    <div
      className="fixed left-0 top-0 z-[200] h-1 w-full bg-swiss-muted"
      role="progressbar"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Page loading"
    >
      <div
        className={cn(
          'h-full bg-swiss-accent transition-all duration-300 ease-out',
        )}
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
