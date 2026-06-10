import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'violet'

const variants: Record<BadgeVariant, string> = {
  default: 'bg-gray-100 text-gray-600',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  error:   'bg-red-50 text-red-600',
  info:    'bg-blue-50 text-blue-700',
  violet:  'bg-indigo-50 text-indigo-700',
}

export function Badge({ variant = 'default', className, children }: {
  variant?: BadgeVariant; className?: string; children: React.ReactNode
}) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
      variants[variant], className
    )}>
      {children}
    </span>
  )
}
