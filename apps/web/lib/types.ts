import { UserRole, OnboardingStage, EmployeeStatus, TaskStatus, ReviewType } from '@navgurukul/types'
export * from '@navgurukul/types'

export interface ApiSuccessResponse<T> {
  success: true
  data: T
  meta?: { page: number; total: number; limit: number }
}

export interface ApiErrorResponse {
  success: false
  error: { code: string; message: string; details?: Array<{ field: string; message: string }> }
}

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  createdAt: string
}

export interface OnboardingJourney {
  id: string
  startedAt: string
  completedAt?: string
  archivedAt?: string
  targetCompletionDate?: string
}

export interface EmployeeProfile {
  id: string
  userId: string
  user: User
  dateOfJoining: string
  department?: string
  designation?: string
  managerId?: string
  buddyId?: string
  manager?: User
  buddy?: User
  currentStage: OnboardingStage
  status: EmployeeStatus
  journey?: OnboardingJourney
  personalDetails?: {
    phone?: string
    personalEmail?: string
    address?: string
    emergencyContactName?: string
    emergencyContactPhone?: string
    bankAccountNumber?: string
    bankIfsc?: string
    profilePhotoUrl?: string
  }
}

export interface Task {
  id: string
  slug: string
  title: string
  description: string
  stage: OnboardingStage
  sequenceOrder: number
  reviewType: ReviewType
  submissionType: string
  dueDaysFromStageStart: number
  isMandatory: boolean
  isActive: boolean
}

export interface Submission {
  id: string
  employeeTaskId: string
  version: number
  isActive: boolean
  reflectionText?: string
  fileUrl?: string
  linkUrl?: string
  reviewStatus: string
  reviewer?: User
  reviewedAt?: string
  reviewerNotes?: string
  submittedAt: string
}

export interface EmployeeTask {
  id: string
  employeeProfileId: string
  task: Task
  status: TaskStatus
  dueDate: string
  stageStartedAt: string
  completedAt?: string
  submissions: Submission[]
}

export interface Notification {
  id: string
  type: string
  title: string
  body?: string
  isRead: boolean
  relatedEntityType?: string
  relatedEntityId?: string
  createdAt: string
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: { page: number; total: number; limit: number }
}
