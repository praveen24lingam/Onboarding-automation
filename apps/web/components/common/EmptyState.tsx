import { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

export interface EmptyStateProps {
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  icon?: ReactNode
  className?: string
}

export function EmptyState({ title, description, action, icon, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center border-2 border-dashed border-swiss-black/30 bg-swiss-muted/30 px-8 py-16 text-center',
        className,
      )}
    >
      {icon && (
        <div className="mb-6 text-swiss-black/30" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="text-xl font-black uppercase tracking-tight">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm text-swiss-black/60">{description}</p>
      )}
      {action && (
        <Button variant="primary" className="mt-6" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
