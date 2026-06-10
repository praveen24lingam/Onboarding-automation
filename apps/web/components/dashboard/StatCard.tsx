'use client'
import { cn } from '@/lib/utils'
import { TrendingUp } from 'lucide-react'

type StatColor = 'violet' | 'green' | 'red' | 'amber' | 'yellow'

const colorMap: Record<StatColor, { bg: string; text: string; badge: string }> = {
  violet: { bg: 'bg-indigo-50',  text: 'text-indigo-600', badge: 'bg-indigo-100 text-indigo-700' },
  green:  { bg: 'bg-emerald-50', text: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
  red:    { bg: 'bg-red-50',     text: 'text-red-600',     badge: 'bg-red-100 text-red-700' },
  amber:  { bg: 'bg-amber-50',   text: 'text-amber-600',   badge: 'bg-amber-100 text-amber-700' },
  yellow: { bg: 'bg-amber-50',   text: 'text-amber-600',   badge: 'bg-amber-100 text-amber-700' },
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
