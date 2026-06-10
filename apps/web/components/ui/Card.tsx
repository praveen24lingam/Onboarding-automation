'use client'

import { cn } from '@/lib/utils'

export function Card({ className, children, shadow }: { className?: string; children: React.ReactNode; shadow?: 'sm' | 'md' | 'lg' }) {
  const shadowClass = shadow === 'lg' ? 'shadow-lg' : shadow === 'sm' ? 'shadow-sm' : 'shadow-md'
  return <div className={cn('border-4 border-swiss-black bg-white', shadowClass, className)}>{children}</div>
}

export function CardHeader({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('border-b-4 border-swiss-black px-6 py-4 font-black uppercase tracking-widest', className)}>{children}</div>
}

export function CardBody({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('p-6', className)}>{children}</div>
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-black uppercase tracking-widest">{children}</h2>
}
