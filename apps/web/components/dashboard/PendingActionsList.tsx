'use client'

import Link from 'next/link'
import { LoadingSkeleton, LoadingSkeletonGroup } from '@/components/ui/LoadingSkeleton'
import { useGetPendingActions } from '@/hooks/useDashboard'

const iconMap = {
  review: '📝',
  blocked: '🛑',
  gate: '🔑',
  overdue: '⏰',
}

const borderMap = {
  review: 'border-l-violet-600',
  blocked: 'border-l-swiss-black',
  gate: 'border-l-orange-500',
  overdue: 'border-l-swiss-accent',
}

export function PendingActionsList() {
  const { actions, loading } = useGetPendingActions()

  if (loading) {
    return (
      <div className="bg-swiss-white border-4 border-swiss-black p-6 shadow-md space-y-4">
        <h3 className="text-xl font-black uppercase text-swiss-black border-none pb-0">
          Pending Actions
        </h3>
        <LoadingSkeletonGroup>
          <LoadingSkeleton variant="text" lines={2} />
          <LoadingSkeleton variant="text" lines={2} />
          <LoadingSkeleton variant="text" lines={2} />
        </LoadingSkeletonGroup>
      </div>
    )
  }

  return (
    <div className="bg-swiss-white border-4 border-swiss-black p-6 shadow-md space-y-4 select-none">
      <div className="flex justify-between items-center border-b-2 border-swiss-black pb-2">
        <h3 className="text-xl font-black uppercase text-swiss-black leading-none border-none">
          Pending Actions
        </h3>
        {actions && actions.length > 0 && (
          <span className="bg-swiss-black text-swiss-white text-xs font-black px-2 py-0.5">
            {actions.length}
          </span>
        )}
      </div>

      {!actions || actions.length === 0 ? (
        <p className="text-sm font-bold uppercase text-swiss-black/50 py-4 text-center">
          All caught up! No pending actions.
        </p>
      ) : (
        <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
          {actions.map((action) => (
            <Link
              key={action.id}
              href={action.targetUrl}
              className={`block border-2 border-swiss-black border-l-8 ${
                borderMap[action.type]
              } p-4 bg-swiss-white transition-all duration-150 hover:-translate-x-1 hover:shadow-md group`}
            >
              <div className="flex gap-3 items-start">
                <span className="text-lg" role="img" aria-label={action.type}>
                  {iconMap[action.type]}
                </span>
                <div className="space-y-1 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase text-swiss-black tracking-wider">
                      {action.title}
                    </span>
                    <span className="text-[10px] font-medium text-swiss-black/40 whitespace-nowrap">
                      {action.timestamp}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-swiss-black/80 leading-snug group-hover:text-swiss-accent group-hover:underline">
                    {action.subtitle}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
