'use client'

import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-swiss-black text-swiss-white border-swiss-black shadow-md hover:shadow-lg active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
  secondary:
    'bg-swiss-white text-swiss-black border-swiss-black hover:bg-swiss-muted',
  accent:
    'bg-swiss-accent text-swiss-white border-swiss-black shadow-md hover:shadow-lg active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
  ghost:
    'bg-transparent text-swiss-black border-transparent hover:border-swiss-black hover:bg-swiss-muted',
  danger:
    'bg-swiss-white text-swiss-accent border-swiss-accent hover:bg-swiss-accent hover:text-swiss-white',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      fullWidth = false,
      disabled,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 border-2 font-extrabold uppercase tracking-wider transition-all duration-150',
          'focus-visible:outline focus-visible:outline-4 focus-visible:outline-swiss-accent focus-visible:outline-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-50',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {loading && (
          <span
            className="inline-block h-4 w-4 animate-spin border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
        )}
        {children}
      </button>
    )
  },
)

Button.displayName = 'Button'
