# NavGurukul Employee Onboarding Platform — AI Build PRD

**Version:** 1.0 | **Status:** Approved for Development | **Audience:** AI Coding Assistants, Developers

---

## TABLE OF CONTENTS

1. [Product Overview](#1-product-overview)
2. [User Roles & Permissions](#2-user-roles--permissions)
3. [Functional Requirements](#3-functional-requirements)
4. [UI/UX Design System](#4-uiux-design-system)
5. [Tech Stack](#5-tech-stack)
6. [Database Schema](#6-database-schema)
7. [Project Structure](#7-project-structure)
8. [Shared Types & Enums](#8-shared-types--enums)
9. [Build Order & Component Prompts](#9-build-order--component-prompts)
10. [Debug Prompts](#10-debug-prompts)
11. [Deployment Guide](#11-deployment-guide)

---

## 1. PRODUCT OVERVIEW

### What We Are Building
An internal employee onboarding operating system for NavGurukul that replaces Notion tracking, manual emails, and spreadsheet coordination with a structured, role-based web platform.

### Problem Being Solved
- Onboarding is managed via Notion + manual emails + spreadsheets
- No central visibility into employee progress
- P&C spends excessive time following up manually
- Employees don't know their next action
- Managers and Buddies have zero visibility

### Who Uses This
| Role | What They Do |
|------|-------------|
| P&C (People & Culture) | Adds employees, monitors all journeys, reviews submissions, approves stages |
| Employee | Completes onboarding tasks, submits work, tracks their progress |
| Manager | Views direct reports' onboarding progress (read-only) |
| Buddy | Views assigned employees' onboarding progress (read-only) |

### Success Metrics
- Zero manual follow-up emails needed for task reminders
- P&C can see all delayed onboardings in < 5 seconds
- Employees know their next action within 5 seconds of login
- Zero onboarding data lost

### Onboarding Stages (In Order)
```
PRE_BOARDING → JOINING_DAY → WARM_ONBOARDING → INDUCTION_CHALLENGE → COMPLETED
ARCHIVED (special — deactivated employee)
```

---

## 2. USER ROLES & PERMISSIONS

### Role Codes (Use Exactly These)
```
PNC       — People & Culture operator
MANAGER   — Direct manager of employee
BUDDY     — Onboarding buddy assigned to employee
EMPLOYEE  — The new hire
```

### Access Control Matrix

| Resource | PNC | MANAGER | BUDDY | EMPLOYEE |
|----------|-----|---------|-------|----------|
| All employees | READ/WRITE | Own team only (READ) | Assigned only (READ) | Own profile (READ/WRITE) |
| All journeys | READ/WRITE | Own team only (READ) | Assigned only (READ) | Own journey (READ) |
| All tasks | READ/WRITE | Own team (READ) | Assigned (READ) | Own tasks (READ/WRITE) |
| Submissions | READ/WRITE/REVIEW | READ | READ | Own (WRITE) |
| Approval gates | READ/WRITE | — | — | — |
| Reports | FULL | — | — | — |
| User management | FULL | — | — | — |
| Audit logs | READ | — | — | — |

### Authorization Rules (Backend — Always Enforce)
```typescript
// This check must run on every employee-scoped API call
private assertScope(employee: EmployeeProfile, actor: JwtUser): void {
  if (actor.role === 'PNC') return;
  if (actor.role === 'MANAGER' && employee.manager_id === actor.sub) return;
  if (actor.role === 'BUDDY' && employee.buddy_id === actor.sub) return;
  if (actor.role === 'EMPLOYEE' && employee.user_id === actor.sub) return;
  throw new ForbiddenException();
}
```

---

## 3. FUNCTIONAL REQUIREMENTS

### Module 1: Authentication
- Google Workspace OAuth 2.0 — primary login for all NavGurukul staff
- Magic Links — for pre-joining employees (no Google account yet)
  - Token: 128-char cryptographically secure random
  - TTL: 72 hours
  - Single-use (mark consumed after first use)
- JWT access token TTL: 15 minutes
- Refresh token TTL: 8 hours (EMPLOYEE/MANAGER/BUDDY), 12 hours (PNC)
- Refresh token storage: HTTP-only, Secure, SameSite=Strict cookie
- NO password storage. NO bcrypt. Google OAuth only for staff.

### Module 2: Employee Management
- P&C creates employee record with: name, personal email, work email, department, designation, date_of_joining, manager, buddy
- Auto-creates: onboarding_journey + employee_tasks for all active tasks in first stage
- Edit employee details, reassign manager/buddy (history retained)
- Deactivate employee (soft delete, journey archived)
- Status badges: ON_TRACK / AT_RISK / DELAYED / BLOCKED / ARCHIVED

### Module 3: Onboarding Journey Engine
- Auto-creates journey when employee is created
- Stage advancement: auto-triggers when ALL mandatory tasks in current stage are APPROVED
- Exception: COMPLETED stage requires explicit PNC sign-off (FINAL_ONBOARDING_SIGN_OFF gate)
- PNC can manually advance any stage (mandatory reason note, audit logged)
- No other role can change stage

**Stage Transition Logic:**
```
1. Last task in stage moves to APPROVED
2. Check: are all mandatory tasks in this stage APPROVED?
3. Check: is there an approval gate for this stage transition? If yes, is it APPROVED?
4. If both pass → advance to next stage
5. If gate exists but not approved → status becomes BLOCKED, notify PNC
```

**Deadline Calculation:**
```
PRE_BOARDING stage starts: date_of_joining - 3 days
JOINING_DAY stage starts: date_of_joining
All subsequent stages start: when previous stage completes
due_date = stage_started_at + task.due_days_from_stage_start
```

**Escalation Timeline:**
```
Day 0 (due date passed, task still PENDING): email + in-app reminder to employee
Day +3: escalation email to manager and buddy
Day +5: alert appears on PNC dashboard
```

### Module 4: Task Management
**Default Task Catalog:**
| Slug | Title | Stage | Review Type | Due Days |
|------|-------|-------|-------------|----------|
| joining-day-checklist | Joining Day Checklist | JOINING_DAY | AUTO_COMPLETE | 1 |
| manager-connect | Manager Connect Meeting | JOINING_DAY | MANAGER_CONFIRMED | 2 |
| org-values | Org Values Reflection | WARM_ONBOARDING | MANUAL_REVIEW | 5 |
| process-principles | Process Principles | WARM_ONBOARDING | MANUAL_REVIEW | 5 |
| buddy-connect | Buddy Connect Meeting | WARM_ONBOARDING | BUDDY_CONFIRMED | 3 |
| alumni-conversations | Alumni Conversations | WARM_ONBOARDING | AUTO_COMPLETE | 7 |
| org-verticals | Org Verticals Overview | WARM_ONBOARDING | AUTO_COMPLETE | 7 |
| ai-fluency | AI Fluency Challenge | INDUCTION_CHALLENGE | MANUAL_REVIEW | 10 |
| campus-visit | Campus Visit | INDUCTION_CHALLENGE | MANUAL_REVIEW | 14 |

**Review Types:**
- `AUTO_COMPLETE` — submitting = immediate approval, no human review
- `MANUAL_REVIEW` — PNC must review and approve/request revision
- `MANAGER_CONFIRMED` — manager marks as done
- `BUDDY_CONFIRMED` — buddy marks as done

### Module 5: Submission Management
- Submission formats: TEXT (textarea), FILE (PDF/DOC/DOCX/PNG/JPG/MP4, max 50MB), LINK (URL), NONE (for confirmation tasks)
- At least one of reflection_text, file_url, or link_url must be non-null (enforce in service layer, NOT database)
- Multiple submissions per task allowed (revision flow). Never add UNIQUE constraint on employee_task_id in submissions
- Revision flow: PNC requests revision → employee resubmits → previous submission preserved in history
- File uploads: pre-signed PUT URL pattern (client uploads directly to Cloudflare R2, backend never handles bytes)

### Module 6: Approval Gates
Three gates exist in the system:
| Gate | Trigger | Who Approves |
|------|---------|-------------|
| CREDENTIALS_EMAIL_DRAFT | Employee created (PRE_BOARDING) | PNC |
| JOINING_DAY_CHECKLIST | Joining Day starts | PNC |
| FINAL_ONBOARDING_SIGN_OFF | All induction tasks approved | PNC |

### Module 7: Notifications
All notifications are sent via BullMQ worker — NEVER directly from API handlers.

**Email notifications (SendGrid):**
- Employee: task assigned, task due soon, task approved/revision requested, stage advanced
- Manager: employee assigned to them, employee overdue (+3 days)
- Buddy: employee assigned to them, employee overdue (+3 days)
- PNC: submission pending review, employee blocked

**In-app notifications:**
- Bell icon with unread count
- Notification panel with dismiss/mark-all-read

### Module 8: Dashboards

**P&C Dashboard (`/pnc/dashboard`):**
- Stat cards: Upcoming Joiners, Active Journeys, Delayed, Pending Reviews
- Urgent alert panel (red, full-width) if any employee is DELAYED
- Active onboarding table: filterable by stage/status
- Pending actions list
- Recent activity feed

**Employee Dashboard (`/employee/dashboard`):**
- Welcome message with name
- Progress bar (% complete)
- Next Step card (first PENDING task in current stage)
- Pending tasks count, days remaining
- Manager and buddy contact cards

**Manager Dashboard (`/manager/dashboard`):**
- Team onboarding overview cards (one per direct report)
- Progress %, stage, status indicator per employee

**Buddy Dashboard (`/buddy/dashboard`):**
- Same card layout as manager
- "Needs help" indicator if any assigned employee has overdue tasks

### Module 9: Reports (P&C only)
- Active Onboarding Report
- Completion Report
- Delay Report
- Upcoming Joiners Report

### Module 10: Settings (P&C only)
- User management: create/deactivate PNC/Manager/Buddy users
- Notification settings
- System health: Dead Letter Queue viewer for failed background jobs

---

## 4. UI/UX DESIGN SYSTEM

### Design Language: Neo-Brutalist
Bold, editorial, high-contrast. No soft gradients. No rounded corners. Every element feels physical and deliberate.

### The Six Laws (Never Violate)
1. Background: `#FFFDF5` (cream) — never white, never gray
2. Borders: `4px solid #000` on all cards, panels, inputs, buttons
3. Shadows: `8px 8px 0 0 #000` — zero blur, ever
4. Corners: `border-radius: 0` — no rounded-md, no rounded-lg
5. Typography: `font-weight: 700–900`, `text-transform: uppercase`
6. Accents: Red `#FF004F`, Yellow `#FFDD00`, Violet `#7C3AED`, Green `#00C853`

### Color Palette
```css
--bg-primary:     #FFFDF5   /* ALL backgrounds */
--bg-card-hover:  #FFF8E7
--border:         #000000
--border-width:   4px
--accent-red:     #FF004F   /* error, urgent */
--accent-yellow:  #FFDD00   /* warning, focus state */
--accent-violet:  #7C3AED   /* primary, active state */
--accent-green:   #00C853   /* completed, approved */
--text-primary:   #0F172A
--text-muted:     #64748B   /* still min 700 weight */
--text-inverted:  #FFFDF5
```

### Shadows
```css
--shadow-xs:  3px 3px 0 0 #000     /* badges */
--shadow-sm:  4px 4px 0 0 #000     /* buttons, inputs */
--shadow-md:  8px 8px 0 0 #000     /* standard cards */
--shadow-lg:  12px 12px 0 0 #000   /* active cards, dropdowns */
--shadow-xl:  16px 16px 0 0 #000   /* modals, urgent panels */
```

### Typography
```css
--font-sans: 'Space Grotesk', sans-serif;
--font-mono: 'JetBrains Mono', monospace;

H1 (Page Title):   24–36px, 900 weight, UPPERCASE, tracking 0.06em
H2 (Section):      18px, 900 weight, UPPERCASE, bottom border 4px #000
H3 (Card Title):   15px, 900 weight, UPPERCASE
Body:              14px, 600 weight minimum
Labels/Badges:     11px, 800 weight, UPPERCASE, tracking 0.05em
```

### Tailwind Config Overrides (Required)
```javascript
// tailwind.config.ts
theme: {
  extend: {
    colors: {
      background: '#FFFDF5',
      neo: {
        cream: '#FFFDF5',
        black: '#000000',
        red: '#FF004F',
        yellow: '#FFDD00',
        violet: '#7C3AED',
        green: '#00C853',
      }
    },
    borderRadius: {
      none: '0px', sm: '0px', DEFAULT: '0px', md: '0px',
      lg: '0px', xl: '0px', '2xl': '0px', '3xl': '0px', full: '0px',
    },
    boxShadow: {
      xs: '3px 3px 0 0 #000',
      sm: '4px 4px 0 0 #000',
      md: '8px 8px 0 0 #000',
      lg: '12px 12px 0 0 #000',
      xl: '16px 16px 0 0 #000',
      '2xl': '24px 24px 0 0 #000',
    },
    fontFamily: {
      sans: ['Space Grotesk', 'sans-serif'],
      mono: ['JetBrains Mono', 'monospace'],
    }
  }
}
```

### Component Specs

**Buttons (`.nb-btn`):**
- Base: bg `#FFFDF5`, border `4px solid #000`, radius `0`, font 13px 800 UPPERCASE, shadow `4px 4px 0 0 #000`
- Hover: `translateY(-4px) translateX(-2px)`, shadow `8px 8px 0 0 #000`
- Active: `translateY(2px) translateX(2px)`, shadow collapses to `0px`
- Primary (Violet): `bg-[#7C3AED] text-white`
- Urgent (Red): `bg-[#FF004F] text-white`
- Warning (Yellow): `bg-[#FFDD00] text-black`
- Ghost: `bg-transparent border-4 border-black`

**Inputs:**
- Border `4px solid #000`, radius `0`, bg `#FFFDF5`
- Focus: bg turns `#FFDD00`, shadow `4px 4px 0 0 #000`, outline none
- Error: bg light pink, square red warning block below input (no fades)
- Labels: 12px, 800 weight, UPPERCASE

**Cards:**
- Border `4px solid #000`, radius `0`, shadow `8px 8px 0 0 #000`, bg `#FFFDF5`
- Header: separated by `4px solid #000` bottom border
- Hover (interactive): translateY -4px, shadow `12px 12px 0 0 #000`

**Badges/Status Chips:**
- Shape: SQUARE (radius 0), padding `4px 10px`, border `3px solid #000`, shadow `3px 3px 0 0 #000`
- Approved: `bg-[#00C853] text-white`
- Pending/Draft: `bg-[#FFDD00] text-black`
- Delayed: `bg-[#FF004F] text-white`

**Tables:**
- Container: `border: 4px solid #000`
- Header `<thead>`: `bg-black text-[#FFFDF5]`, 11px 900 UPPERCASE
- Rows: `bg-[#FFFDF5]`, separated by `2px solid #000`
- Hover row: `bg-[#FFF8E7]`

**Modals:**
- Backdrop: `rgba(0,0,0,0.7)` — NO BLUR
- Container: `border: 4px solid #000`, radius `0`, `shadow-[16px_16px_0_0_#000]`
- Header: `bg-black text-[#FFFDF5]`
- Entrance: instant pop or fast linear slide (no soft fades)

**Toasts:**
- Square box, `border: 4px solid #000`, `shadow-[8px_8px_0_0_#000]`, bottom-right
- Success: `bg-[#00C853] text-white` | Error: `bg-[#FF004F] text-white`

**Navigation — P&C Sidebar:**
- Width 240px fixed, bg `#FFFDF5`, border-right `4px solid #000`
- Active item: `bg-[#FFDD00] text-black border-4 border-black shadow-[4px_4px_0_0_#000]`
- Hover item: `bg-black text-[#FFFDF5]`, translate right `4px`
- Mobile: hides behind hamburger button, slides in from left

**Navigation — Employee/Manager/Buddy Top Nav:**
- bg `#FFFDF5`, border-bottom `4px solid #000`, shadow `4px 4px 0 0 #000`
- Links: 14px 800 UPPERCASE
- Active: `4px solid #7C3AED` bottom border

### Animations
- All transitions: `duration-100 ease-linear` — NO ease-in-out, NO spring physics
- Loading skeletons: solid `#E2E8F0` blocks with sharp mechanical scan-line animation
- Page load: `4px` violet progress bar at absolute top of viewport

### Mobile Rules (< 768px)
- Border-radius stays 0. Thick borders stay. Hard shadows stay.
- Shadows may reduce: `4px 4px 0 0` instead of `8px 8px 0 0`
- P&C Sidebar becomes hamburger → slide-in drawer
- Tables convert to card stacks (each row = thick-bordered block)
- Touch targets: minimum `44px × 44px`

### Screen Inventory
| Screen | Role | Route |
|--------|------|-------|
| Login | All | `/login` |
| Magic Link Landing | Employee | `/auth/magic` |
| P&C Dashboard | PNC | `/pnc/dashboard` |
| Employee List | PNC | `/pnc/employees` |
| Employee Detail | PNC | `/pnc/employees/[id]` |
| Add Employee | PNC | `/pnc/employees/new` |
| Task Review List | PNC | `/pnc/tasks/review` |
| Task Review Detail | PNC | `/pnc/tasks/review/[id]` |
| Reports | PNC | `/pnc/reports` |
| Settings | PNC | `/pnc/settings` |
| Manager Dashboard | MANAGER | `/manager/dashboard` |
| Manager Employee Detail | MANAGER | `/manager/employees/[id]` |
| Buddy Dashboard | BUDDY | `/buddy/dashboard` |
| Employee Dashboard | EMPLOYEE | `/employee/dashboard` |
| Employee Journey | EMPLOYEE | `/employee/journey` |
| Employee Task List | EMPLOYEE | `/employee/tasks` |
| Employee Task Detail | EMPLOYEE | `/employee/tasks/[id]` |
| Employee Profile | EMPLOYEE | `/employee/profile` |
| 403 Error | All | `/403` |
| 404 Error | All | `/404` |

---

## 5. TECH STACK

### Non-Negotiable — Do Not Change
| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend Framework | Next.js (App Router) | 14+ |
| Frontend Language | TypeScript | 5+ |
| UI Components | shadcn/ui + Tailwind CSS | Latest |
| Animations | Framer Motion | Latest |
| Client State | Zustand | Latest |
| Server State | TanStack Query v5 | v5 |
| HTTP Client | Axios with interceptors | Latest |
| Backend Framework | NestJS | 10+ |
| Backend Language | TypeScript | 5+ |
| Database | PostgreSQL | 15+ |
| ORM | Prisma | 5+ |
| Validation | class-validator + class-transformer | Latest |
| Queue + Cache | Redis 7+ + BullMQ | Redis 7+ |
| Auth | Google OAuth 2.0 + Magic Links | — |
| File Storage | Cloudflare R2 (S3-compatible) | — |
| Email | SendGrid | — |
| Hosting (Backend) | Render | — |
| Hosting (Frontend) | Vercel | — |
| CI/CD | GitHub Actions | — |
| Error Tracking | Sentry | — |
| Testing | Jest + Playwright | Latest |

### API Response Envelope (Always Use This)
```typescript
// Success
{ success: true, data: T, meta?: { page: number; total: number } }

// Error
{ success: false, error: { code: string; message: string; details?: Array<{ field: string; message: string }> } }
```

---

## 6. DATABASE SCHEMA

### Critical Rules
- All PKs: `UUID DEFAULT gen_random_uuid()` — do NOT use uuid-ossp extension
- All timestamps: `TIMESTAMPTZ` (not DATE, except date_of_joining)
- Soft deletes on users: filter `WHERE deleted_at IS NULL` on all user queries
- Audit logs: write-only. DB role must not have UPDATE or DELETE on audit_logs
- Bank account numbers: AES-256 encrypted at application level before storage
- No UNIQUE constraint on submissions.employee_task_id (breaks revision flow)
- No raw SQL. All queries via Prisma. No $queryRaw unless tech lead reviews.

### Tables

```sql
-- USERS
id               UUID PRIMARY KEY DEFAULT gen_random_uuid()
email            VARCHAR(255) NOT NULL  -- partial unique index where deleted_at IS NULL
name             VARCHAR(255) NOT NULL
role             VARCHAR(50) NOT NULL   -- 'PNC' | 'MANAGER' | 'BUDDY' | 'EMPLOYEE'
is_super_admin   BOOLEAN NOT NULL DEFAULT FALSE
created_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
updated_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
deleted_at       TIMESTAMPTZ

-- EMPLOYEE_PROFILES
id               UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id          UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT
date_of_joining  DATE NOT NULL
department       VARCHAR(100)
designation      VARCHAR(100)
employment_type  VARCHAR(50) NOT NULL DEFAULT 'FULL_TIME'
manager_id       UUID REFERENCES users(id) ON DELETE SET NULL
buddy_id         UUID REFERENCES users(id) ON DELETE SET NULL
current_stage    VARCHAR(50) NOT NULL DEFAULT 'PRE_BOARDING'
status           VARCHAR(50) NOT NULL DEFAULT 'ON_TRACK'
created_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
updated_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP

-- EMPLOYEE_PERSONAL_DETAILS (sensitive — excluded from list views and audit logs)
id                       UUID PRIMARY KEY DEFAULT gen_random_uuid()
employee_profile_id      UUID NOT NULL UNIQUE REFERENCES employee_profiles(id) ON DELETE CASCADE
phone                    VARCHAR(20)
personal_email           VARCHAR(255)
address                  TEXT
emergency_contact_name   VARCHAR(255)
emergency_contact_phone  VARCHAR(20)
bank_account_number      VARCHAR(255)  -- AES-256 encrypted
bank_ifsc                VARCHAR(20)
profile_photo_url        VARCHAR(512)
created_at               TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
updated_at               TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP

-- ONBOARDING_JOURNEYS
id                    UUID PRIMARY KEY DEFAULT gen_random_uuid()
employee_profile_id   UUID NOT NULL UNIQUE REFERENCES employee_profiles(id) ON DELETE CASCADE
started_at            TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
completed_at          TIMESTAMPTZ
archived_at           TIMESTAMPTZ
target_completion_date DATE
created_at            TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
updated_at            TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP

-- TASKS (template catalog — not employee-specific)
id                          UUID PRIMARY KEY DEFAULT gen_random_uuid()
slug                        VARCHAR(100) NOT NULL UNIQUE
title                       VARCHAR(255) NOT NULL
description                 TEXT NOT NULL
stage                       VARCHAR(50) NOT NULL
sequence_order              INTEGER NOT NULL
review_type                 VARCHAR(50) NOT NULL DEFAULT 'MANUAL_REVIEW'
submission_type             VARCHAR(50) NOT NULL DEFAULT 'TEXT'
due_days_from_stage_start   INTEGER NOT NULL DEFAULT 7
is_mandatory                BOOLEAN NOT NULL DEFAULT TRUE
is_active                   BOOLEAN NOT NULL DEFAULT TRUE
created_at                  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
updated_at                  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP

-- EMPLOYEE_TASKS
id                   UUID PRIMARY KEY DEFAULT gen_random_uuid()
employee_profile_id  UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE
task_id              UUID NOT NULL REFERENCES tasks(id) ON DELETE RESTRICT
status               VARCHAR(50) NOT NULL DEFAULT 'PENDING'
due_date             TIMESTAMPTZ NOT NULL
stage_started_at     TIMESTAMPTZ NOT NULL
completed_at         TIMESTAMPTZ
created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
UNIQUE(employee_profile_id, task_id)

-- SUBMISSIONS (NO unique on employee_task_id — multiple submissions allowed for revision)
id                UUID PRIMARY KEY DEFAULT gen_random_uuid()
employee_task_id  UUID NOT NULL REFERENCES employee_tasks(id) ON DELETE CASCADE
version           INTEGER NOT NULL DEFAULT 1
is_active         BOOLEAN NOT NULL DEFAULT TRUE
reflection_text   TEXT       -- nullable
file_url          VARCHAR(512)
link_url          VARCHAR(1024)
review_status     VARCHAR(50) NOT NULL DEFAULT 'PENDING'
reviewer_id       UUID REFERENCES users(id) ON DELETE SET NULL
reviewed_at       TIMESTAMPTZ
reviewer_notes    TEXT
submitted_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP

-- APPROVAL_GATES
id                   UUID PRIMARY KEY DEFAULT gen_random_uuid()
employee_profile_id  UUID NOT NULL REFERENCES employee_profiles(id) ON DELETE CASCADE
gate_type            VARCHAR(100) NOT NULL
status               VARCHAR(50) NOT NULL DEFAULT 'PENDING'
notes                TEXT
reviewed_by          UUID REFERENCES users(id) ON DELETE SET NULL
reviewed_at          TIMESTAMPTZ
created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
updated_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
UNIQUE(employee_profile_id, gate_type)

-- NOTIFICATIONS
id                   UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
type                 VARCHAR(100) NOT NULL
title                VARCHAR(255) NOT NULL
body                 TEXT
is_read              BOOLEAN NOT NULL DEFAULT FALSE
related_entity_type  VARCHAR(50)
related_entity_id    UUID
created_at           TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP

-- AUDIT_LOGS (write-only — no UPDATE/DELETE permissions on this table)
id            UUID PRIMARY KEY DEFAULT gen_random_uuid()
actor_id      UUID REFERENCES users(id) ON DELETE SET NULL
action        VARCHAR(100) NOT NULL
entity_type   VARCHAR(50) NOT NULL
entity_id     UUID NOT NULL
old_values    JSONB
new_values    JSONB
reason        TEXT
created_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP

-- MAGIC_LINK_TOKENS
id          UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
token       VARCHAR(255) NOT NULL UNIQUE
expires_at  TIMESTAMPTZ NOT NULL
consumed_at TIMESTAMPTZ
created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
```

---

## 7. PROJECT STRUCTURE

```
/
├── apps/
│   ├── web/                    ← Next.js 14 frontend
│   │   └── app/
│   │       ├── (auth)/login/
│   │       ├── (pnc)/
│   │       │   ├── layout.tsx  ← PNC shell with sidebar
│   │       │   ├── dashboard/
│   │       │   ├── employees/
│   │       │   ├── tasks/
│   │       │   ├── reports/
│   │       │   └── settings/
│   │       ├── (manager)/
│   │       │   ├── layout.tsx
│   │       │   └── dashboard/
│   │       ├── (buddy)/
│   │       │   ├── layout.tsx
│   │       │   └── dashboard/
│   │       └── (employee)/
│   │           ├── layout.tsx
│   │           ├── dashboard/
│   │           ├── journey/
│   │           ├── tasks/
│   │           └── profile/
│   │
│   └── api/                    ← NestJS backend
│       └── src/
│           ├── modules/
│           │   ├── auth/
│           │   ├── users/
│           │   ├── employees/
│           │   ├── journey/
│           │   ├── tasks/
│           │   ├── employee-tasks/
│           │   ├── submissions/
│           │   ├── approval-gates/
│           │   ├── notifications/
│           │   ├── reports/
│           │   └── audit/
│           ├── workers/
│           │   ├── deadline.worker.ts
│           │   ├── escalation.worker.ts
│           │   ├── notification.worker.ts
│           │   └── stage-advance.worker.ts
│           └── common/
│               ├── guards/
│               ├── interceptors/
│               ├── filters/
│               └── decorators/
│
├── packages/
│   ├── types/                  ← Shared TS enums, interfaces (import as @navgurukul/types)
│   └── config/                 ← Shared ESLint, TS, Prettier
│
├── docker-compose.yml          ← Local dev: PostgreSQL + Redis
└── pnpm-workspace.yaml
```

### Module File Structure (Every Module Follows This)
```
modules/[module]/
├── [module].module.ts
├── [module].controller.ts   ← HTTP routing only, NO business logic
├── [module].service.ts      ← Business logic only
├── [module].repository.ts   ← All Prisma queries (no Prisma in service)
├── dto/
│   ├── create-[entity].dto.ts
│   └── update-[entity].dto.ts
└── [module].spec.ts         ← Unit tests co-located
```

---

## 8. SHARED TYPES & ENUMS

Always import from `@navgurukul/types`. Never redefine locally.

```typescript
export enum UserRole {
  PNC = 'PNC',
  MANAGER = 'MANAGER',
  BUDDY = 'BUDDY',
  EMPLOYEE = 'EMPLOYEE',
}

export enum OnboardingStage {
  PRE_BOARDING = 'PRE_BOARDING',
  JOINING_DAY = 'JOINING_DAY',
  WARM_ONBOARDING = 'WARM_ONBOARDING',
  INDUCTION_CHALLENGE = 'INDUCTION_CHALLENGE',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
}

export enum EmployeeStatus {
  ON_TRACK = 'ON_TRACK',
  AT_RISK = 'AT_RISK',       // task due within 2 days, not submitted
  DELAYED = 'DELAYED',       // task past due date, not submitted
  BLOCKED = 'BLOCKED',       // PNC manually set
  ARCHIVED = 'ARCHIVED',
}

export enum TaskStatus {
  PENDING = 'PENDING',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REVISION_REQUESTED = 'REVISION_REQUESTED',
}

export enum ReviewType {
  AUTO_COMPLETE = 'AUTO_COMPLETE',
  MANUAL_REVIEW = 'MANUAL_REVIEW',
  MANAGER_CONFIRMED = 'MANAGER_CONFIRMED',
  BUDDY_CONFIRMED = 'BUDDY_CONFIRMED',
}

export enum ApprovalGateType {
  CREDENTIALS_EMAIL_DRAFT = 'CREDENTIALS_EMAIL_DRAFT',
  JOINING_DAY_CHECKLIST = 'JOINING_DAY_CHECKLIST',
  FINAL_ONBOARDING_SIGN_OFF = 'FINAL_ONBOARDING_SIGN_OFF',
}
```

---

## 9. BUILD ORDER & COMPONENT PROMPTS

> **How to use these prompts:** Copy the relevant prompt into your AI coding assistant (Cursor, Claude Code, etc.) along with this entire PRD file as context. Build in the exact order listed below — each component depends on the previous.

---

### COMPONENT 0 — Monorepo Foundation

```
CONTEXT: Read the full PRD document provided.

TASK: Set up a pnpm monorepo from scratch with this exact structure:
- apps/web (Next.js 14 with App Router, TypeScript)
- apps/api (NestJS, TypeScript)
- packages/types (shared TypeScript package)
- packages/config (shared ESLint + Prettier + TypeScript config)
- docker-compose.yml with PostgreSQL 15 and Redis 7 (with AOF persistence)
- pnpm-workspace.yaml

Requirements:
- Package manager: pnpm
- The packages/types package must be importable as @navgurukul/types in both apps/web and apps/api
- Add all enums from PRD Section 8 to packages/types/src/index.ts
- Root package.json scripts: dev (runs both apps), build, lint, test
- apps/web: install Next.js 14, TypeScript 5, Tailwind CSS, shadcn/ui, Framer Motion, Zustand, TanStack Query v5, Axios
- apps/api: install NestJS 10, TypeScript 5, Prisma 5, class-validator, class-transformer, @nestjs/bull, bullmq, ioredis

Do NOT start any servers. Just scaffold the full repo structure with all config files and dependencies.

After setup, verify: pnpm install runs without errors from root.
```

---

### COMPONENT 1 — NestJS Backend Foundation

```
CONTEXT: Read the full PRD document. Monorepo is already set up (Component 0 complete).

TASK: Set up the NestJS backend foundation in apps/api:

1. Configure NestJS app with:
   - Global validation pipe (class-validator + class-transformer)
   - Global response interceptor wrapping all responses in the success envelope from PRD Section 5
   - Global exception filter returning the error envelope from PRD Section 5
   - CORS restricted to localhost:3000 (dev) and the Vercel frontend domain (prod env var)
   - Helmet for security headers

2. Create common/guards/:
   - JwtAuthGuard — validates JWT from HTTP-only cookie
   - RolesGuard — checks role claim in JWT against @Roles() decorator
   - ScopeGuard — applies the assertScope() check from PRD Section 2

3. Create common/interceptors/:
   - ResponseInterceptor — wraps all responses in {success: true, data: ...}
   - LoggingInterceptor — structured JSON logs with request ID, method, path, status, duration

4. Create common/filters/:
   - GlobalExceptionFilter — catches all exceptions, returns {success: false, error: {...}}

5. Configure BullMQ:
   - Connect to Redis using REDIS_URL env var
   - Create four named queues: 'high_priority', 'communication', 'scheduled_tasks', 'stage_advance'

6. Environment variables required (create .env.example):
   DATABASE_URL, REDIS_URL, JWT_SECRET, JWT_REFRESH_SECRET,
   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
   SENDGRID_API_KEY, R2_ACCOUNT_ID, R2_ACCESS_KEY, R2_SECRET_KEY, R2_BUCKET,
   FRONTEND_URL, NODE_ENV

Do NOT create any business modules yet. Only foundation/infrastructure.
```

---

### COMPONENT 2 — Database Schema & Seed

```
CONTEXT: Read the full PRD document. Backend foundation is complete (Component 1 complete).

TASK: Set up Prisma schema and seed data in apps/api:

1. Create prisma/schema.prisma with ALL tables from PRD Section 6.
   Critical rules:
   - All PKs: String @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
   - All timestamps: DateTime @db.Timestamptz(6)
   - date_of_joining: DateTime @db.Date
   - submissions: NO @@unique on employee_task_id — multiple submissions allowed
   - submissions.reflection_text: String? (nullable)
   - audit_logs: no @updatedAt (write-only append table)
   - employee_tasks: @@unique([employee_profile_id, task_id])
   - Add partial unique index on users.email (only where deleted_at IS NULL) via raw migration

2. Run: pnpm --filter api prisma migrate dev --name init

3. Create prisma/seed.ts that inserts all 9 default tasks from PRD Section 3 Module 4.
   Use upsert with slug as the unique key so seed is idempotent.

4. Run: pnpm --filter api prisma db seed

5. Verify seed:
   SELECT slug, stage, review_type, due_days_from_stage_start FROM tasks ORDER BY sequence_order;
   Expected: 9 rows matching the task catalog in PRD Section 3.

Report any migration errors with exact message.
```

---

### COMPONENT 3 — Authentication Module

```
CONTEXT: Read the full PRD. Database schema complete (Component 2 done).

TASK: Build the complete auth module in apps/api/src/modules/auth/

Requirements from PRD Section 3 Module 1:

1. Google OAuth 2.0:
   - GET /api/v1/auth/google → redirect to Google consent
   - GET /api/v1/auth/google/callback → exchange code, find user by email in DB
   - If email not found: 403 "Your account is not registered. Contact P&C."
   - If account deleted: 403 "Your account has been deactivated."
   - Never reveal whether email exists beyond these two messages.
   - On success: create JWT + refresh token, set in HTTP-only cookies, redirect to role-specific dashboard

2. Magic Links:
   - POST /api/v1/auth/magic-link/request → validate personal email, generate 128-char token, store in magic_link_tokens, enqueue email job
   - GET /api/v1/auth/magic-link/verify?token=xxx → validate token, check not expired and not consumed, mark consumed, create session

3. JWT Structure:
   { sub: "user-uuid", role: "EMPLOYEE", email: "...", iat: ..., exp: ... }
   Access token TTL: 15 minutes
   Refresh token TTL: 8h (EMPLOYEE/MANAGER/BUDDY), 12h (PNC)

4. POST /api/v1/auth/refresh → validate refresh token cookie, issue new access + refresh tokens (rotation — invalidate old refresh token)

5. POST /api/v1/auth/logout → clear both cookies

6. All JWTs signed with JWT_SECRET from env. Never hardcode.

7. Rate limit: 10 requests/minute on magic link request endpoint.

Unit tests: test token validation, expired token rejection, consumed token rejection, role-based TTL.
```

---

### COMPONENT 4 — Users Module

```
CONTEXT: Read the full PRD. Auth complete (Component 3 done).

TASK: Build users module in apps/api/src/modules/users/

Endpoints (all require PNC role except GET /me):
- GET /api/v1/users/me → return current user's profile (any authenticated user)
- GET /api/v1/users → list all users (PNC only), filter by role, pagination
- POST /api/v1/users → create PNC/MANAGER/BUDDY user (PNC only)
  Body: { email, name, role } — role must be PNC/MANAGER/BUDDY (not EMPLOYEE — employees created via employees module)
- PATCH /api/v1/users/:id → update name, role (PNC only)
- DELETE /api/v1/users/:id → soft delete (set deleted_at, PNC only)
  Cannot deactivate yourself. Cannot deactivate the last PNC user.

All queries must filter WHERE deleted_at IS NULL.
On user deactivated: emit 'user.deactivated' event (Notification module will listen).
Audit log every create/update/deactivate action.
```

---

### COMPONENT 5 — Employees Module

```
CONTEXT: Read the full PRD. Users module complete (Component 4 done).

TASK: Build employees module in apps/api/src/modules/employees/

Endpoints:
- GET /api/v1/employees → paginated list with filters (stage, status, DOJ range, search by name/email)
  - PNC: all employees
  - MANAGER: only where manager_id = current user
  - BUDDY: only where buddy_id = current user
  - EMPLOYEE: 403
- GET /api/v1/employees/:id → full employee profile
  Apply assertScope() from PRD Section 2.
  Include: profile, personal details (PNC only), journey summary, tasks summary
- POST /api/v1/employees → create employee (PNC only)
  Creates: user record (role=EMPLOYEE) + employee_profile + employee_personal_details + onboarding_journey
  Assigns tasks for PRE_BOARDING stage based on active tasks catalog
  Emits: 'employee.created' event
  Enqueues: magic link generation and email job
- PATCH /api/v1/employees/:id → update profile (PNC: all fields, EMPLOYEE: only personal_details fields)
- PATCH /api/v1/employees/:id/assign → assign/reassign manager or buddy (PNC only)
  Old assignment retained in audit log.
- DELETE /api/v1/employees/:id → deactivate employee (PNC only)
  Soft deletes user, archives onboarding_journey (set archived_at), sets status=ARCHIVED

Personal details (phone, address, emergency contact, bank details, photo): separate table.
Bank account number: encrypt before storage with AES-256 using APP_ENCRYPTION_KEY env var.
Audit log every write action.
```

---

### COMPONENT 6 — Journey Engine

```
CONTEXT: Read the full PRD. Employees module complete (Component 5 done).

TASK: Build journey module in apps/api/src/modules/journey/

This is the core state machine. Read PRD Section 3 Module 3 carefully.

Endpoints:
- GET /api/v1/journey/:employeeProfileId → full journey with stages and task statuses
  Apply assertScope()
- POST /api/v1/journey/:employeeProfileId/advance → manually advance stage (PNC only)
  Body: { reason: string } — reason is mandatory, written to audit log
- POST /api/v1/journey/:employeeProfileId/block → set status=BLOCKED (PNC only)
  Body: { reason: string }

Auto-advancement logic (called from stage-advance.worker.ts, also called after task approval):
1. Find all mandatory tasks for current stage
2. Check all are APPROVED
3. Check if there's an approval gate for this stage transition — if yes, check it's APPROVED
4. If both pass: update current_stage to next stage, assign tasks for new stage, emit 'stage.advanced' event
5. If gate not approved: set status=BLOCKED, notify PNC

Task assignment for new stage:
- Query all active tasks WHERE stage = new_stage ORDER BY sequence_order
- Create employee_tasks records with due_date = stage_started_at + task.due_days_from_stage_start

Status calculation (run after any task or gate change):
- DELAYED: any task past due_date with status=PENDING
- AT_RISK: any task due within 2 days with status=PENDING
- BLOCKED: manually set by PNC
- ARCHIVED: employee deactivated
- ON_TRACK: none of the above

Emit events: 'stage.advanced', 'stage.blocked', 'journey.completed'
Audit log every stage change.
```

---

### COMPONENT 7 — Tasks & Employee Tasks Module

```
CONTEXT: Read the full PRD. Journey Engine complete (Component 6 done).

TASK: Build tasks module and employee-tasks module in apps/api

TASKS MODULE (template catalog):
- GET /api/v1/tasks → list all tasks (PNC only), filter by stage, is_active
- POST /api/v1/tasks → create new task template (PNC only)
- PATCH /api/v1/tasks/:id → update task (PNC only)
- PATCH /api/v1/tasks/:id/toggle → activate/deactivate task (PNC only)

EMPLOYEE-TASKS MODULE:
- GET /api/v1/employee-tasks/:employeeProfileId → all tasks for employee, grouped by stage
  Apply assertScope()
- GET /api/v1/employee-tasks/:employeeProfileId/:taskId → single task detail
  Apply assertScope()
- PATCH /api/v1/employee-tasks/:employeeProfileId/:taskId/confirm → mark task done
  For MANAGER_CONFIRMED: only the assigned manager can call this
  For BUDDY_CONFIRMED: only the assigned buddy can call this
  After confirmation: set status=APPROVED, call stage advancement check
  Audit log.
```

---

### COMPONENT 8 — Submissions Module

```
CONTEXT: Read the full PRD. Tasks module complete (Component 7 done).

TASK: Build submissions module in apps/api/src/modules/submissions/

Endpoints:
- GET /api/v1/submissions → list all submissions pending review (PNC only)
  Filter by: status, stage, date range. Include employee name, task name.
- GET /api/v1/submissions/:id → single submission detail (PNC + EMPLOYEE who owns it)
- POST /api/v1/submissions/:employeeTaskId → submit work (EMPLOYEE only)
  Body: { reflection_text?, file_url?, link_url? }
  Validation: at least one field must be non-null
  If task has existing active submission: set old submission is_active=FALSE, increment version
  Set employee_task status=SUBMITTED
  If review_type=AUTO_COMPLETE: immediately set status=APPROVED, call stage check
  If review_type=MANUAL_REVIEW: enqueue notification to PNC
  Audit log.
- PATCH /api/v1/submissions/:id/review → review submission (PNC only)
  Body: { action: 'APPROVE' | 'REQUEST_REVISION', notes?: string }
  On APPROVE: set submission review_status=APPROVED, set employee_task status=APPROVED, call stage advancement check
  On REQUEST_REVISION: set review_status=REVISION_REQUESTED, set employee_task status=REVISION_REQUESTED, notify employee
  Audit log.
- GET /api/v1/submissions/upload-url → get pre-signed R2 URL (any authenticated user)
  Returns: { uploadUrl: string, fileUrl: string }
  Validates: fileType (allowed: pdf, doc, docx, png, jpg, mp4), maxSize: 50MB
  URL TTL: 5 minutes
```

---

### COMPONENT 9 — Approval Gates Module

```
CONTEXT: Read the full PRD. Submissions module complete (Component 8 done).

TASK: Build approval-gates module in apps/api/src/modules/approval-gates/

Gates are created automatically by the Journey Engine. This module handles review.

Endpoints:
- GET /api/v1/approval-gates/:employeeProfileId → all gates for employee (PNC + assigned manager/buddy)
- PATCH /api/v1/approval-gates/:id → approve or reject gate (PNC only)
  Body: { status: 'APPROVED' | 'REJECTED', notes?: string }
  On APPROVE: call stage advancement check for this employee
  Audit log all actions.
```

---

### COMPONENT 10 — Notifications Module

```
CONTEXT: Read the full PRD. Approval gates complete (Component 9 done).

TASK: Build notifications module in apps/api/src/modules/notifications/ and workers/notification.worker.ts

1. Notification worker (BullMQ 'communication' queue):
   - Processes: send_email, send_in_app
   - SendGrid integration for emails (use SENDGRID_API_KEY)
   - Templates needed: welcome_employee, magic_link, task_reminder, task_approved, task_revision_requested, stage_advanced, submission_pending_review, escalation_manager, escalation_buddy

2. Event listeners (listen to events emitted by other modules):
   - 'employee.created' → send magic link email, create CREDENTIALS_EMAIL_DRAFT gate
   - 'task.submitted' (MANUAL_REVIEW type) → notify PNC
   - 'task.approved' → notify employee
   - 'task.revision_requested' → notify employee
   - 'stage.advanced' → notify employee
   - 'stage.blocked' → notify PNC

3. In-app notifications:
   - GET /api/v1/notifications → paginated list for current user (unread first)
   - PATCH /api/v1/notifications/:id/read → mark single as read
   - PATCH /api/v1/notifications/read-all → mark all as read

4. Deadline worker (BullMQ 'scheduled_tasks' queue, runs daily cron):
   - Find all employee_tasks where due_date < NOW() and status = PENDING
   - Day 0: send reminder to employee
   - Day +3: send escalation to manager and buddy
   - Day +5: ensure delayed alert visible on PNC dashboard
   - Update employee status (DELAYED/AT_RISK) after each check
```

---

### COMPONENT 11 — Reports Module

```
CONTEXT: Read the full PRD. Notifications complete (Component 10 done).

TASK: Build reports module in apps/api/src/modules/reports/ (PNC only)

Endpoints:
- GET /api/v1/reports/active-onboarding → all employees with status != ARCHIVED, grouped by stage
- GET /api/v1/reports/completion → employees who completed onboarding, with completion date and duration
- GET /api/v1/reports/delays → all DELAYED employees with task details and days overdue
- GET /api/v1/reports/upcoming-joiners → employees with DOJ in next 30 days

All reports support:
- Query params: date range, stage filter, department filter
- Response includes pagination meta
- Support CSV export via Accept: text/csv header
```

---

### COMPONENT 12 — Audit Module

```
CONTEXT: Read the full PRD. Reports module complete (Component 11 done).

TASK: Build audit module in apps/api/src/modules/audit/

Requirements:
- GET /api/v1/audit → paginated audit log (PNC only)
  Filters: actor_id, entity_type, entity_id, action, date range
- Audit logs are READ-ONLY. No create/update/delete endpoints.
- Create AuditService with log(actor, action, entityType, entityId, oldValues, newValues, reason?) method
  Import and use this in every other module for write operations.
- Database role for app: must NOT have UPDATE or DELETE permissions on audit_logs table.
  Include migration that creates a restricted role.
```

---

### COMPONENT 13 — Next.js Frontend Foundation

```
CONTEXT: Read the full PRD. Backend is complete. Now building the frontend.

TASK: Set up Next.js 14 frontend foundation in apps/web/

1. Apply Tailwind config overrides from PRD Section 4 (Tailwind Config Overrides) — exact values, no changes.

2. Install and configure shadcn/ui:
   - Override all shadcn components to match Neo-Brutalist spec from PRD Section 4
   - Remove ring-offset-background and focus-visible:ring-ring from all components
   - Replace with focus-visible:bg-neo-yellow

3. Google Fonts: add Space Grotesk (weights 400, 600, 700, 800, 900) and JetBrains Mono

4. Configure NextAuth.js:
   - Google provider with GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
   - After sign-in: call backend POST /api/v1/auth/google/callback, store JWT in HTTP-only cookie

5. Create axios instance (lib/api.ts):
   - Base URL: NEXT_PUBLIC_API_URL
   - Interceptor: on 401 → call refresh endpoint → retry original request → on second 401 → redirect to /login
   - Interceptor: wrap all requests with request ID header

6. Configure TanStack Query v5 with default staleTime 30 seconds.

7. Create app layout with role-based routing:
   - Server component checks session + role on every protected route
   - Redirects to /login if unauthenticated
   - Redirects to correct portal (/pnc, /manager, /buddy, /employee) based on role

8. Create error boundary pages: /403, /404, /500

Do NOT build any UI screens yet. Only foundation.
```

---

### COMPONENT 14 — Design System Components

```
CONTEXT: Read the full PRD Section 4. Frontend foundation complete (Component 13 done).

TASK: Build the shared component library in apps/web/components/ui/ matching Neo-Brutalist spec exactly.

Build these components:

1. NbButton — all variants from PRD (Primary/Violet, Urgent/Red, Warning/Yellow, Ghost)
   Include hover lift and press-down animations using Framer Motion with linear transition.

2. NbInput — with label, error state, focus yellow background
   Error state: light pink bg + square red block below (no fade animation)

3. NbTextarea — same as input rules, min height 120px

4. NbCard — with optional header separator. Interactive variant with hover lift.

5. NbBadge — status chip variants: approved/pending/delayed/default

6. NbTable — with black header, cream rows, 2px black dividers, hover row

7. NbModal — with black backdrop (no blur), black header, 16px hard shadow. Fast linear entrance animation.

8. NbToast — success/error variants. Bottom-right position. Hard shadow.

9. NbTabs — blocky horizontal tabs. Active: yellow bg, black border, hard shadow.

10. NbAvatar — SQUARE (not circle), black border, initial fallback with saturated bg.

11. LoadingSkeleton — solid #E2E8F0 blocks, mechanical scan-line animation (NO soft pulse).

12. EmptyState — large black stroke SVG icon, 900-weight uppercase headline, shadowed button.

13. PageProgressBar — 4px violet bar at absolute top of viewport for page transitions.

Each component must:
- Accept className prop for overrides
- Work on both desktop and mobile (min 375px)
- Touch targets minimum 44×44px
- Respect prefers-reduced-motion for all animations
```

---

### COMPONENT 15 — Login Page

```
CONTEXT: Read PRD Section 4 (Screen 7.1 Login Screen). Design system complete (Component 14 done).

TASK: Build the login page at app/(auth)/login/page.tsx

Layout:
- 50/50 split on desktop
- Left panel: solid Violet #7C3AED background, halftone dot pattern overlay (CSS radial-gradient), massive Space Grotesk 900-weight text "ONBOARDING. ORGANIZED." overlapping elements
- Right panel: cream #FFFDF5 background
- Center of right panel: NavGurukul logo + "Sign in with Google" button
- Google button: massive block, border 4px solid #000, shadow-[8px_8px_0_0_#000], hover triggers mechanical press-down

Mobile: stacked layout, left panel becomes top banner (compact)

Magic link section (below Google button, after separator "OR"):
- Input for personal email
- "Send Magic Link" button (ghost variant)
- Show success state after sending: "Check your inbox. Link expires in 72 hours."

On Google sign-in success: NextAuth handles redirect to /api/auth/callback/google → backend validates → redirect to role dashboard.
```

---

### COMPONENT 16 — P&C Dashboard

```
CONTEXT: Read PRD Section 4 (Screen 7.2 P&C Dashboard). All foundations complete.

TASK: Build P&C dashboard at app/(pnc)/dashboard/page.tsx

Layout uses P&C Sidebar from PRD Section 4 (Navigation Architecture).

P&C Sidebar (sticky, 240px, cream bg, black right border):
- Items: Dashboard, Employees, Task Reviews (with pending count badge), Reports, Settings
- Active item: yellow bg, black border, hard shadow
- Hover: black bg, white text, translate right 4px
- Mobile: hidden behind hamburger button, slides in from left

Dashboard Content:

1. Stat Cards Row (4 columns):
   Each card: cream bg, black border, shadow-md, top 8px accent strip
   - Upcoming Joiners (violet strip)
   - Active Journeys (green strip)
   - Delayed (red strip) — click navigates to delay report
   - Pending Reviews (orange strip) — click navigates to task reviews

2. Urgent Alert Panel (only if delayed count > 0):
   Full width, bg #FF004F, shadow-[12px_12px_0_0_#000], white text
   "🚨 URGENT — ACTION REQUIRED" + list of delayed employees

3. Active Onboarding Table (NbTable):
   Columns: Name | DOJ | Stage | Status | Days | Action button
   Filterable by stage and status. Paginated.

4. Pending Actions List:
   Each item: bordered block, physically sinks on click, routes to relevant page

5. Recent Activity Feed:
   Chronological, newest first, timestamp + actor + action

All data fetched via TanStack Query. Loading states use NbLoadingSkeleton.
```

---

### COMPONENT 17 — Employee List & Detail (P&C)

```
CONTEXT: Read PRD Section 4 (Screens 7.3, 7.4). P&C Dashboard complete (Component 16 done).

TASK: Build Employee List and Employee Detail pages for P&C.

EMPLOYEE LIST (/pnc/employees):
- NbTable with search (name/email) and filters (stage, status, department, DOJ range)
- Tab bar above table for quick filter: All | Pre-Boarding | Joining Day | Warm | Induction | Completed
- Each row: avatar, name, email, stage badge, status badge, DOJ, days in stage, action buttons
- "ADD EMPLOYEE" Primary (violet) NbButton with hard shadow at top right
- Clicking a row navigates to employee detail

ADD EMPLOYEE FORM (/pnc/employees/new):
- Full page form (not modal)
- 2-column grid layout on desktop
- Fields: Full Name, Work Email, Personal Email, Department, Designation, Date of Joining, Manager (dropdown), Buddy (dropdown)
- All inputs use NbInput spec
- On submit success: success NbToast + redirect to employee detail

EMPLOYEE DETAIL (/pnc/employees/[id]):
- Left Panel (Profile):
  Square avatar, overlapping top border
  Name, designation, department, DOJ
  Stage badge, status badge
  Progress block: thick horizontal bar (border 4px, fill Violet, label: X% complete)
  Manager name + buddy name with email

- Right Panel with NbTabs: Journey | Tasks | Submissions | Activity

- Journey Tab: Vertical timeline. 4px solid #000 line connecting square stage nodes. Current stage highlighted.

- Tasks Tab: All tasks grouped by stage. Status badges. Due dates. Countdown.

- Submissions Tab: All submissions with review_status. PNC can approve/request revision from here.

- Activity Tab: Full audit trail for this employee (read from audit_logs).

Top right: "DEACTIVATE EMPLOYEE" button (ghost/red variant), triggers confirmation NbModal.
```

---

### COMPONENT 18 — Task Review System (P&C)

```
CONTEXT: Read PRD Section 4 (Screen 7.7). Employee pages complete (Component 17 done).

TASK: Build Task Review pages for P&C at app/(pnc)/tasks/review/

TASK REVIEW LIST (/pnc/tasks/review):
- List of all submissions pending MANUAL_REVIEW, ordered by submission date (oldest first)
- Each submission card: employee name, task title, stage, submitted date, submission type badge
- Clicking a card → review detail page
- Tabs: Pending | Reviewed Today | All

TASK REVIEW DETAIL (/pnc/tasks/review/[id]):
- Employee info header (name, photo, stage)
- Task title + instructions box (black border, cream bg)
- Submission content:
  - Text: displayed in bordered reading pane
  - File: download/view link with NbButton
  - Link: clickable URL
- Submission history (previous versions collapsed, expandable)
- Fixed bottom action bar:
  - [✅ APPROVE] — full-width Green NbButton
  - [📝 REQUEST REVISION] — full-width Yellow NbButton
  - On REQUEST REVISION: NbModal appears asking for revision notes (required field)
- On action: optimistic UI update + success toast + redirect back to list
```

---

### COMPONENT 19 — Employee Dashboard

```
CONTEXT: Read PRD Section 4 (Screen 7.5). Design system complete.

TASK: Build Employee Dashboard at app/(employee)/dashboard/page.tsx

Employee Top Navigation:
- bg #FFFDF5, bottom border 4px solid #000, shadow 4px 4px 0 0 #000
- Links: MY JOURNEY | MY TASKS | MY PROFILE — 14px 800 UPPERCASE
- Active link: 4px solid #7C3AED bottom border
- Notification bell: square button, black border. Unread count badge: #FF004F square block.

Dashboard Content:
1. Welcome header: massive 900-weight "WELCOME BACK, [NAME]." — uppercase
2. Progress bar: height 24px, border 4px solid #000, fill Violet. Label: X% COMPLETE

3. Next Step Card:
   bg #FFDD00, border 4px solid #000, shadow-[12px_12px_0_0_#000]
   Slight rotation: rotate-1 (physical sticker effect)
   Shows: task title, due date, stage name
   Violet CTA button: "GO TO TASK →"
   
   Algorithm from PRD Section 3 Module 6:
   - If PENDING task exists in current stage → show first one (by sequence_order)
   - If all SUBMITTED (awaiting review) → "All tasks submitted — awaiting P&C review"
   - If stage complete → "Stage Complete! 🎉 + next stage preview"
   - If pre-boarding, no tasks yet → "Your tasks will unlock on [DOJ]. Check back on your joining day."

4. Mini Stats Row (2 cards): Pending Tasks count | Days Remaining until target completion

5. Team Card: Manager and Buddy names + email links

Loading state: NbLoadingSkeleton for each section.
```

---

### COMPONENT 20 — Employee Journey & Task Pages

```
CONTEXT: Read PRD Section 4 (Screens 7.6). Employee Dashboard complete (Component 19 done).

TASK: Build Employee Journey, Task List, and Task Detail pages.

JOURNEY PAGE (/employee/journey):
- Vertical stepper. 4px solid #000 vertical line connecting square stage nodes.
- Each stage node: shows stage name, date range, status (completed/active/locked)
- Active stage: yellow bg, black border, hard shadow
- Tasks within active stage listed below with status badges
- Completed stages: collapsible, show completion date

TASK LIST (/employee/tasks):
- Three NbTabs: PENDING | SUBMITTED | COMPLETED
- Each task card: title, due date, days remaining/overdue, stage, status badge
- Overdue tasks: red border, accent strip
- Click → task detail

TASK DETAIL (/employee/tasks/[id]):
- Header: massive task title, top-right status badge
- Instructions: bordered box with task description
- Submission Zone (only shown if status = PENDING or REVISION_REQUESTED):
  
  If submission_type includes TEXT:
    NbTextarea (min 120px, thick borders, yellow focus)
  
  If submission_type includes FILE:
    Drop Zone: bg #FFFDF5, border 4px dashed #000
    Hover: bg turns Violet #7C3AED
    On drop: upload via pre-signed URL from backend, show progress
    Max 50MB, allowed: pdf, doc, docx, png, jpg, mp4
  
  If submission_type includes LINK:
    NbInput for URL with validation
  
  Submit button: full-width, Violet, uppercase, shadow-[8px_8px_0_0_#000]

- Submission history: previous submissions listed below (collapsed accordion)

If REVISION_REQUESTED: show reviewer_notes in red bordered box at top.
```

---

### COMPONENT 21 — Manager & Buddy Dashboards

```
CONTEXT: Read PRD Section 3 (Dashboard specs). All employee pages complete.

TASK: Build Manager and Buddy dashboards.

MANAGER DASHBOARD (/manager/dashboard):
- Top nav: MY TEAM | [avatar + name]
- Summary: "You have N team members currently onboarding."
- Grid of employee cards (2 columns desktop, 1 column mobile):
  Each card: square avatar, name, designation, current stage, progress bar, status badge
  Status: ON_TRACK (green), AT_RISK (yellow), DELAYED (red)
  Click → manager employee detail page

MANAGER EMPLOYEE DETAIL (/manager/employees/[id]):
- Read-only view of employee's journey
- Profile header, progress bar
- Journey timeline (read-only)
- Tasks list with statuses (read-only)
- MANAGER_CONFIRMED tasks: "MARK AS DONE" button (only for tasks assigned to this manager)

BUDDY DASHBOARD (/buddy/dashboard):
- Same structure as manager but:
  - Shows assigned employees (buddy_id = current user)
  - "Needs help" indicator (pulsing red dot) if any employee has overdue tasks
  - BUDDY_CONFIRMED tasks: "MARK AS DONE" button on relevant tasks
```

---

### COMPONENT 22 — Notification Bell & Panel

```
CONTEXT: Read PRD Section 3 (Notifications). All dashboards complete.

TASK: Build the in-app notification system on the frontend.

1. Notification Bell (shared across all role navbars):
   - Square button, border 4px solid #000
   - Unread count: red (#FF004F) square badge, white text, 800 weight
   - Click → opens notification panel

2. Notification Panel (slide-in drawer from right, NOT a modal):
   - Header: "NOTIFICATIONS" (uppercase 900 weight) + "MARK ALL READ" ghost button
   - Notification list: each item has icon, title, body, timestamp, unread indicator (violet left border)
   - Clicking a notification: marks as read + navigates to relevant page
   - Infinite scroll or "Load more" for older notifications

3. TanStack Query: poll for new notifications every 30 seconds when window is focused.
   On new unread count increase: show browser notification if permission granted.

4. Mark read: optimistic UI (mark read immediately in cache, then call API).
```

---

### COMPONENT 23 — Reports & Settings Pages (P&C)

```
CONTEXT: Read PRD Section 3 (Modules 9 and 10). All other pages complete.

TASK: Build Reports and Settings pages for P&C.

REPORTS PAGE (/pnc/reports):
- NbTabs: Active Onboarding | Completion | Delays | Upcoming Joiners
- Each report:
  - Filter bar: date range, department, stage
  - Data table using NbTable
  - "EXPORT CSV" NbButton (ghost variant) — calls API with Accept: text/csv header, triggers file download

SETTINGS PAGE (/pnc/settings):
- NbTabs: User Management | Notifications | System Health

User Management Tab:
- Table of all PNC/MANAGER/BUDDY users
- "ADD USER" button → inline form (not modal): name, email, role dropdown
- Deactivate button per row (with confirmation)

Notifications Tab:
- Toggle switches for which notification types are enabled
- (Cosmetic for now — can be wired to backend later)

System Health Tab:
- List of failed background jobs (from Dead Letter Queue)
- Each job: job type, error message, failed at timestamp, "RETRY" button
- Call PATCH /api/v1/admin/jobs/:id/retry
```

---

### COMPONENT 24 — Employee Profile Page

```
CONTEXT: Read PRD Section 3 (Employee Module - personal details). 

TASK: Build Employee Profile page at app/(employee)/profile/page.tsx

View mode:
- Square avatar (click to change photo)
- Name, designation, department, DOJ (read-only system fields)
- Personal fields: phone, address, emergency contact name, emergency contact phone
- Bank details section (collapsed by default, expand with button): bank account, IFSC

Edit mode (clicking "EDIT PROFILE" button):
- NbInput for each editable field
- Photo upload: drop zone → pre-signed URL → upload to R2
- Bank account and IFSC: separate "EDIT BANK DETAILS" section with extra confirmation step
- "SAVE CHANGES" (violet NbButton) + "CANCEL" (ghost NbButton)
- On save: success toast, return to view mode

Note: work email and date_of_joining are not editable by employee. Show them as read-only.
```

---

### COMPONENT 25 — CI/CD & Deployment

```
CONTEXT: Read PRD Section 5 (Hosting). All components complete.

TASK: Set up CI/CD pipeline and deployment configuration.

1. GitHub Actions — .github/workflows/ci.yml:
   Triggers: on push to any PR branch
   Steps:
   - pnpm install
   - TypeScript check: pnpm tsc --noEmit (both apps/web and apps/api)
   - Lint: pnpm lint
   - Unit tests: pnpm test
   - Build: pnpm build
   Block PR merge if any step fails.

2. GitHub Actions — .github/workflows/deploy-staging.yml:
   Triggers: on push to main branch
   Steps: install → test → build → deploy to Render (backend) and Vercel (frontend) staging environments

3. GitHub Actions — .github/workflows/deploy-production.yml:
   Triggers: on release tag (v*.*.*)
   Requires: manual approval gate (GitHub Environment protection rule)
   Steps: install → test → build → prisma migrate deploy → deploy to production

4. Render configuration (render.yaml):
   - Web service: apps/api (Node.js, build: pnpm --filter api build, start: node dist/main)
   - Worker service: apps/api (same build, start: node dist/workers/main, env var WORKER_MODE=true)
   - Redis: managed Redis instance with AOF persistence

5. Vercel configuration (vercel.json in apps/web):
   - Framework: nextjs
   - Build command: pnpm --filter web build
   - Environment variables: NEXT_PUBLIC_API_URL (point to Render backend URL)

6. Environment variable checklist (create docs/env-setup.md):
   List every env var needed for production with description and where to get it.
   Never commit actual values. Only .env.example with placeholder values.

7. Database migrations in production:
   Run: pnpm --filter api prisma migrate deploy (NOT migrate dev)
   Seed only runs once on first deploy: check if tasks table is empty before seeding.
```

---

## 10. DEBUG PROMPTS

Use these when something is broken. Copy the relevant prompt and paste the broken code/error alongside it.

---

### DEBUG 1 — General Component Debug

```
You are debugging a component in the NavGurukul Onboarding Platform.

Project context: [paste relevant PRD sections]
Component being debugged: [component name and file path]
Current implementation: [paste the code]
Error or wrong behavior: [describe exactly what is wrong]
Expected behavior: [describe what should happen]

Analyze this component against the PRD requirements:
1. Does it match the data model from PRD Section 6?
2. Does it enforce the correct RBAC from PRD Section 2?
3. Does it handle all edge cases from PRD Section 3?
4. Are all status codes/enum values exactly matching PRD Section 8?
5. Are there any security vulnerabilities?
6. Are there any missing loading states or error states?
7. Does the UI match the Neo-Brutalist spec from PRD Section 4?

List every bug, mismatch, or missing piece with specific line references. Then provide the corrected code.
```

---

### DEBUG 2 — Journey Engine Logic Debug

```
The journey engine is not behaving correctly.

PRD rules for stage advancement (Section 3, Module 3):
- All mandatory tasks in current stage must be APPROVED
- Relevant approval gate must be APPROVED (if one exists for this transition)
- PNC manual override requires: reason note + audit log entry
- Status calculation rules: DELAYED (any task past due, status=PENDING), AT_RISK (task due in <2 days, status=PENDING)

Current journey engine code: [paste journey.service.ts and stage-advance.worker.ts]
Current bug: [describe what is happening incorrectly]

Check:
1. Is the mandatory task check correct? (only mandatory tasks, not optional ones)
2. Is the approval gate check correct? (only if a gate exists for this specific transition)
3. Is the status calculation running after every task change?
4. Is the event emitted correctly after advancement?
5. Are tasks being assigned for the new stage with correct due_date calculation?
6. Is the audit log entry being written on every stage change?

Provide corrected code for any issues found.
```

---

### DEBUG 3 — API Response / Type Mismatch Debug

```
The frontend is receiving unexpected data from the API.

Frontend expected type: [paste the TypeScript interface]
Actual API response: [paste the JSON response or error]
API endpoint: [method + path]
Frontend component calling it: [paste the component code]

Check:
1. Does the API response match the success envelope { success: true, data: T }?
2. Are all enum values matching exactly from @navgurukul/types?
3. Are all nullable fields marked correctly in the TypeScript type?
4. Is the TanStack Query select function transforming data correctly?
5. Is the Axios interceptor handling the response wrapper correctly?

Provide: corrected API response shape, corrected TypeScript type, corrected frontend code.
```

---

### DEBUG 4 — Submission & File Upload Debug

```
The submission or file upload flow is broken.

PRD rules for submissions (Section 3, Module 5):
- At least one of: reflection_text, file_url, link_url must be non-null
- Multiple submissions per task allowed (revision flow)
- NO unique constraint on employee_task_id
- File upload: pre-signed PUT URL, client uploads directly to R2
- After upload: client tells backend the file_url, backend stores it

Current broken code: [paste the submission service and/or frontend upload component]
Error: [describe the exact error]

Check:
1. Is the at-least-one validation in the service layer (not the DB)?
2. Is the previous submission's is_active being set to FALSE before creating new one?
3. Is the version number incrementing correctly?
4. Is the R2 pre-signed URL being generated with correct permissions (PUT for upload)?
5. Is the file_url being stored correctly after client confirms upload?
6. Is the employee_task status being updated to SUBMITTED after successful submission?
7. If AUTO_COMPLETE: is it immediately being approved and triggering stage check?

Provide corrected code.
```

---

### DEBUG 5 — Authentication & Authorization Debug

```
There is an auth or permissions bug.

PRD auth rules (Section 3, Module 1 and Section 2):
- Google OAuth only for staff (no passwords)
- Magic links for pre-joiners
- JWT in HTTP-only cookie
- Role always validated server-side from JWT claims
- assertScope() must run on every employee-scoped endpoint

Current bug: [describe the exact auth issue — e.g., "401 on valid token", "wrong role can access endpoint", "refresh not working"]
Relevant code: [paste the guard, middleware, or service code]

Check:
1. Is the JWT being read from the cookie correctly (not Authorization header)?
2. Is the role in JWT being re-validated against DB on refresh token exchange?
3. Is assertScope() being called correctly and throwing ForbiddenException (not a generic error)?
4. Is the refresh token being rotated (old one invalidated, new one issued)?
5. Is the magic link token being marked consumed after first use?
6. Is the "never reveal if email exists" rule being followed in Google OAuth callback?

Provide corrected code with security fixes.
```

---

### DEBUG 6 — Neo-Brutalist UI Mismatch Debug

```
The UI does not match the Neo-Brutalist design spec.

PRD design rules (Section 4):
- ALL backgrounds: #FFFDF5 (never white, never gray)
- ALL borders: 4px solid #000
- ALL shadows: hard offset (e.g., 8px 8px 0 0 #000) — ZERO blur
- ALL border-radius: 0
- Hover: translateY(-4px) translateX(-2px), shadow grows
- Active: translateY(2px) translateX(2px), shadow collapses
- Transitions: 100ms ease-linear (NEVER ease-in-out, NEVER spring)
- Fonts: Space Grotesk (headings: 900 weight, UPPERCASE)

Current component: [paste the component code]
What looks wrong: [describe the visual problem]

Check every Tailwind class for:
1. Any rounded-* class → must be removed (all corners are 0)
2. Any blur in shadow → must be 0 (e.g., shadow-md = 8px 8px 0 0 #000, NOT 8px 8px 8px #000)
3. Any white or gray background → must be #FFFDF5
4. Any border thinner than 4px → must be 4px solid #000
5. Any ease-in-out or spring transition → must be 100ms ease-linear
6. Font weight below 600 on labels → must be min 700
7. Headings not uppercase → must have text-transform: uppercase

Provide corrected component code.
```

---

### DEBUG 7 — Background Job / Notification Debug

```
A background job or notification is not working.

PRD rules for background jobs (Section 3, Modules 7 and 10):
- ALL external calls (email, R2, AI) must go through BullMQ — never direct from API handler
- Queue: 'communication' for emails
- Queue: 'scheduled_tasks' for cron jobs
- Redis must have AOF persistence (jobs survive Redis restart)
- Retry: exponential backoff for external API failures
- Dead Letter Queue for jobs that fail after max retries

Current broken job: [paste the worker code and the error from Sentry/logs]
Queue name: [which queue]
Error: [paste exact error]

Check:
1. Is the job being enqueued correctly (check Bull-Board or Redis CLI)?
2. Is the worker connected to the correct queue name?
3. Is the SendGrid API key configured correctly in env?
4. Is the retry policy configured (attempts: 3, backoff: { type: 'exponential', delay: 1000 })?
5. Are failed jobs landing in the Dead Letter Queue?
6. Is the notification.worker.ts event listener registered in the NestJS module?

Provide corrected worker code and queue configuration.
```

---

## 11. DEPLOYMENT GUIDE

### Prerequisites
- GitHub repository with pnpm monorepo (Component 0 done)
- Render account
- Vercel account
- Supabase or Neon account (PostgreSQL)
- Cloudflare R2 bucket created
- SendGrid account with verified sender domain
- Google Cloud Console project with OAuth 2.0 credentials

### Step 1: Database Setup
```bash
# On Supabase or Neon: create a new database
# Get the connection string: postgresql://user:password@host:5432/dbname

# Locally, run migrations against production DB:
DATABASE_URL=your_production_url pnpm --filter api prisma migrate deploy

# Seed default tasks (only once):
DATABASE_URL=your_production_url pnpm --filter api prisma db seed
```

### Step 2: Redis Setup
- Create managed Redis on Render with AOF persistence enabled
- Copy the Redis connection URL

### Step 3: Cloudflare R2 Setup
- Create an R2 bucket
- Create API token with R2 read/write permissions
- Copy: account ID, access key ID, secret access key, bucket name

### Step 4: Deploy Backend to Render
- Connect GitHub repo to Render
- Create Web Service: root directory `apps/api`, build `pnpm --filter api build`, start `node dist/main`
- Create Worker Service: same build, start `node dist/workers/main`, env var `WORKER_MODE=true`
- Add all environment variables (see env-setup.md)

### Step 5: Deploy Frontend to Vercel
- Import GitHub repo to Vercel
- Root directory: `apps/web`
- Build command: `pnpm --filter web build`
- Set `NEXT_PUBLIC_API_URL` to Render backend URL

### Step 6: Configure Google OAuth
- In Google Cloud Console: add Vercel domain to authorized redirect URIs
- Format: `https://your-app.vercel.app/api/auth/callback/google`

### Step 7: Verify Deployment
1. Visit `/login` → Google SSO should work
2. Log in as PNC → should reach `/pnc/dashboard`
3. Add a test employee → should trigger magic link email
4. Verify background worker is running: check Render worker service logs

### Production Checklist
- [ ] All env vars set in Render and Vercel (never in code)
- [ ] HTTPS enforced (Render/Vercel do this automatically)
- [ ] Redis AOF persistence enabled
- [ ] Sentry DSN configured for both frontend and backend
- [ ] GitHub Actions CI passes on PR
- [ ] Production deploy requires manual approval (GitHub Environment protection)
- [ ] Database backups enabled (Supabase/Neon Pro handles this)
- [ ] CORS restricted to Vercel frontend domain only

---

*End of PRD — Last Updated: June 2026*