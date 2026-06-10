'use client'
import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'red' | 'violet' | 'yellow'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
}

const variants: Record<ButtonVariant, string> = {
  primary:   'bg-indigo-500 text-white border-transparent hover:bg-indigo-600 shadow-xs',
  secondary: 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 shadow-xs',
  ghost:     'bg-transparent text-gray-600 border-transparent hover:bg-gray-100',
  danger:    'bg-red-500 text-white border-transparent hover:bg-red-600 shadow-xs',
  success:   'bg-emerald-500 text-white border-transparent hover:bg-emerald-600 shadow-xs',
  red:       'bg-red-500 text-white border-transparent hover:bg-red-600 shadow-xs',
  violet:    'bg-indigo-500 text-white border-transparent hover:bg-indigo-600 shadow-xs',
  yellow:    'bg-amber-500 text-white border-transparent hover:bg-amber-600 shadow-xs',
}

const sizes: Record<ButtonSize, string> = {
  xs: 'h-7  px-2.5 text-xs  gap-1',
  sm: 'h-8  px-3   text-sm  gap-1.5',
  md: 'h-9  px-4   text-sm  gap-2',
  lg: 'h-11 px-5   text-base gap-2',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, fullWidth, disabled, className, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-medium rounded-lg border transition-colors duration-150 cursor-pointer',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus-visible:outline-2 focus-visible:outline-indigo-500 focus-visible:outline-offset-2',
        variants[variant], sizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
      )}
      {children}
    </button>
  )
)
Button.displayName = 'Button'
