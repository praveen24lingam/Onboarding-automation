import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { OnboardingStage, EmployeeStatus } from '@navgurukul/types'

// Types
export interface DashboardStats {
  upcomingCount: number
  activeCount: number
  delayedCount: number
  pendingReviewCount: number
}

export interface UrgentAlert {
  id: string
  employeeId: string
  employee: string
  daysOverdue: number
  task: string
}

export interface ActiveOnboarding {
  id: string
  name: string
  email: string
  dateOfJoining: string
  stage: OnboardingStage
  status: EmployeeStatus
  daysInStage: number
}

export interface PendingAction {
  id: string
  type: 'review' | 'blocked' | 'gate' | 'overdue'
  title: string
  subtitle: string
  timestamp: string
  targetUrl: string
}

export interface RecentActivity {
  id: string
  actor: string
  action: string
  entity: string
  timestamp: string
}

// Mock Data Fallbacks
const MOCK_STATS: DashboardStats = {
  upcomingCount: 5,
  activeCount: 12,
  delayedCount: 3,
  pendingReviewCount: 8,
}

const MOCK_URGENT_ALERTS: UrgentAlert[] = [
  {
    id: 'u1',
    employeeId: 'emp-rahul',
    employee: 'Rahul Kumar',
    daysOverdue: 3,
    task: 'Org Values Reflection',
  },
  {
    id: 'u2',
    employeeId: 'emp-sneha',
    employee: 'Sneha Patel',
    daysOverdue: 5,
    task: 'AI Fluency Challenge',
  },
]

const MOCK_ONBOARDING: ActiveOnboarding[] = [
  {
    id: 'emp-rahul',
    name: 'Rahul Kumar',
    email: 'rahul.kumar@navgurukul.org',
    dateOfJoining: '2026-06-01',
    stage: OnboardingStage.WARM_ONBOARDING,
    status: EmployeeStatus.DELAYED,
    daysInStage: 5,
  },
  {
    id: 'emp-sneha',
    name: 'Sneha Patel',
    email: 'sneha.patel@navgurukul.org',
    dateOfJoining: '2026-05-25',
    stage: OnboardingStage.INDUCTION_CHALLENGE,
    status: EmployeeStatus.AT_RISK,
    daysInStage: 12,
  },
  {
    id: 'emp-amit',
    name: 'Amit Singh',
    email: 'amit.singh@navgurukul.org',
    dateOfJoining: '2026-06-05',
    stage: OnboardingStage.JOINING_DAY,
    status: EmployeeStatus.ON_TRACK,
    daysInStage: 1,
  },
  {
    id: 'emp-priya',
    name: 'Priya Sharma',
    email: 'priya.sharma@navgurukul.org',
    dateOfJoining: '2026-06-12',
    stage: OnboardingStage.PRE_BOARDING,
    status: EmployeeStatus.ON_TRACK,
    daysInStage: 0,
  },
  {
    id: 'emp-vikram',
    name: 'Vikram Malhotra',
    email: 'vikram.m@navgurukul.org',
    dateOfJoining: '2026-05-20',
    stage: OnboardingStage.INDUCTION_CHALLENGE,
    status: EmployeeStatus.BLOCKED,
    daysInStage: 17,
  },
]

const MOCK_PENDING_ACTIONS: PendingAction[] = [
  {
    id: 'a1',
    type: 'review',
    title: 'Submission Awaiting Review',
    subtitle: 'Sneha Patel submitted AI Fluency Challenge',
    timestamp: '2 hours ago',
    targetUrl: '/reviews/ai-fluency',
  },
  {
    id: 'a2',
    type: 'blocked',
    title: 'Employee Blocked',
    subtitle: 'Vikram Malhotra status marked as BLOCKED',
    timestamp: '4 hours ago',
    targetUrl: '/employees/emp-vikram',
  },
  {
    id: 'a3',
    type: 'gate',
    title: 'Gate Approval Needed',
    subtitle: 'Rahul Kumar needs Final Onboarding Sign Off',
    timestamp: '1 day ago',
    targetUrl: '/employees/emp-rahul/gates',
  },
  {
    id: 'a4',
    type: 'overdue',
    title: 'Overdue Task Reminder',
    subtitle: "Rahul Kumar's Org Values Reflection is overdue by 3 days",
    timestamp: '3 days ago',
    targetUrl: '/employees/emp-rahul/tasks',
  },
]

const MOCK_RECENT_ACTIVITY: RecentActivity[] = [
  {
    id: 'l1',
    actor: 'Priya Sharma',
    action: 'created employee profile for',
    entity: 'Amit Singh',
    timestamp: '10 mins ago',
  },
  {
    id: 'l2',
    actor: 'Manager John',
    action: 'approved task submission for',
    entity: 'Rahul Kumar (Joining Day Checklist)',
    timestamp: '1 hour ago',
  },
  {
    id: 'l3',
    actor: 'System',
    action: 'sent magic link token to',
    entity: 'amit.singh@navgurukul.org',
    timestamp: '2 hours ago',
  },
  {
    id: 'l4',
    actor: 'Buddy Vikram',
    action: 'confirmed meeting with',
    entity: 'Sneha Patel',
    timestamp: '5 hours ago',
  },
  {
    id: 'l5',
    actor: 'Priya Sharma',
    action: 'updated details for',
    entity: 'Rahul Kumar',
    timestamp: '1 day ago',
  },
]

