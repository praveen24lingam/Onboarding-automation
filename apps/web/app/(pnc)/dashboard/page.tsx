'use client'

import { StatCard } from '@/components/dashboard/StatCard'
import { UrgentAlertPanel } from '@/components/dashboard/UrgentAlertPanel'
import { ActiveOnboardingTable } from '@/components/dashboard/ActiveOnboardingTable'
import { PendingActionsList } from '@/components/dashboard/PendingActionsList'
import { RecentActivityFeed } from '@/components/dashboard/RecentActivityFeed'
import {
  useGetDashboardStats,
  useGetUrgentAlerts,
  useGetActiveOnboarding,
} from '@/hooks/useDashboard'

export default function DashboardPage() {
  const { stats, loading: statsLoading } = useGetDashboardStats()
  const { urgent, loading: urgentLoading } = useGetUrgentAlerts()
  const { onboarding, loading: onboardingLoading } = useGetActiveOnboarding()

  return (
    <div className="space-y-8 p-6 md:p-12 min-h-screen bg-swiss-white swiss-grid-pattern">
      {/* Page Title */}
      <div className="border-b-4 border-swiss-black pb-4">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight text-swiss-black leading-none">
          Dashboard
        </h1>
        <p className="text-xs md:text-sm font-extrabold uppercase text-swiss-black/60 tracking-widest mt-2">
          P&C Command Center
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Upcoming Joiners"
          value={stats?.upcomingCount}
          color="violet"
          loading={statsLoading}
        />
        <StatCard
          title="Active Journeys"
          value={stats?.activeCount}
          color="green"
          loading={statsLoading}
        />
        <StatCard
          title="Delayed"
          value={stats?.delayedCount}
          color="red"
          loading={statsLoading}
        />
        <StatCard
          title="Pending Reviews"
          value={stats?.pendingReviewCount}
          color="orange"
          loading={statsLoading}
        />
      </div>

      {/* Urgent Alerts Panel */}
      {urgent && urgent.length > 0 && (
        <div className="w-full">
          <UrgentAlertPanel data={urgent} />
        </div>
      )}

      {/* Layout Grid for Tables, Feed, and Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Left Section: Active Onboarding List */}
        <div className="xl:col-span-2 space-y-8">
          <ActiveOnboardingTable data={onboarding} loading={onboardingLoading} />
        </div>

        {/* Right Section: Pending Actions & Activity Feed */}
        <div className="space-y-8">
          <PendingActionsList />
          <RecentActivityFeed />
        </div>
      </div>
    </div>
  )
}
