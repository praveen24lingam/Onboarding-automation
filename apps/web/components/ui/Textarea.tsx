'use client'

import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string; hint?: string }>(
  ({ label, error, hint, className, rows = 6, ...props }, ref) => {
    return (
      <label className="flex flex-col gap-1">
        {label && <span className="text-xs font-black uppercase tracking-widest text-swiss-black">{label}</span>}
        <textarea
          ref={ref}
          rows={rows}
          className={cn(
            'min-h-[160px] w-full border-4 border-swiss-black bg-white px-4 py-3 text-sm font-medium outline-none transition-colors focus:bg-yellow-100 disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-swiss-accent bg-red-50',
            className,
          )}
          {...props}
        />
        {error && <span className="mt-1 border-l-4 border-swiss-accent pl-2 text-xs font-bold uppercase text-swiss-accent">{error}</span>}
        {hint && !error && <span className="mt-1 text-xs text-gray-500">{hint}</span>}
      </label>
    )
  },
)
Textarea.displayName = 'Textarea'

