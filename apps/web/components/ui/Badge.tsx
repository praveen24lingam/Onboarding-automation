'use client'

import { cn } from '@/lib/utils'

export type BadgeProps = { variant?: 'success' | 'warning' | 'error' | 'info' | 'default' | 'muted' | 'accent' | 'danger'; size?: 'sm' | 'md'; className?: string; children: React.ReactNode }

export function Badge({ variant = 'default', size = 'md', className, children }: BadgeProps) {
  const styles = {
    success: 'bg-green-600 text-white border-green-800',
    warning: 'bg-yellow-400 text-black border-yellow-600',
    error: 'bg-swiss-accent text-white border-swiss-accent',
    danger: 'bg-swiss-accent text-white border-swiss-accent',
    info: 'bg-blue-600 text-white border-blue-800',
    muted: 'bg-swiss-muted text-swiss-black border-swiss-black',
    accent: 'bg-swiss-accent text-white border-swiss-accent',
    default: 'bg-swiss-muted text-swiss-black border-swiss-black',
  }[variant]
  return <span className={cn('inline-flex items-center border-2 px-2 py-1 font-extrabold uppercase tracking-widest', size === 'sm' && 'text-[10px]', size === 'md' && 'text-xs', styles, className)}>{children}</span>
}
