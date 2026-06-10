import { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type SkeletonVariant = 'text' | 'title' | 'card' | 'row' | 'avatar'

export interface LoadingSkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant
  lines?: number
}

const variantStyles: Record<SkeletonVariant, string> = {
  text: 'h-4 w-full',
  title: 'h-8 w-3/4',
  card: 'h-32 w-full',
  row: 'h-12 w-full',
  avatar: 'h-12 w-12',
}

export function LoadingSkeleton({
  variant = 'text',
  lines = 1,
  className,
  ...props
}: LoadingSkeletonProps) {
  if (lines > 1 && variant === 'text') {
    return (
      <div className={cn('flex flex-col gap-2', className)} aria-hidden="true" {...props}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'animate-pulse bg-swiss-muted',
              variantStyles.text,
              i === lines - 1 && 'w-2/3',
            )}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      aria-label="Loading"
      className={cn('animate-pulse bg-swiss-muted', variantStyles[variant], className)}
      {...props}
    />
  )
}

export function LoadingSkeletonGroup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-4', className)} role="status" aria-label="Loading content">
      {children}
      <span className="sr-only">Loading...</span>
    </div>
  )
}
