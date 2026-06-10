import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value?: number
  color: 'violet' | 'green' | 'red' | 'orange'
  loading?: boolean
  onClick?: () => void
}

const colorMap = {
  violet: 'bg-violet-600',
  green: 'bg-emerald-600',
  red: 'bg-swiss-accent',
  orange: 'bg-orange-500',
}

export function StatCard({ title, value, color, loading = false, onClick }: StatCardProps) {
  if (loading) {
    return (
      <div className="border-4 border-swiss-black bg-swiss-white p-6 shadow-md h-[180px] flex flex-col justify-between">
        <LoadingSkeleton variant="title" className="w-1/3" />
        <LoadingSkeleton variant="text" className="w-2/3 h-12 mt-4" />
      </div>
    )
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        'border-4 border-swiss-black bg-swiss-white p-6 relative flex flex-col justify-between select-none min-h-[180px]',
        'transition-all duration-200 ease-out',
        onClick ? 'cursor-pointer hover:-translate-y-1 hover:shadow-lg' : 'shadow-md',
      )}
    >
      {/* Top Accent Strip */}
      <div className={cn('absolute top-0 left-0 right-0 h-2 border-b-2 border-swiss-black', colorMap[color])} />

      {/* Value */}
      <div className="text-6xl md:text-7xl lg:text-8xl font-black text-swiss-black mt-2 tracking-tighter leading-none">
        {value ?? 0}
      </div>

      {/* Title */}
      <div className="text-xs md:text-sm font-extrabold uppercase text-swiss-black tracking-wider border-t-2 border-swiss-black/10 pt-2 mt-4">
        {title}
      </div>
    </div>
  )
}
