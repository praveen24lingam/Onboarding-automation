You are working on an existing Next.js + NestJS monorepo at the root of this project.

EXISTING CODEBASE CONTEXT:
- Frontend: apps/web (Next.js 14, Tailwind CSS v4, TanStack Query, Zustand, next-auth)
- Backend: apps/api (NestJS, Prisma, PostgreSQL)
- All backend modules are complete: auth, employees, journey, tasks, submissions, approval-gates, notifications, reports, audit
- All frontend pages exist: /pnc/dashboard, /pnc/employees, /employee/dashboard, /employee/tasks, /manager/dashboard, /buddy/dashboard, /login
- All API hooks exist in apps/web/lib/hooks/

DO NOT recreate files that already exist. Only fix what is listed below.

YOUR TASK — Fix these 3 things in order:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TASK 1: Fix Design System — Neo-Brutalist (MOST IMPORTANT)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

The current codebase uses Swiss style (white bg, Inter font). Replace it completely with Neo-Brutalist style.

REPLACE apps/web/tailwind.config.ts with this EXACT content:

import type { Config } from 'tailwindcss'
const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#FFFDF5',
        neo: {
          cream: '#FFFDF5',
          black: '#000000',
          red: '#FF004F',
          yellow: '#FFDD00',
          violet: '#7C3AED',
          green: '#00C853',
          hover: '#FFF8E7',
        },
      },
      fontFamily: {
        sans: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        none: '0px', sm: '0px', DEFAULT: '0px', md: '0px',
        lg: '0px', xl: '0px', '2xl': '0px', '3xl': '0px', full: '0px',
      },
      boxShadow: {
        xs: '3px 3px 0 0 #000',
        sm: '4px 4px 0 0 #000',
        md: '8px 8px 0 0 #000',
        lg: '12px 12px 0 0 #000',
        xl: '16px 16px 0 0 #000',
        '2xl': '24px 24px 0 0 #000',
      },
    },
  },
  plugins: [],
}
export default config

REPLACE apps/web/app/globals.css with this EXACT content:

@import "tailwindcss";
@config "../tailwind.config.ts";

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  background-color: #FFFDF5;
  color: #0F172A;
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
  -webkit-font-smoothing: antialiased;
}

:focus-visible {
  outline: 4px solid #FFDD00;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}

REPLACE apps/web/app/layout.tsx with this EXACT content:

import type { Metadata } from 'next'
import { Providers } from './providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'NavGurukul Onboarding',
  description: 'Internal employee onboarding platform',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}

REPLACE apps/web/components/ui/Button.tsx with this EXACT content:

'use client'
import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'violet' | 'red' | 'yellow' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-neo-black text-neo-cream border-neo-black shadow-sm hover:-translate-y-1 hover:-translate-x-0.5 hover:shadow-md active:translate-y-0.5 active:translate-x-0.5 active:shadow-none',
  secondary: 'bg-neo-cream text-neo-black border-neo-black shadow-sm hover:-translate-y-1 hover:shadow-md active:shadow-none',
  violet: 'bg-neo-violet text-white border-neo-black shadow-sm hover:-translate-y-1 hover:shadow-md active:shadow-none',
  red: 'bg-neo-red text-white border-neo-black shadow-sm hover:-translate-y-1 hover:shadow-md active:shadow-none',
  yellow: 'bg-neo-yellow text-neo-black border-neo-black shadow-sm hover:-translate-y-1 hover:shadow-md active:shadow-none',
  ghost: 'bg-transparent text-neo-black border-neo-black hover:bg-neo-black hover:text-neo-cream',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-8 py-4 text-base',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, fullWidth, disabled, className, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 border-4 font-bold uppercase tracking-wider transition-all duration-100 ease-linear cursor-pointer',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant], sizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading && <span className="h-4 w-4 animate-spin border-2 border-current border-t-transparent inline-block" />}
      {children}
    </button>
  )
)
Button.displayName = 'Button'

REPLACE apps/web/components/ui/Card.tsx with this EXACT content:

import { cn } from '@/lib/utils'

export function Card({ className, children, interactive }: { className?: string; children: React.ReactNode; interactive?: boolean }) {
  return (
    <div className={cn(
      'border-4 border-neo-black bg-neo-cream shadow-md',
      interactive && 'cursor-pointer transition-all duration-100 ease-linear hover:-translate-y-1 hover:shadow-lg',
      className
    )}>
      {children}
    </div>
  )
}

export function CardHeader({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('border-b-4 border-neo-black px-6 py-4', className)}>{children}</div>
}

export function CardBody({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('p-6', className)}>{children}</div>
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h3 className={cn('text-sm font-bold uppercase tracking-widest', className)}>{children}</h3>
}

REPLACE apps/web/components/ui/Badge.tsx with this EXACT content:

import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'violet' | 'info'

const variants: Record<BadgeVariant, string> = {
  default: 'bg-neo-cream text-neo-black border-neo-black',
  success: 'bg-neo-green text-white border-neo-black',
  warning: 'bg-neo-yellow text-neo-black border-neo-black',
  error: 'bg-neo-red text-white border-neo-black',
  violet: 'bg-neo-violet text-white border-neo-black',
  info: 'bg-neo-black text-neo-cream border-neo-black',
}

