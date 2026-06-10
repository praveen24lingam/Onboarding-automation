'use client'

import { LoadingSkeleton, LoadingSkeletonGroup } from '@/components/ui/LoadingSkeleton'
import { useGetRecentActivity } from '@/hooks/useDashboard'

export function RecentActivityFeed() {
  const { activity, loading } = useGetRecentActivity()

  if (loading) {
    return (
      <div className="bg-swiss-white border-4 border-swiss-black p-6 shadow-md space-y-4">
        <h3 className="text-xl font-black uppercase text-swiss-black border-none pb-0">
          Recent Activity
        </h3>
        <LoadingSkeletonGroup>
          <LoadingSkeleton variant="text" lines={4} />
        </LoadingSkeletonGroup>
      </div>
    )
  }

  return (
    <div className="bg-swiss-white border-4 border-swiss-black p-6 shadow-md space-y-4 select-none">
      <div className="border-b-2 border-swiss-black pb-2">
        <h3 className="text-xl font-black uppercase text-swiss-black leading-none border-none">
          Recent Activity
        </h3>
      </div>

      {!activity || activity.length === 0 ? (
        <p className="text-sm font-bold uppercase text-swiss-black/50 py-4 text-center">
          No recent activity logs.
        </p>
      ) : (
        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
          {activity.map((act) => (
            <div
              key={act.id}
              className="text-xs font-semibold text-swiss-black/90 border-b border-swiss-black/10 pb-3 last:border-0 last:pb-0"
            >
              <div className="flex justify-between items-start gap-2 mb-1">
                <span className="font-extrabold uppercase text-swiss-black text-[10px] bg-swiss-muted px-1.5 py-0.5 border border-swiss-black/10">
                  {act.actor}
                </span>
                <span className="text-[10px] text-swiss-black/45 font-medium whitespace-nowrap">
                  {act.timestamp}
                </span>
              </div>
              <p className="leading-relaxed text-swiss-black/85">
                {act.action} <span className="font-bold text-swiss-black">{act.entity}</span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
