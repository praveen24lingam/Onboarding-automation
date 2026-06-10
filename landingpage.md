You are working on an existing Next.js monorepo at apps/web.

TASK: Replace the design system foundation files only.
Do NOT touch any page files or component logic.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DESIGN SYSTEM: Minimal Clean Dashboard
Inspired by: Notion, Linear, Vercel Dashboard
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Colors:
  bg-primary:    #FFFFFF
  bg-secondary:  #F9FAFB  (gray-50)
  bg-hover:      #F3F4F6  (gray-100)
  border:        #E5E7EB  (gray-200)
  border-strong: #D1D5DB  (gray-300)
  text-primary:  #111827  (gray-900)
  text-secondary:#6B7280  (gray-500)
  text-muted:    #9CA3AF  (gray-400)
  accent:        #6366F1  (indigo-500)
  accent-hover:  #4F46E5  (indigo-600)
  accent-light:  #EEF2FF  (indigo-50)
  success:       #10B981  (emerald-500)
  success-light: #ECFDF5
  warning:       #F59E0B  (amber-500)
  warning-light: #FFFBEB
  error:         #EF4444  (red-500)
  error-light:   #FEF2F2

Typography:
  font: Inter, system-ui, sans-serif
  (Inter is already loaded or use system-ui as fallback)

Shadows:
  shadow-xs: 0 1px 2px 0 rgba(0,0,0,0.05)
  shadow-sm: 0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1)
  shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)

Radius:
  buttons: rounded-lg (8px)
  cards: rounded-xl (12px)
  inputs: rounded-lg (8px)
  badges: rounded-md (6px)
  avatars: rounded-full

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
REPLACE these files exactly:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

REPLACE apps/web/tailwind.config.ts:

import type { Config } from 'tailwindcss'
const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#EEF2FF',
          100: '#E0E7FF',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sm:  '6px',
        DEFAULT: '8px',
        md:  '8px',
        lg:  '12px',
        xl:  '16px',
        '2xl': '20px',
      },
      boxShadow: {
        xs:  '0 1px 2px 0 rgba(0,0,0,0.05)',
        sm:  '0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1)',
        md:  '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)',
        lg:  '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)',
      },
    },
  },
  plugins: [],
}
export default config

REPLACE apps/web/app/globals.css:

@import "tailwindcss";
@config "../tailwind.config.ts";

* { margin: 0; padding: 0; box-sizing: border-box; }

html { font-size: 14px; }

body {
  background-color: #F9FAFB;
  color: #111827;
  font-family: Inter, system-ui, sans-serif;
  font-weight: 400;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

:focus-visible {
  outline: 2px solid #6366F1;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}

REPLACE apps/web/components/ui/Button.tsx:

'use client'
import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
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

REPLACE apps/web/components/ui/Card.tsx:

import { cn } from '@/lib/utils'

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('bg-white rounded-xl border border-gray-200 shadow-sm', className)}>
      {children}
    </div>
  )
}

export function CardHeader({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('flex items-center justify-between px-5 py-4 border-b border-gray-100', className)}>
      {children}
    </div>
  )
}

export function CardBody({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('px-5 py-4', className)}>{children}</div>
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h3 className={cn('text-sm font-semibold text-gray-900', className)}>{children}</h3>
}

REPLACE apps/web/components/ui/Badge.tsx:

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

REPLACE apps/web/components/ui/Input.tsx:

'use client'
import { InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900',
            'placeholder:text-gray-400',
            'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none',
            'disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed',
            'transition-colors duration-150',
            error && 'border-red-400 focus:border-red-500 focus:ring-red-500/20',
            className,
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
        {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'

REPLACE apps/web/components/ui/Table.tsx:

import { cn } from '@/lib/utils'

export function Table({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm', className)}>
      <table className="w-full text-sm">{children}</table>
    </div>
  )
}

export function TableHead({ children }: { children: React.ReactNode }) {
  return <thead className="border-b border-gray-100 bg-gray-50">{children}</thead>
}

export function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-gray-100">{children}</tbody>
}

export function TableRow({ children, className, onClick }: {
  children: React.ReactNode; className?: string; onClick?: () => void
}) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'bg-white transition-colors duration-100',
        onClick && 'cursor-pointer hover:bg-gray-50',
        className,
      )}
    >
      {children}
    </tr>
  )
}

export function TableHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={cn('px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider', className)}>
      {children}
    </th>
  )
}

export function TableCell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn('px-4 py-3 text-sm text-gray-700', className)}>{children}</td>
}

REPLACE apps/web/components/layout/Sidebar.tsx:

'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Users, CheckSquare, BarChart2, Settings } from 'lucide-react'

const nav = [
  { href: '/pnc/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/pnc/employees', label: 'Employees',  icon: Users },
  { href: '/pnc/tasks/review', label: 'Reviews', icon: CheckSquare },
  { href: '/pnc/reports',   label: 'Reports',    icon: BarChart2 },
  { href: '/pnc/settings',  label: 'Settings',   icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-56 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center gap-2.5 border-b border-gray-100 px-4 py-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500">
          <span className="text-xs font-bold text-white">N</span>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">NavGurukul</p>
          <p className="text-xs text-gray-400">People & Culture</p>
        </div>
      </div>
      <nav className="flex flex-col gap-0.5 p-2 flex-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-100',
                active
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <Icon size={16} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          )
        })}
      </nav>
      <div className="border-t border-gray-100 p-3">
        <p className="text-xs text-gray-400">P&C Portal v1.0</p>
      </div>
    </aside>
  )
}

REPLACE apps/web/components/dashboard/StatCard.tsx:

'use client'
import { cn } from '@/lib/utils'
import { TrendingUp } from 'lucide-react'

type StatColor = 'violet' | 'green' | 'red' | 'amber'

const colorMap: Record<StatColor, { bg: string; text: string; badge: string }> = {
  violet: { bg: 'bg-indigo-50',  text: 'text-indigo-600', badge: 'bg-indigo-100 text-indigo-700' },
  green:  { bg: 'bg-emerald-50', text: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
  red:    { bg: 'bg-red-50',     text: 'text-red-600',     badge: 'bg-red-100 text-red-700' },
  amber:  { bg: 'bg-amber-50',   text: 'text-amber-600',   badge: 'bg-amber-100 text-amber-700' },
}

interface StatCardProps {
  title: string
  value?: number
  color: StatColor
  loading?: boolean
  onClick?: () => void
}

export function StatCard({ title, value, color, loading, onClick }: StatCardProps) {
  const c = colorMap[color]
  if (loading) {
    return <div className="h-28 rounded-xl border border-gray-200 bg-gray-50 animate-pulse" />
  }
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-xl border border-gray-200 bg-white p-5 shadow-sm',
        onClick && 'cursor-pointer hover:shadow-md hover:border-gray-300 transition-all duration-150'
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</p>
        <div className={cn('rounded-lg p-1.5', c.bg)}>
          <TrendingUp size={14} className={c.text} />
        </div>
      </div>
      <p className="text-3xl font-bold text-gray-900">{value ?? '—'}</p>
    </div>
  )
}

Do NOT modify any other files.
Do NOT touch apps/api/.
After replacing all files, confirm which files were changed.