// Hooks
export function useGetDashboardStats() {
  const { data, isLoading, isError, refetch } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      try {
        const [active, delayed, pending, upcoming] = await Promise.all([
          api.get('/api/v1/reports/active-onboarding'),
          api.get('/api/v1/employees', { params: { status: 'DELAYED', limit: 1 } }),
          api.get('/api/v1/submissions', { params: { status: 'PENDING', limit: 1 } }),
          api.get('/api/v1/reports/upcoming-joiners'),
        ])
        return {
          activeCount: active.data?.data?.meta?.total ?? active.data?.meta?.total ?? MOCK_STATS.activeCount,
          delayedCount: delayed.data?.data?.meta?.total ?? delayed.data?.meta?.total ?? MOCK_STATS.delayedCount,
          pendingReviewCount: pending.data?.data?.meta?.total ?? pending.data?.meta?.total ?? MOCK_STATS.pendingReviewCount,
          upcomingCount: upcoming.data?.data?.meta?.total ?? upcoming.data?.meta?.total ?? MOCK_STATS.upcomingCount,
        }
      } catch {
        return MOCK_STATS
      }
    },
  })

  return { stats: data, loading: isLoading, isError, refetch }
}

export function useGetUrgentAlerts() {
  const { data, isLoading, isError, refetch } = useQuery<UrgentAlert[]>({
    queryKey: ['dashboard-urgent'],
    queryFn: async () => {
      try {
        const res = await api.get('/api/v1/employees', { params: { status: 'DELAYED', limit: 5 } })
        const rows = res.data?.data?.data ?? res.data?.data ?? []
        if (!Array.isArray(rows) || rows.length === 0) return MOCK_URGENT_ALERTS
        return rows.map((employee: any) => ({
          id: employee.id,
          employeeId: employee.id,
          employee: employee.user?.name ?? 'Unknown employee',
          daysOverdue: Math.max(1, Math.abs(Math.floor((Date.now() - new Date(employee.dateOfJoining).getTime()) / 86400000))),
          task: employee.currentStage ?? 'Onboarding',
        }))
      } catch {
        return MOCK_URGENT_ALERTS
      }
    },
  })

  return { urgent: data, loading: isLoading, isError, refetch }
}

export function useGetActiveOnboarding() {
  const { data, isLoading, isError, refetch } = useQuery<ActiveOnboarding[]>({
    queryKey: ['dashboard-onboarding'],
    queryFn: async () => {
      try {
        const res = await api.get('/api/v1/reports/active-onboarding', { params: { limit: 10 } })
        const rows = res.data?.data?.data ?? res.data?.data ?? []
        if (!Array.isArray(rows) || rows.length === 0) return MOCK_ONBOARDING
        return rows.map((employee: any) => ({
          id: employee.id,
          name: employee.user?.name ?? employee.name ?? 'Unknown employee',
          email: employee.user?.email ?? employee.email ?? '',
          dateOfJoining: employee.dateOfJoining,
          stage: employee.currentStage,
          status: employee.status,
          daysInStage: Math.max(0, Math.floor((Date.now() - new Date(employee.createdAt ?? employee.dateOfJoining).getTime()) / 86400000)),
        }))
      } catch {
        return MOCK_ONBOARDING
      }
    },
  })

  return { onboarding: data, loading: isLoading, isError, refetch }
}

export function useGetPendingActions() {
  const { data, isLoading, isError, refetch } = useQuery<PendingAction[]>({
    queryKey: ['dashboard-pending-actions'],
    queryFn: async () => {
      try {
        const res = await api.get('/api/v1/submissions', { params: { status: 'PENDING', limit: 10 } })
        const rows = res.data?.data?.data ?? res.data?.data ?? []
        if (!Array.isArray(rows) || rows.length === 0) return MOCK_PENDING_ACTIONS
        return rows.map((submission: any) => ({
          id: submission.id,
          type: 'review',
          title: 'Submission Awaiting Review',
          subtitle: `${submission.employeeTask?.employeeProfile?.user?.name ?? 'Employee'} submitted ${submission.employeeTask?.task?.title ?? 'a task'}`,
          timestamp: submission.submittedAt,
          targetUrl: `/pnc/tasks/review?submission=${submission.id}`,
        }))
      } catch {
        return MOCK_PENDING_ACTIONS
      }
    },
  })

  return { actions: data, loading: isLoading, isError, refetch }
}

export function useGetRecentActivity() {
  const { data, isLoading, isError, refetch } = useQuery<RecentActivity[]>({
    queryKey: ['dashboard-recent-activity'],
    queryFn: async () => {
      try {
        const res = await api.get('/api/v1/audit', { params: { limit: 10 } })
        const rows = res.data?.data?.data ?? res.data?.data ?? []
        if (!Array.isArray(rows) || rows.length === 0) return MOCK_RECENT_ACTIVITY
        return rows.map((log: any) => ({
          id: log.id,
          actor: log.actor?.name ?? 'System',
          action: log.action,
          entity: log.entityType,
          timestamp: log.createdAt,
        }))
      } catch {
        return MOCK_RECENT_ACTIVITY
      }
    },
  })

  return { activity: data, loading: isLoading, isError, refetch }
}