export function Badge({ variant = 'default', className, children }: { variant?: BadgeVariant; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn(
      'inline-flex items-center border-2 px-2 py-0.5 text-[11px] font-bold uppercase tracking-widest shadow-xs',
      variants[variant], className
    )}>
      {children}
    </span>
  )
}

REPLACE apps/web/components/ui/Input.tsx with this EXACT content:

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
          <label htmlFor={inputId} className="text-xs font-bold uppercase tracking-widest text-neo-black">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'w-full border-4 border-neo-black bg-neo-cream px-4 py-3 text-sm font-semibold text-neo-black',
            'placeholder:text-neo-black/40',
            'focus:bg-neo-yellow focus:outline-none focus:shadow-sm',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'transition-all duration-100 ease-linear',
            error && 'border-neo-red bg-red-50',
            className,
          )}
          {...props}
        />
        {error && (
          <div className="border-2 border-neo-red bg-neo-red px-3 py-1.5">
            <p className="text-xs font-bold uppercase text-white">{error}</p>
          </div>
        )}
        {hint && !error && <p className="text-xs font-semibold text-neo-black/60">{hint}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'

REPLACE apps/web/components/layout/Sidebar.tsx with this EXACT content:

'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Users, CheckSquare, BarChart2, Settings } from 'lucide-react'

const navItems = [
  { href: '/pnc/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/pnc/employees', label: 'Employees', icon: Users },
  { href: '/pnc/tasks/review', label: 'Reviews', icon: CheckSquare },
  { href: '/pnc/reports', label: 'Reports', icon: BarChart2 },
  { href: '/pnc/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-60 flex-col border-r-4 border-neo-black bg-neo-cream">
      <div className="border-b-4 border-neo-black px-6 py-5">
        <span className="text-lg font-bold uppercase tracking-widest text-neo-black">NavGurukul</span>
        <p className="text-[10px] font-bold uppercase tracking-widest text-neo-black/50 mt-0.5">People & Culture</p>
      </div>
      <nav className="flex flex-col gap-1 p-3 flex-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 text-sm font-bold uppercase tracking-wider border-2 transition-all duration-100 ease-linear',
                active
                  ? 'border-neo-black bg-neo-yellow text-neo-black shadow-sm'
                  : 'border-transparent text-neo-black hover:border-neo-black hover:bg-neo-black hover:text-neo-cream'
              )}
            >
              <Icon size={16} strokeWidth={2.5} />
              {label}
            </Link>
          )
        })}
      </nav>
      <div className="border-t-4 border-neo-black p-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-neo-black/40">P&C Portal v1.0</p>
      </div>
    </aside>
  )
}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TASK 2: Fix Dashboard Stats Card
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

REPLACE apps/web/components/dashboard/StatCard.tsx with this EXACT content:

'use client'
import { cn } from '@/lib/utils'

type StatColor = 'violet' | 'green' | 'red' | 'yellow'

const colorMap: Record<StatColor, string> = {
  violet: 'bg-neo-violet text-white',
  green: 'bg-neo-green text-white',
  red: 'bg-neo-red text-white',
  yellow: 'bg-neo-yellow text-neo-black',
}

interface StatCardProps {
  title: string
  value?: number
  color: StatColor
  loading?: boolean
  onClick?: () => void
}

export function StatCard({ title, value, color, loading, onClick }: StatCardProps) {
  if (loading) {
    return (
      <div className="border-4 border-neo-black bg-neo-cream shadow-md animate-pulse h-36" />
    )
  }
  return (
    <div
      onClick={onClick}
      className={cn(
        'border-4 border-neo-black shadow-md transition-all duration-100 ease-linear p-6',
        onClick && 'cursor-pointer hover:-translate-y-1 hover:shadow-lg',
        colorMap[color],
      )}
    >
      <p className="text-7xl font-black leading-none">{value ?? '—'}</p>
      <p className="mt-3 text-xs font-bold uppercase tracking-widest opacity-80">{title}</p>
    </div>
  )
}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TASK 3: Fix Table Component
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

REPLACE apps/web/components/ui/Table.tsx with this EXACT content:

import { cn } from '@/lib/utils'

export function Table({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('border-4 border-neo-black overflow-hidden', className)}>
      <table className="w-full border-collapse">{children}</table>
    </div>
  )
}

export function TableHead({ children }: { children: React.ReactNode }) {
  return <thead className="bg-neo-black text-neo-cream">{children}</thead>
}

export function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody>{children}</tbody>
}

export function TableRow({ children, className, onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'border-b-2 border-neo-black bg-neo-cream transition-colors duration-100',
        onClick && 'cursor-pointer hover:bg-neo-hover',
        className,
      )}
    >
      {children}
    </tr>
  )
}

export function TableHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <th className={cn('px-4 py-3 text-left text-[11px] font-black uppercase tracking-widest', className)}>{children}</th>
}

export function TableCell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn('px-4 py-3 text-sm font-semibold', className)}>{children}</td>
}

AFTER completing all 3 tasks, run: pnpm --filter web build

Report any TypeScript or build errors you encounter.
Do NOT change any backend files.
Do NOT change any files in apps/api/.
Do NOT change lib/hooks/, lib/api.ts, lib/types.ts, or lib/utils.ts.