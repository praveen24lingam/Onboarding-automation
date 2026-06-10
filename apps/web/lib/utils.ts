import { EmployeeStatus, OnboardingStage, EmployeeTask } from './types'

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(dateString))
}

export function formatRelativeTime(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime()
  const hours = Math.floor(diff / 3600000)
  if (hours < 1) return 'just now'
  if (hours < 24) return `${hours} hours ago`
  return `${Math.floor(hours / 24)} days ago`
}

export function daysFromNow(dateString: string): number {
  return Math.floor((new Date(dateString).getTime() - Date.now()) / 86400000)
}

export function getStatusColor(status: EmployeeStatus): string {
  return {
    [EmployeeStatus.ON_TRACK]: 'text-green-700',
    [EmployeeStatus.AT_RISK]: 'text-yellow-700',
    [EmployeeStatus.DELAYED]: 'text-red-700',
    [EmployeeStatus.BLOCKED]: 'text-swiss-accent',
    [EmployeeStatus.ARCHIVED]: 'text-gray-500',
  }[status]
}

export function getStageName(stage: OnboardingStage): string {
  return stage.replace(/_/g, ' ')
}

export function calculateProgress(tasks: EmployeeTask[]): number {
  if (!tasks.length) return 0
  const approved = tasks.filter((task) => task.status === 'APPROVED').length
  return Math.round((approved / tasks.length) * 100)
}

export function isOverdue(dueDate: string): boolean {
  return new Date(dueDate).getTime() < Date.now()
}

export function getDaysUntilDue(dueDate: string): number {
  return Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000)
}
