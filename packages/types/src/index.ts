// Enums (from PRD Section 8)

export const UserRole = {
  PNC: 'PNC',
  MANAGER: 'MANAGER',
  BUDDY: 'BUDDY',
  EMPLOYEE: 'EMPLOYEE',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const OnboardingStage = {
  PRE_BOARDING: 'PRE_BOARDING',
  JOINING_DAY: 'JOINING_DAY',
  WARM_ONBOARDING: 'WARM_ONBOARDING',
  INDUCTION_CHALLENGE: 'INDUCTION_CHALLENGE',
  COMPLETED: 'COMPLETED',
  ARCHIVED: 'ARCHIVED',
} as const;
export type OnboardingStage = (typeof OnboardingStage)[keyof typeof OnboardingStage];

export const EmployeeStatus = {
  ON_TRACK: 'ON_TRACK',
  AT_RISK: 'AT_RISK',
  DELAYED: 'DELAYED',
  BLOCKED: 'BLOCKED',
  ARCHIVED: 'ARCHIVED',
} as const;
export type EmployeeStatus = (typeof EmployeeStatus)[keyof typeof EmployeeStatus];

export const TaskStatus = {
  PENDING: 'PENDING',
  SUBMITTED: 'SUBMITTED',
  APPROVED: 'APPROVED',
  REVISION_REQUESTED: 'REVISION_REQUESTED',
} as const;
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export const ReviewType = {
  AUTO_COMPLETE: 'AUTO_COMPLETE',
  MANUAL_REVIEW: 'MANUAL_REVIEW',
  MANAGER_CONFIRMED: 'MANAGER_CONFIRMED',
  BUDDY_CONFIRMED: 'BUDDY_CONFIRMED',
} as const;
export type ReviewType = (typeof ReviewType)[keyof typeof ReviewType];

export const ApprovalGateType = {
  CREDENTIALS_EMAIL_DRAFT: 'CREDENTIALS_EMAIL_DRAFT',
  JOINING_DAY_CHECKLIST: 'JOINING_DAY_CHECKLIST',
  FINAL_ONBOARDING_SIGN_OFF: 'FINAL_ONBOARDING_SIGN_OFF',
} as const;
export type ApprovalGateType = (typeof ApprovalGateType)[keyof typeof ApprovalGateType];

export const SubmissionReviewStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REVISION_REQUESTED: 'REVISION_REQUESTED',
} as const;
export type SubmissionReviewStatus = (typeof SubmissionReviewStatus)[keyof typeof SubmissionReviewStatus];
