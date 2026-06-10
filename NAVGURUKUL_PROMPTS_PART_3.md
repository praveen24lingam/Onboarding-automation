# NavGurukul Onboarding Platform — Prompts Part 3
# Missing Backend (B3–B12) + Frontend (F2–F6)

## WHERE THIS FITS

Build order: P0 → P1 → B1 → B2 → **[THIS FILE: B3–B12]** → F1 → **[THIS FILE: F2–F6]** → Part 2 (F7 onwards)

---

## BACKEND PROMPTS

### PROMPT B3: Authentication Module

```
CONTEXT:
You are building the auth module for the NavGurukul Onboarding Platform.
Reference: PRD Section 3 Module 1 (Authentication)

Prerequisites: B1 (Database) and B2 (NestJS Foundation) are complete.
Create this module at: apps/api/src/modules/auth/

This module handles:
1. Google OAuth 2.0 login for staff
2. Magic Link login for pre-joining employees
3. JWT access + refresh token management
4. Secure cookie handling
5. Logout

Rules from PRD:
- NO passwords stored anywhere
- Google OAuth is the ONLY login method for staff (PNC, Manager, Buddy)
- Magic Links are for employees who haven't joined yet (no Google account)
- JWT access token TTL: 15 minutes
- Refresh token TTL: 8 hours (EMPLOYEE, MANAGER, BUDDY), 12 hours (PNC)
- Cookies: HTTP-only, Secure, SameSite=Strict
- Never reveal if an email exists or not (always show same error)


PART 1: Module File Structure

Create these files:
apps/api/src/modules/auth/
├── auth.module.ts
├── auth.controller.ts
├── auth.service.ts
├── auth.repository.ts
├── strategies/
│   ├── jwt.strategy.ts
│   ├── jwt-refresh.strategy.ts
│   └── google.strategy.ts
├── dto/
│   ├── magic-link-request.dto.ts
│   └── magic-link-verify.dto.ts
└── auth.spec.ts


PART 2: DTOs

magic-link-request.dto.ts:
- personal_email: string, @IsEmail(), @IsNotEmpty()

magic-link-verify.dto.ts:
- token: string, @IsString(), @IsNotEmpty(), @Length(128, 128)


PART 3: JWT Strategy (strategies/jwt.strategy.ts)

- Reads JWT from cookie named 'access_token'
- Validates: sub (user UUID), role, email, exp
- On valid: fetches user from DB to confirm not deleted (WHERE deleted_at IS NULL)
- On invalid or expired: throws UnauthorizedException
- Attaches user object to request.user


PART 4: JWT Refresh Strategy (strategies/jwt-refresh.strategy.ts)

- Reads refresh token from cookie named 'refresh_token'
- Validates against JWT_REFRESH_SECRET
- Fetches user from DB (confirm active)
- Returns user with refresh token for rotation


PART 5: Google Strategy (strategies/google.strategy.ts)

- Uses passport-google-oauth20
- Scope: ['email', 'profile']
- Callback: /api/v1/auth/google/callback
- On callback:
  1. Look up user by email in DB (WHERE deleted_at IS NULL)
  2. If NOT found: throw ForbiddenException('Your account is not registered. Contact P&C.')
  3. If found but deleted: throw ForbiddenException('Your account has been deactivated.')
  4. Return user object
- IMPORTANT: Same error message shape for both cases — never reveal difference


PART 6: Auth Service (auth.service.ts)

Methods to implement:

generateTokens(user):
  - Creates access token: { sub: user.id, role: user.role, email: user.email }
  - Creates refresh token: { sub: user.id, jti: uuid }
  - Access TTL: 15 minutes
  - Refresh TTL: 8h for EMPLOYEE/MANAGER/BUDDY, 12h for PNC
  - Returns: { accessToken, refreshToken }

setAuthCookies(response, accessToken, refreshToken):
  - Sets cookie 'access_token': httpOnly, secure (in prod), sameSite='strict', maxAge from TTL
  - Sets cookie 'refresh_token': httpOnly, secure (in prod), sameSite='strict', maxAge from TTL

clearAuthCookies(response):
  - Clears both cookies (maxAge: 0)

requestMagicLink(personal_email):
  1. Look up user by personal_email in employee_personal_details table
  2. If not found: return success regardless (don't reveal email existence)
  3. If found: generate 128-char token using crypto.randomBytes(64).toString('hex')
  4. Store in magic_link_tokens table: { userId, token, expiresAt: now + 72h }
  5. Enqueue job to send magic link email (via BullMQ, do NOT send directly)
  6. Return: { message: 'If this email is registered, you will receive a link.' }

verifyMagicLink(token):
  1. Find token in magic_link_tokens WHERE token = ? AND consumed_at IS NULL
  2. If not found: throw UnauthorizedException('Invalid or expired link.')
  3. If expiresAt < now: throw UnauthorizedException('This link has expired. Request a new one.')
  4. Mark consumed: UPDATE magic_link_tokens SET consumed_at = now() WHERE id = ?
  5. Fetch user and return (for session creation)

refreshTokens(userId, refreshToken):
  1. Validate refresh token signature
  2. Fetch user from DB
  3. Generate new tokens
  4. Return new tokens

Rate limiting on requestMagicLink: apply @Throttle(10, 60) decorator (10 requests per 60 seconds)


PART 7: Auth Controller (auth.controller.ts)

Endpoints:

GET /api/v1/auth/google
- @UseGuards(AuthGuard('google'))
- Redirects to Google consent page

GET /api/v1/auth/google/callback
- @UseGuards(AuthGuard('google'))
- Receives user from Google strategy
- Calls generateTokens(user)
- Calls setAuthCookies(response, tokens)
- Redirects to: FRONTEND_URL + role-based path
  - PNC → /pnc/dashboard
  - MANAGER → /manager/dashboard
  - BUDDY → /buddy/dashboard
  - EMPLOYEE → /employee/dashboard

POST /api/v1/auth/magic-link/request
- @Throttle(10, 60)
- Body: MagicLinkRequestDto
- Calls authService.requestMagicLink(dto.personal_email)
- Always returns 200 with same message (security)

GET /api/v1/auth/magic-link/verify
- Query param: token (string, required)
- Calls authService.verifyMagicLink(token)
- On success: setAuthCookies, redirect to /employee/dashboard
- On fail: redirect to /login?error=invalid_link

POST /api/v1/auth/refresh
- @UseGuards(JwtRefreshGuard)
- Calls authService.refreshTokens(user.sub, refreshToken)
- Calls setAuthCookies(response, newTokens)
- Returns: { success: true, data: { message: 'Tokens refreshed' } }

POST /api/v1/auth/logout
- @UseGuards(JwtAuthGuard)
- Calls clearAuthCookies(response)
- Returns: { success: true, data: { message: 'Logged out' } }


PART 8: Auth Module (auth.module.ts)

- Import PassportModule, JwtModule (register with JWT_SECRET from env)
- Register JwtStrategy, JwtRefreshStrategy, GoogleStrategy as providers
- Import ThrottlerModule for rate limiting
- Export JwtAuthGuard for use in other modules


TESTING (auth.spec.ts):
1. requestMagicLink with valid email → returns success, stores token in DB
2. requestMagicLink with invalid email → returns same success (no information leak)
3. verifyMagicLink with valid token → marks consumed, returns user
4. verifyMagicLink with expired token → throws UnauthorizedException
5. verifyMagicLink with consumed token → throws UnauthorizedException
6. verifyMagicLink with non-existent token → throws UnauthorizedException
7. generateTokens for EMPLOYEE → refresh TTL is 8 hours
8. generateTokens for PNC → refresh TTL is 12 hours
9. Logout → clears both cookies


DELIVERABLE:
- Complete auth module with Google OAuth + Magic Links
- JWT access + refresh tokens in HTTP-only cookies
- Rate limiting on magic link endpoint
- Unit tests for token validation edge cases
- Security: never reveals email existence
```

---

### PROMPT B4: Users Module

```
CONTEXT:
You are building the users module.
Reference: PRD Section 3 Module 2 (User Management)

Prerequisites: B3 (Auth module) is complete.
Create this module at: apps/api/src/modules/users/

This module manages PNC, Manager, and Buddy user accounts.
Employee user accounts are created by the Employees module (B5).

Rules:
- All queries MUST filter WHERE deleted_at IS NULL
- Only PNC can create/update/deactivate users
- Cannot deactivate yourself
- Cannot deactivate the last PNC user
- Audit log every write action


PART 1: Module File Structure

apps/api/src/modules/users/
├── users.module.ts
├── users.controller.ts
├── users.service.ts
├── users.repository.ts
├── dto/
│   ├── create-user.dto.ts
│   └── update-user.dto.ts
└── users.spec.ts


PART 2: DTOs

create-user.dto.ts:
- email: string, @IsEmail(), @IsNotEmpty()
- name: string, @IsString(), @IsNotEmpty(), @MaxLength(255)
- role: enum, @IsEnum(['PNC', 'MANAGER', 'BUDDY']) — EMPLOYEE not allowed here

update-user.dto.ts:
- name: string (optional), @IsString(), @IsOptional()
- role: enum (optional), @IsEnum(['PNC', 'MANAGER', 'BUDDY']), @IsOptional()


PART 3: Users Repository (users.repository.ts)

Methods:
- findAll(options: { role?: string; page: number; limit: number }): paginated users WHERE deleted_at IS NULL
- findById(id: string): single user WHERE deleted_at IS NULL, throws NotFoundException if not found
- findByEmail(email: string): single user WHERE deleted_at IS NULL
- create(data: CreateUserDto): creates user, returns created user
- update(id: string, data: UpdateUserDto): updates name/role, sets updatedAt
- softDelete(id: string): sets deleted_at = now()
- countByRole(role: string): counts active users with given role


PART 4: Users Service (users.service.ts)

Methods:
- getMe(userId: string): calls findById(userId)
- getAll(query: { role?, page, limit }): calls findAll(query)
- create(data: CreateUserDto, actor: JwtUser):
  1. Check email not already in use (findByEmail)
  2. If exists: throw ConflictException('Email already registered')
  3. Create user
  4. Log audit: actor created user
  5. Return created user
- update(id: string, data: UpdateUserDto, actor: JwtUser):
  1. Find user (throws if not found)
  2. Update fields
  3. Log audit: actor updated user (oldValues, newValues)
  4. Return updated user
- deactivate(id: string, actor: JwtUser):
  1. Find user (throws if not found)
  2. If id === actor.sub: throw BadRequestException('You cannot deactivate your own account')
  3. If user.role === 'PNC': count PNC users. If count === 1: throw BadRequestException('Cannot deactivate the last PNC account')
  4. Soft delete user
  5. Emit event 'user.deactivated'
  6. Log audit: actor deactivated user
  7. Return { message: 'User deactivated successfully' }


PART 5: Users Controller (users.controller.ts)

All endpoints use @UseGuards(JwtAuthGuard)

GET /api/v1/users/me
- No role restriction
- Returns: current user's profile (@CurrentUser())

GET /api/v1/users
- @Roles('PNC'), @UseGuards(RolesGuard)
- Query params: role (optional), page (default: 1), limit (default: 20)
- Returns: { data: users[], meta: { page, total } }

POST /api/v1/users
- @Roles('PNC'), @UseGuards(RolesGuard)
- Body: CreateUserDto
- Returns: created user with 201 status

PATCH /api/v1/users/:id
- @Roles('PNC'), @UseGuards(RolesGuard)
- Body: UpdateUserDto
- Returns: updated user

DELETE /api/v1/users/:id
- @Roles('PNC'), @UseGuards(RolesGuard)
- Returns: { message: 'User deactivated successfully' }


TESTING (users.spec.ts):
1. getMe returns correct user
2. create user with valid data succeeds
3. create user with duplicate email throws ConflictException
4. create user with role=EMPLOYEE throws validation error
5. deactivate yourself throws BadRequestException
6. deactivate last PNC throws BadRequestException
7. all queries filter deleted users
8. audit log written on create/update/deactivate


DELIVERABLE:
- Users module with CRUD operations
- Soft delete with safety checks
- Audit logging on all writes
- Role-based access control
```

---

### PROMPT B5: Employees Module

```
CONTEXT:
You are building the employees module.
Reference: PRD Section 3 Module 2 (Employee Management)

Prerequisites: B4 (Users module) is complete.
Create at: apps/api/src/modules/employees/

This module manages employee records. Creating an employee automatically:
1. Creates a User record (role=EMPLOYEE)
2. Creates an EmployeeProfile record
3. Creates EmployeePersonalDetails record
4. Creates an OnboardingJourney record
5. Assigns tasks for PRE_BOARDING stage
6. Creates CREDENTIALS_EMAIL_DRAFT approval gate
7. Enqueues magic link email for the employee

Rules:
- PNC: full CRUD on all employees
- MANAGER: read-only on their direct reports
- BUDDY: read-only on assigned employees
- EMPLOYEE: read/write own personal details only
- Bank account number: AES-256 encrypted before storage
- Personal details excluded from list views


PART 1: Module File Structure

apps/api/src/modules/employees/
├── employees.module.ts
├── employees.controller.ts
├── employees.service.ts
├── employees.repository.ts
├── dto/
│   ├── create-employee.dto.ts
│   ├── update-employee.dto.ts
│   └── update-personal-details.dto.ts
└── employees.spec.ts


PART 2: DTOs

create-employee.dto.ts:
- name: @IsString(), @IsNotEmpty()
- workEmail: @IsEmail()
- personalEmail: @IsEmail()
- department: @IsString(), @IsOptional()
- designation: @IsString(), @IsOptional()
- dateOfJoining: @IsDateString()
- managerId: @IsUUID(), @IsOptional()
- buddyId: @IsUUID(), @IsOptional()

update-personal-details.dto.ts (employee fills this themselves):
- phone: @IsString(), @IsOptional()
- address: @IsString(), @IsOptional()
- emergencyContactName: @IsString(), @IsOptional()
- emergencyContactPhone: @IsString(), @IsOptional()
- bankAccountNumber: @IsString(), @IsOptional()
- bankIfsc: @IsString(), @IsOptional()
- profilePhotoUrl: @IsUrl(), @IsOptional()


PART 3: Encryption Helper

Create: apps/api/src/common/helpers/encryption.helper.ts
- Uses Node.js crypto module (AES-256-CBC)
- Key from APP_ENCRYPTION_KEY env var
- Methods: encrypt(plaintext): string, decrypt(ciphertext): string
- Use this ONLY for bankAccountNumber


PART 4: Employees Repository (employees.repository.ts)

Methods:
- findAll(options: { stage?, status?, managerId?, buddyId?, page, limit }): paginated list
  - JOIN users table for email/name
  - Exclude personal details (phone, bank, etc.)
  - Filter by managerId or buddyId if provided
- findById(id: string): full employee with relations (journey, manager, buddy)
  - Include personal details ONLY if called with includePersonal=true
- findByUserId(userId: string): employee by user id
- create(data): creates User + EmployeeProfile + EmployeePersonalDetails + OnboardingJourney atomically in $transaction
- updateProfile(id, data): updates profile fields
- updatePersonalDetails(employeeProfileId, data): updates personal details
  - Encrypts bankAccountNumber before save
- softDeleteEmployee(id): sets user.deleted_at, journey.archived_at, profile.status = ARCHIVED
- assignTasks(employeeProfileId, stageStartedAt): finds all active tasks for PRE_BOARDING stage, creates EmployeeTask records with due_date = stageStartedAt + task.dueDaysFromStageStart


PART 5: Employees Service (employees.service.ts)

Methods:

getAll(query, actor):
  - PNC: no restriction
  - MANAGER: filter managerId = actor.sub
  - BUDDY: filter buddyId = actor.sub
  - EMPLOYEE: throw ForbiddenException

getById(id, actor):
  - Call assertScope(employee, actor)
  - Fetch full employee (includePersonal only if PNC)
  - Return assembled employee profile

create(dto, actor) — PNC ONLY:
  1. Check workEmail not in use
  2. Check personalEmail not in use (across employee_personal_details)
  3. Use $transaction:
     a. Create User (role=EMPLOYEE, email=workEmail)
     b. Create EmployeeProfile (userId, dateOfJoining, department, designation, managerId, buddyId)
     c. Create EmployeePersonalDetails (employeeProfileId, personalEmail)
     d. Create OnboardingJourney (employeeProfileId, startedAt=now())
  4. Assign PRE_BOARDING tasks: call assignTasks(employeeProfileId, dateOfJoining - 3 days)
  5. Create CREDENTIALS_EMAIL_DRAFT approval gate
  6. Emit event 'employee.created' (for notification module to handle magic link)
  7. Audit log
  8. Return created employee

updateProfile(id, dto, actor):
  - PNC: can update all profile fields
  - EMPLOYEE: can only update own personal_details, not profile fields
  - Audit log changes

assignManagers(id, { managerId?, buddyId? }, actor) — PNC ONLY:
  - Update managerId/buddyId
  - Audit log (include old values)

deactivate(id, actor) — PNC ONLY:
  - Set user.deleted_at = now()
  - Set journey.archived_at = now()
  - Set profile.status = 'ARCHIVED'
  - Emit event 'employee.deactivated'
  - Audit log

assertScope(employee, actor):
  - (Copy from PRD Section 2 exactly)
  - PNC: pass
  - MANAGER: employee.managerId === actor.sub → pass
  - BUDDY: employee.buddyId === actor.sub → pass
  - EMPLOYEE: employee.userId === actor.sub → pass
  - Else: throw ForbiddenException


PART 6: Employees Controller (employees.controller.ts)

All endpoints use @UseGuards(JwtAuthGuard)

GET /api/v1/employees
- @UseGuards(JwtAuthGuard)
- Roles: PNC/MANAGER/BUDDY (EMPLOYEE → 403)
- Query: stage, status, page, limit, search
- Returns paginated list

GET /api/v1/employees/:id
- @UseGuards(JwtAuthGuard)
- Roles: all (but scope checked in service)
- Returns full employee profile

POST /api/v1/employees
- @Roles('PNC'), @UseGuards(RolesGuard)
- Body: CreateEmployeeDto
- Returns: created employee (201)

PATCH /api/v1/employees/:id
- @UseGuards(JwtAuthGuard)
- PNC updates profile, EMPLOYEE updates personal details
- Returns: updated employee

PATCH /api/v1/employees/:id/assign
- @Roles('PNC'), @UseGuards(RolesGuard)
- Body: { managerId?, buddyId? }
- Returns: updated employee

DELETE /api/v1/employees/:id
- @Roles('PNC'), @UseGuards(RolesGuard)
- Returns: { message: 'Employee deactivated' }


TESTING (employees.spec.ts):
1. Create employee: creates user + profile + personal + journey in transaction
2. Create employee: duplicate email throws ConflictException
3. PRE_BOARDING tasks assigned on create
4. MANAGER cannot list employees of another manager
5. EMPLOYEE cannot list employees (403)
6. BUDDY can only see assigned employee
7. bankAccountNumber encrypted before storage
8. Deactivate archives journey and soft-deletes user
9. assertScope: PNC passes, wrong manager throws ForbiddenException


DELIVERABLE:
- Complete employee module with full CRUD
- Atomic creation (user + profile + journey in one transaction)
- Scope-based access control
- AES-256 encryption on bank account numbers
- Audit logging on all writes
```

---

### PROMPT B6: Journey Engine Module

```
CONTEXT:
You are building the onboarding journey state machine.
Reference: PRD Section 3 Module 3 (Onboarding Journey Engine)

Prerequisites: B5 (Employees module) is complete.
Create at: apps/api/src/modules/journey/

This is the core engine. It controls stage advancement and employee status.
Read the PRD rules CAREFULLY before writing any code.

Stage order:
PRE_BOARDING → JOINING_DAY → WARM_ONBOARDING → INDUCTION_CHALLENGE → COMPLETED


PART 1: Module File Structure

apps/api/src/modules/journey/
├── journey.module.ts
├── journey.controller.ts
├── journey.service.ts
├── journey.repository.ts
├── stage-advance.worker.ts
├── dto/
│   └── advance-stage.dto.ts
└── journey.spec.ts


PART 2: Stage Map (Define in service)

```typescript
const STAGE_ORDER = [
  'PRE_BOARDING',
  'JOINING_DAY',
  'WARM_ONBOARDING',
  'INDUCTION_CHALLENGE',
  'COMPLETED',
];

// Map of "current stage" → "approval gate needed to advance"
const STAGE_GATE_MAP = {
  'PRE_BOARDING': 'CREDENTIALS_EMAIL_DRAFT',       // Gate needed before JOINING_DAY
  'INDUCTION_CHALLENGE': 'FINAL_ONBOARDING_SIGN_OFF', // Gate needed before COMPLETED
  // JOINING_DAY → WARM_ONBOARDING needs JOINING_DAY_CHECKLIST gate
  'JOINING_DAY': 'JOINING_DAY_CHECKLIST',
};

function getNextStage(currentStage: string): string | null {
  const idx = STAGE_ORDER.indexOf(currentStage);
  if (idx === -1 || idx === STAGE_ORDER.length - 1) return null;
  return STAGE_ORDER[idx + 1];
}
```


PART 3: Journey Repository (journey.repository.ts)

Methods:
- findByEmployeeId(employeeProfileId): returns journey with tasks summary
- findAllMandatoryTasksForStage(employeeProfileId, stage): returns tasks where isMandatory=true
- checkGate(employeeProfileId, gateType): returns approval gate record
- advanceStage(employeeProfileId, newStage): updates currentStage in employee_profiles, updates journey if COMPLETED
- setStatus(employeeProfileId, status): updates status in employee_profiles
- assignTasksForStage(employeeProfileId, stage, stageStartedAt):
  - Find all active tasks WHERE stage = ? ORDER BY sequenceOrder
  - Create EmployeeTask records for each: { employeeProfileId, taskId, status='PENDING', dueDate = stageStartedAt + task.dueDaysFromStageStart, stageStartedAt }
  - Skip if task already assigned (upsert pattern)


PART 4: Journey Service (journey.service.ts)

checkAndAdvanceStage(employeeProfileId):
  This is the CORE function. Called after any task approval or gate approval.

  Algorithm:
  1. Fetch employee (currentStage, status)
  2. If status = 'ARCHIVED': return (do nothing)
  3. Get all mandatory tasks for currentStage
  4. If ANY mandatory task is NOT 'APPROVED': return (not ready)
  5. Check if a gate exists for this stage transition (from STAGE_GATE_MAP)
  6. If gate exists:
     a. Fetch gate record
     b. If gate status = 'PENDING': set employee status = 'BLOCKED', notify PNC, return
     c. If gate status = 'REJECTED': set employee status = 'BLOCKED', notify PNC, return
     d. If gate status = 'APPROVED': continue
  7. Get nextStage = getNextStage(currentStage)
  8. If no nextStage: journey is already completed
  9. Set employee.currentStage = nextStage
  10. Set stageStartedAt = now()
  11. Assign tasks for nextStage: assignTasksForStage(employeeProfileId, nextStage, stageStartedAt)
  12. If nextStage = 'COMPLETED': set journey.completedAt = now(), emit 'journey.completed'
  13. Emit event 'stage.advanced' with { employeeProfileId, fromStage, toStage }
  14. Audit log with reason = 'Auto-advancement: all mandatory tasks approved'
  15. Recalculate status

calculateStatus(employeeProfileId):
  - Fetch all PENDING employee tasks
  - If any task's dueDate < now(): return 'DELAYED'
  - If any task's dueDate < now() + 2 days: return 'AT_RISK'
  - If status is manually set to 'BLOCKED': return 'BLOCKED' (don't override manual blocks)
  - Else: return 'ON_TRACK'
  - Update employee.status with result

manualAdvanceStage(employeeProfileId, reason, actor):
  - PNC only
  - Validate reason is not empty
  - Get nextStage
  - Set currentStage = nextStage
  - Assign tasks for new stage
  - Audit log with reason
  - Emit 'stage.advanced'

manualBlock(employeeProfileId, reason, actor):
  - PNC only
  - Set status = 'BLOCKED'
  - Audit log with reason
  - Emit 'stage.blocked'

getJourney(employeeProfileId, actor):
  - assertScope(employee, actor)
  - Return journey with all stages, tasks per stage, completion %


PART 5: Journey Controller (journey.controller.ts)

GET /api/v1/journey/:employeeProfileId
- @UseGuards(JwtAuthGuard)
- Scope checked in service
- Returns full journey with stages, tasks, timestamps

POST /api/v1/journey/:employeeProfileId/advance
- @Roles('PNC'), @UseGuards(RolesGuard)
- Body: { reason: string } (@IsString, @IsNotEmpty, @MinLength(10))
- Calls manualAdvanceStage
- Returns updated employee

POST /api/v1/journey/:employeeProfileId/block
- @Roles('PNC'), @UseGuards(RolesGuard)
- Body: { reason: string }
- Calls manualBlock
- Returns updated employee


PART 6: Stage Advance Worker (stage-advance.worker.ts)

BullMQ worker on 'stage_advance' queue.
Also runs daily cron to recalculate all employee statuses.

processJob(job):
  - If job.name = 'check_advancement': call checkAndAdvanceStage(job.data.employeeProfileId)
  - If job.name = 'recalculate_status': call calculateStatus(job.data.employeeProfileId)
  - If job.name = 'recalculate_all': fetch all non-archived employees, enqueue recalculate_status for each

Daily cron (runs at 6am every day):
  - Enqueue 'recalculate_all' job on stage_advance queue


TESTING (journey.spec.ts):
1. All mandatory tasks approved + gate approved → stage advances
2. All tasks approved but gate pending → status becomes BLOCKED
3. Not all tasks approved → stage does NOT advance
4. Manual advance by PNC with reason → works, writes audit log
5. Manual advance without reason → throws BadRequestException
6. calculateStatus: overdue task → DELAYED
7. calculateStatus: task due in 1 day → AT_RISK
8. calculateStatus: no issues → ON_TRACK
9. Tasks assigned for new stage on advancement
10. 'stage.advanced' event emitted on advancement


DELIVERABLE:
- Core journey state machine
- Automatic stage advancement
- Status calculation (DELAYED/AT_RISK/ON_TRACK/BLOCKED)
- Manual override by PNC with audit trail
- Daily status recalculation worker
```

---

### PROMPT B7: Tasks & Employee Tasks Module

```
CONTEXT:
You are building the tasks catalog and employee task management.
Reference: PRD Section 3 Module 4 (Task Management)

Prerequisites: B6 (Journey module) is complete.
Create at:
- apps/api/src/modules/tasks/
- apps/api/src/modules/employee-tasks/


PART 1: Tasks Module (template catalog)

apps/api/src/modules/tasks/
├── tasks.module.ts
├── tasks.controller.ts
├── tasks.service.ts
├── tasks.repository.ts
└── dto/
    ├── create-task.dto.ts
    └── update-task.dto.ts

create-task.dto.ts fields:
- slug: @IsString(), @IsNotEmpty(), @Matches(/^[a-z0-9-]+$/)
- title: @IsString(), @IsNotEmpty()
- description: @IsString(), @IsNotEmpty()
- stage: @IsEnum(OnboardingStage) from @navgurukul/types
- sequenceOrder: @IsInt(), @Min(1)
- reviewType: @IsEnum(ReviewType)
- submissionType: @IsEnum(['TEXT', 'FILE', 'LINK', 'NONE'])
- dueDaysFromStageStart: @IsInt(), @Min(1)
- isMandatory: @IsBoolean()

Tasks Endpoints (PNC only):
- GET /api/v1/tasks?stage=&isActive= → paginated task list
- POST /api/v1/tasks → create task (slug must be unique)
- PATCH /api/v1/tasks/:id → update task
- PATCH /api/v1/tasks/:id/toggle → toggle isActive (active ↔ inactive)


PART 2: Employee Tasks Module

apps/api/src/modules/employee-tasks/
├── employee-tasks.module.ts
├── employee-tasks.controller.ts
├── employee-tasks.service.ts
├── employee-tasks.repository.ts
└── employee-tasks.spec.ts

Employee Tasks Repository methods:
- findAllForEmployee(employeeProfileId): all tasks with relations (task template), grouped by stage
- findOne(employeeProfileId, taskId): single employee task with submissions
- confirmTask(employeeTaskId, status): sets status=APPROVED, completedAt=now()

Employee Tasks Service:
- getTasksForEmployee(employeeProfileId, actor):
  - assertScope(employee, actor)
  - Return all tasks grouped by stage: { stage: string, tasks: EmployeeTask[] }[]

- getTaskDetail(employeeProfileId, taskId, actor):
  - assertScope(employee, actor)
  - Return single task with all submissions

- confirmTask(employeeProfileId, taskId, actor):
  - MANAGER_CONFIRMED: only actor who is the assigned manager can call
  - BUDDY_CONFIRMED: only actor who is the assigned buddy can call
  - PNC: can confirm any
  - Set status = 'APPROVED', completedAt = now()
  - Enqueue 'check_advancement' job on stage_advance queue
  - Audit log
  - Return updated task

Employee Tasks Endpoints:
- GET /api/v1/employee-tasks/:employeeProfileId → all tasks grouped by stage (scope checked)
- GET /api/v1/employee-tasks/:employeeProfileId/:taskId → single task detail (scope checked)
- PATCH /api/v1/employee-tasks/:employeeProfileId/:taskId/confirm → confirm completion
  - Body: {} (no body required)
  - Validates caller has correct role (MANAGER for MANAGER_CONFIRMED, etc.)


TESTING (employee-tasks.spec.ts):
1. MANAGER can confirm MANAGER_CONFIRMED task for their own employee
2. MANAGER cannot confirm BUDDY_CONFIRMED task
3. Wrong manager (not assigned) cannot confirm task
4. After confirmation: status = APPROVED
5. After confirmation: stage advancement check triggered


DELIVERABLE:
- Tasks catalog module (PNC admin)
- Employee tasks module with confirmation workflow
- Role-based task confirmation
- Stage advancement triggered on task approval
```

---

### PROMPT B8: Submissions Module

```
CONTEXT:
You are building the submissions module.
Reference: PRD Section 3 Module 5 (Submission Management)

Prerequisites: B7 (Tasks module) is complete.
Create at: apps/api/src/modules/submissions/

Rules (CRITICAL):
- At least one of reflection_text, file_url, link_url must be non-null (enforce in SERVICE not DB)
- NO unique constraint on employee_task_id — multiple submissions allowed for revisions
- When employee resubmits: old submission.is_active = false, new one has incremented version
- File uploads: pre-signed PUT URL pattern. Client uploads directly to Cloudflare R2.
- Backend NEVER handles raw file bytes.
- AUTO_COMPLETE review type: submitting immediately approves


PART 1: Module File Structure

apps/api/src/modules/submissions/
├── submissions.module.ts
├── submissions.controller.ts
├── submissions.service.ts
├── submissions.repository.ts
├── dto/
│   ├── create-submission.dto.ts
│   └── review-submission.dto.ts
└── submissions.spec.ts


PART 2: DTOs

create-submission.dto.ts:
- reflectionText: @IsString(), @IsOptional()
- fileUrl: @IsUrl(), @IsOptional()
- linkUrl: @IsUrl(), @IsOptional()
NOTE: At least one must be present — validate in SERVICE after DTO validation

review-submission.dto.ts:
- action: @IsEnum(['APPROVE', 'REQUEST_REVISION'])
- notes: @IsString(), @IsOptional(), @MaxLength(1000)


PART 3: Submissions Repository (submissions.repository.ts)

Methods:
- findAllPendingReview(page, limit): all submissions WHERE reviewStatus='PENDING', includes task name, employee name, submitted date
- findById(id): single submission with employee task, task template, employee profile
- findActiveForTask(employeeTaskId): single active submission (is_active=true)
- getMaxVersion(employeeTaskId): returns max version number for this task
- deactivateAll(employeeTaskId): sets is_active=false for all submissions of this task
- createSubmission(data): creates new submission record
- updateReviewStatus(id, status, reviewerId, notes): updates review fields


PART 4: Submissions Service (submissions.service.ts)

Methods:

getPendingReview(page, limit, actor):
  - PNC only
  - Returns paginated pending submissions with employee/task info

getById(id, actor):
  - PNC: can view any
  - EMPLOYEE: can only view own submissions
  - Others: throw ForbiddenException

submit(employeeTaskId, dto, actor):
  1. Verify actor is the EMPLOYEE who owns this task
  2. Fetch employee task (confirm status != 'APPROVED')
  3. Validate: at least one of reflectionText, fileUrl, linkUrl is non-null
     If all null: throw BadRequestException('At least one of text, file, or link is required')
  4. Get current max version for this task
  5. Set old submission is_active = false (deactivateAll)
  6. Create new submission: version = maxVersion + 1, is_active = true
  7. Set employee task status = 'SUBMITTED'
  8. If task.reviewType === 'AUTO_COMPLETE':
     a. Set submission reviewStatus = 'APPROVED'
     b. Set employee task status = 'APPROVED', completedAt = now()
     c. Enqueue 'check_advancement' job
     d. Return immediately
  9. If task.reviewType === 'MANUAL_REVIEW':
     a. Emit event 'submission.created' (notification module handles PNC email)
  10. Audit log
  11. Return created submission

review(id, dto, actor):
  - PNC only
  1. Fetch submission (throws if not found)
  2. Fetch employee task
  3. If dto.action === 'APPROVE':
     a. Set submission.reviewStatus = 'APPROVED', reviewedAt = now(), reviewerId = actor.sub, reviewerNotes = dto.notes
     b. Set employee task status = 'APPROVED', completedAt = now()
     c. Enqueue 'check_advancement' job on stage_advance queue
     d. Emit 'task.approved' event
  4. If dto.action === 'REQUEST_REVISION':
     a. Set submission.reviewStatus = 'REVISION_REQUESTED', reviewedAt, reviewerId, reviewerNotes
     b. Set employee task status = 'REVISION_REQUESTED'
     c. Emit 'task.revision_requested' event
  5. Audit log
  6. Return updated submission

getUploadUrl(fileType, actor):
  - Any authenticated user
  - Validate fileType: allowed only ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg', 'mp4']
  - Generate pre-signed PUT URL using Cloudflare R2 S3-compatible API
  - Key: uploads/[employeeId]/[timestamp]-[random].ext
  - URL TTL: 5 minutes
  - Returns: { uploadUrl: string, fileUrl: string }


PART 5: R2 Helper (common/helpers/r2.helper.ts)

Use @aws-sdk/client-s3 and @aws-sdk/s3-request-presigner (S3-compatible):
- Config: endpoint = https://[R2_ACCOUNT_ID].r2.cloudflarestorage.com
- Credentials: R2_ACCESS_KEY, R2_SECRET_KEY
- Region: 'auto'
- Method: generatePresignedPutUrl(key: string, contentType: string, ttlSeconds: number): Promise<string>
- Method: getPublicUrl(key: string): string (public URL format for viewing files)


PART 6: Submissions Controller (submissions.controller.ts)

GET /api/v1/submissions?page=&limit=&status=
- @Roles('PNC')
- Returns paginated submissions pending review

GET /api/v1/submissions/upload-url?fileType=pdf
- @UseGuards(JwtAuthGuard)
- Returns pre-signed upload URL

GET /api/v1/submissions/:id
- @UseGuards(JwtAuthGuard)
- Returns single submission (scope checked in service)

POST /api/v1/submissions/:employeeTaskId
- @UseGuards(JwtAuthGuard)
- Body: CreateSubmissionDto
- Returns: created submission (201)

PATCH /api/v1/submissions/:id/review
- @Roles('PNC')
- Body: ReviewSubmissionDto
- Returns: updated submission


TESTING (submissions.spec.ts):
1. Submit with only text → success
2. Submit with only file → success
3. Submit with only link → success
4. Submit with all null → BadRequestException
5. Submit second time → deactivates first, version increments
6. AUTO_COMPLETE: immediately approved after submit
7. MANUAL_REVIEW: PNC notified after submit
8. PNC approve → task status = APPROVED, stage check triggered
9. PNC request revision → task status = REVISION_REQUESTED
10. Employee cannot review their own submission


DELIVERABLE:
- Submissions module with create/review workflow
- Revision history (multiple submissions per task)
- Auto-complete support
- Cloudflare R2 pre-signed URL generation
- Audit logging on all actions
```

---

### PROMPT B9: Approval Gates Module

```
CONTEXT:
You are building the approval gates module.
Reference: PRD Section 3 Module 6 (Approval Gates)

Prerequisites: B8 (Submissions) is complete.
Create at: apps/api/src/modules/approval-gates/

Three gates exist:
1. CREDENTIALS_EMAIL_DRAFT — created when employee is added (PRE_BOARDING)
2. JOINING_DAY_CHECKLIST — created when JOINING_DAY stage starts
3. FINAL_ONBOARDING_SIGN_OFF — created when INDUCTION_CHALLENGE is complete

Gates are created automatically by the Journey Engine.
This module handles viewing and approving/rejecting gates.


PART 1: Module File Structure

apps/api/src/modules/approval-gates/
├── approval-gates.module.ts
├── approval-gates.controller.ts
├── approval-gates.service.ts
├── approval-gates.repository.ts
└── dto/
    └── review-gate.dto.ts

review-gate.dto.ts:
- status: @IsEnum(['APPROVED', 'REJECTED'])
- notes: @IsString(), @IsOptional()


PART 2: Approval Gates Repository

Methods:
- findAllForEmployee(employeeProfileId): all gates for employee
- findById(id): single gate
- createGate(employeeProfileId, gateType): creates gate with status='PENDING'
- updateGate(id, status, reviewedBy, notes): updates gate status


PART 3: Approval Gates Service

Methods:

getGatesForEmployee(employeeProfileId, actor):
  - PNC, assigned MANAGER, and assigned BUDDY can view
  - assertScope check
  - Returns all gates for employee with status

reviewGate(id, dto, actor):
  - PNC only
  1. Fetch gate
  2. If gate.status !== 'PENDING': throw BadRequestException('Gate already reviewed')
  3. Update gate: status=dto.status, reviewedBy=actor.sub, reviewedAt=now(), notes=dto.notes
  4. If APPROVED: enqueue 'check_advancement' job for this employee
  5. If REJECTED: set employee status = BLOCKED
  6. Emit event 'gate.reviewed' with { employeeProfileId, gateType, status }
  7. Audit log
  8. Return updated gate

createGateForEmployee(employeeProfileId, gateType):
  - Called by Journey Engine, not via API
  - Upsert pattern (don't create duplicate if already exists)
  - Returns created gate


PART 4: Approval Gates Controller

GET /api/v1/approval-gates/:employeeProfileId
- @UseGuards(JwtAuthGuard)
- Scope checked in service
- Returns all gates for employee

PATCH /api/v1/approval-gates/:id
- @Roles('PNC')
- Body: ReviewGateDto
- Returns updated gate


DELIVERABLE:
- Approval gates viewing and review
- Automatic stage advancement trigger on gate approval
- Audit logging
```

---

### PROMPT B10: Notifications Module & BullMQ Workers

```
CONTEXT:
You are building the notifications system and background job workers.
Reference: PRD Section 3 Module 7 (Notifications)

Prerequisites: B9 (Approval Gates) is complete.
Create at:
- apps/api/src/modules/notifications/
- apps/api/src/workers/

CRITICAL RULE from PRD:
ALL external calls (SendGrid email, etc.) must go through BullMQ queue.
NEVER call SendGrid directly from an API handler or service.


PART 1: Module File Structure

apps/api/src/modules/notifications/
├── notifications.module.ts
├── notifications.controller.ts
├── notifications.service.ts
├── notifications.repository.ts
└── notifications.spec.ts

apps/api/src/workers/
├── notification.worker.ts    ← processes 'communication' queue
├── deadline.worker.ts        ← daily cron job
├── stage-advance.worker.ts   ← already created in B6


PART 2: Notification Repository

Methods:
- createNotification(data: { userId, type, title, body, relatedEntityType?, relatedEntityId? })
- findAllForUser(userId, page, limit): unread first, then older
- markAsRead(id, userId): only marks if belongs to user
- markAllAsRead(userId): marks all unread as read for user
- getUnreadCount(userId): count of unread notifications


PART 3: Notification Service

Methods:
- getNotifications(userId, page, limit): returns paginated with unread count
- markRead(id, actor): marks single notification as read
- markAllRead(actor): marks all as read

Enqueue methods (these add jobs to BullMQ queue, NOT send directly):
- enqueueSendEmail(to, templateId, variables): adds job to 'communication' queue
- enqueueInAppNotification(userId, type, title, body, entityType?, entityId?): adds to queue


PART 4: Notification Worker (workers/notification.worker.ts)

BullMQ Worker processing 'communication' queue.

Processes these job types:

'send_email':
  - data: { to: string, templateId: string, variables: object }
  - Calls SendGrid dynamic template API
  - On failure: retry 3 times with exponential backoff (1s, 2s, 4s)
  - After 3 failures: job moves to Dead Letter Queue

'send_in_app_notification':
  - data: { userId, type, title, body, relatedEntityType?, relatedEntityId? }
  - Calls notificationsRepository.createNotification(data)

Email templates needed in SendGrid (create these as dynamic templates):
- 'welcome_employee': variables: { name, loginUrl }
- 'magic_link': variables: { name, magicLinkUrl, expiresIn }
- 'task_assigned': variables: { name, taskTitle, dueDate, taskUrl }
- 'task_approved': variables: { name, taskTitle }
- 'task_revision_requested': variables: { name, taskTitle, reviewerNotes }
- 'stage_advanced': variables: { name, newStage }
- 'submission_pending_review': variables: { pncName, employeeName, taskTitle, reviewUrl }
- 'escalation_manager': variables: { managerName, employeeName, taskTitle, daysOverdue }
- 'escalation_buddy': variables: { buddyName, employeeName, taskTitle, daysOverdue }


PART 5: Event Listeners (in notification.service.ts or a separate event-listener.ts)

Listen to events emitted by other modules (use @OnEvent decorator from @nestjs/event-emitter):

@OnEvent('employee.created'):
  - Enqueue send_email: magic_link template to employee's personal email
  - Enqueue in-app notification to PNC: "New employee [Name] added"

@OnEvent('task.approved'):
  - Enqueue send_email: task_approved template to employee

@OnEvent('task.revision_requested'):
  - Enqueue send_email: task_revision_requested template to employee

@OnEvent('stage.advanced'):
  - Enqueue send_email: stage_advanced template to employee

@OnEvent('submission.created'):
  - Enqueue send_email: submission_pending_review to all PNC users
  - Enqueue in-app notification to all PNC users

@OnEvent('stage.blocked'):
  - Enqueue in-app notification to all PNC users: "[Name] is BLOCKED"


PART 6: Deadline Worker (workers/deadline.worker.ts)

Runs daily at 6am (BullMQ cron job).

Algorithm:
1. Fetch all employee tasks WHERE status='PENDING' AND dueDate < now() + 5 days
2. For each task:
   a. Calculate daysOverdue = Math.floor((now() - task.dueDate) / 86400000)
   b. If daysOverdue === 0: enqueue task_reminder email to employee
   c. If daysOverdue === 3: enqueue escalation email to manager AND buddy
   d. If daysOverdue === 5: create DELAYED alert notification for all PNC users
3. Recalculate employee status for all affected employees
4. Update status in DB


PART 7: Notifications Controller (notifications.controller.ts)

GET /api/v1/notifications?page=&limit=
- @UseGuards(JwtAuthGuard)
- Returns notifications for current user (unread first, paginated)
- Response includes: data (notifications[]), meta (unreadCount)

PATCH /api/v1/notifications/:id/read
- @UseGuards(JwtAuthGuard)
- Returns updated notification

PATCH /api/v1/notifications/read-all
- @UseGuards(JwtAuthGuard)
- Returns: { message: 'All notifications marked as read' }


TESTING:
1. Event 'employee.created' triggers magic link email enqueue
2. Event 'task.approved' triggers email enqueue
3. Email job fails 3 times → moves to DLQ
4. Deadline worker identifies overdue tasks
5. Day 0: reminder sent to employee
6. Day 3: escalation sent to manager + buddy
7. Mark read only works for own notifications
8. Unread count decrements on markRead


DELIVERABLE:
- In-app notification system (bell icon backend)
- BullMQ email worker with SendGrid
- Event-driven notifications (listen to domain events)
- Daily deadline escalation cron
- Dead Letter Queue for failed jobs
```

---

### PROMPT B11: Reports Module

```
CONTEXT:
You are building the reports module for PNC.
Reference: PRD Section 3 Module 9 (Reports)

Prerequisites: B10 (Notifications) is complete.
Create at: apps/api/src/modules/reports/

All reports are PNC-only.
All reports support: date range filter, stage filter, department filter, CSV export.


PART 1: Module File Structure

apps/api/src/modules/reports/
├── reports.module.ts
├── reports.controller.ts
├── reports.service.ts
└── reports.repository.ts


PART 2: Reports Repository

Methods:
- getActiveOnboarding(filters): employees not archived, grouped by stage
- getCompletionReport(filters): completed employees with completion date and duration in days
- getDelayReport(filters): DELAYED employees with task details and days overdue per task
- getUpcomingJoiners(filters): employees with dateOfJoining in next 30 days

Filters shape for all: { startDate?, endDate?, stage?, department?, page, limit }


PART 3: Reports Service

Methods:
- activeOnboarding(filters, actor)
- completionReport(filters, actor)
- delayReport(filters, actor)
- upcomingJoiners(actor)

CSV generation:
- Utility function: convertToCsv(headers: string[], rows: object[]): string
- Returns CSV string that controller can return with text/csv content type


PART 4: Reports Controller

All endpoints:
- @Roles('PNC'), @UseGuards(JwtAuthGuard, RolesGuard)
- Query params: startDate, endDate, stage, department, page, limit
- If request Accept header is 'text/csv': return CSV file download
  - Set response header: Content-Type: text/csv
  - Set response header: Content-Disposition: attachment; filename="report.csv"
- Else: return JSON with pagination meta

GET /api/v1/reports/active-onboarding
GET /api/v1/reports/completion
GET /api/v1/reports/delays
GET /api/v1/reports/upcoming-joiners


DELIVERABLE:
- 4 reports with filters
- CSV export support
- Pagination
```

---

### PROMPT B12: Audit Module

```
CONTEXT:
You are building the audit logging module.
Reference: PRD Section 3 Module 10 (Settings/Audit)

Prerequisites: All other backend modules are complete.
Create at: apps/api/src/modules/audit/

Rules:
- Audit logs are WRITE-ONLY — no UPDATE, no DELETE, only INSERT and SELECT
- Every write action in the system must call AuditService.log()
- This module provides the API to read audit logs (PNC only)


PART 1: Module File Structure

apps/api/src/modules/audit/
├── audit.module.ts
├── audit.controller.ts
├── audit.service.ts
└── audit.repository.ts


PART 2: Audit Repository

Methods:
- log(data: { actorId, action, entityType, entityId, oldValues?, newValues?, reason? }): INSERT only
- findAll(filters: { actorId?, entityType?, entityId?, action?, startDate?, endDate?, page, limit }): paginated read


PART 3: Audit Service

Methods:
- log(data): calls repository.log — this is the method ALL other services call
- getAll(filters, actor): PNC only, calls repository.findAll


PART 4: Audit Controller

GET /api/v1/audit
- @Roles('PNC')
- Query params: actorId, entityType, entityId, action, startDate, endDate, page, limit
- Returns paginated audit logs with actor name joined

GET /api/v1/admin/jobs → list of dead letter queue jobs (for system health)
PATCH /api/v1/admin/jobs/:id/retry → retry failed job from DLQ


PART 5: AuditService is a Shared Service

Export AuditService from AuditModule.
Import AuditModule in every other module that does writes.
Example usage in employees.service.ts:
```typescript
constructor(private auditService: AuditService) {}

async deactivate(...) {
  // ... do the work ...
  await this.auditService.log({
    actorId: actor.sub,
    action: 'EMPLOYEE_DEACTIVATED',
    entityType: 'EmployeeProfile',
    entityId: employee.id,
    oldValues: { status: 'ON_TRACK' },
    newValues: { status: 'ARCHIVED' },
    reason: 'Deactivated by PNC',
  });
}
```

Standard action names to use consistently:
- USER_CREATED, USER_UPDATED, USER_DEACTIVATED
- EMPLOYEE_CREATED, EMPLOYEE_UPDATED, EMPLOYEE_DEACTIVATED
- EMPLOYEE_MANAGER_REASSIGNED, EMPLOYEE_BUDDY_REASSIGNED
- STAGE_ADVANCED, STAGE_BLOCKED
- TASK_CONFIRMED, TASK_APPROVED, TASK_REVISION_REQUESTED
- SUBMISSION_CREATED, SUBMISSION_REVIEWED
- APPROVAL_GATE_REVIEWED


DELIVERABLE:
- Write-only audit log service used by all modules
- Readable audit trail for PNC (with filters)
- Dead Letter Queue viewer in admin endpoints
```

---

## FRONTEND PROMPTS

### PROMPT F2: Full Component Library

```
CONTEXT:
You are building the complete Swiss-design component library.
Reference: Design System document (Swiss International Style)

Prerequisites: F1 (Tailwind foundation) is complete.
Create at: apps/web/components/ui/

All components follow the Swiss International design rules:
- NO rounded corners (border-radius: 0 everywhere)
- Borders: 2px or 4px solid black
- Hard offset shadows (no blur)
- Colors: white/black/muted-gray/swiss-red (#FF3000)
- Font: Inter, weight 400–900
- Uppercase text on headings/labels
- Transitions: 200ms ease-out, NO springs


COMPONENT 1: Button (components/ui/Button.tsx)

Props interface:
```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}
```

Variant styles:
- primary: bg-swiss-black text-white border-4 border-swiss-black hover:bg-swiss-accent hover:border-swiss-accent
- secondary: bg-white text-swiss-black border-4 border-swiss-black hover:bg-swiss-muted
- ghost: bg-transparent text-swiss-black border-4 border-swiss-black hover:bg-swiss-black hover:text-white
- danger: bg-swiss-accent text-white border-4 border-swiss-accent hover:opacity-90

All buttons:
- border-radius: 0 (use className="rounded-none" or configure Tailwind)
- shadow: 4px 4px 0px 0px rgba(0,0,0,0.2) (no blur)
- font-weight: 800
- text-transform: uppercase
- letter-spacing: 0.05em
- transition: all 200ms ease-out
- hover: translateY(-2px), shadow grows to 6px 6px
- active: translateY(1px), shadow shrinks
- disabled: opacity-40, cursor-not-allowed, no hover effects
- loading: show spinner inline, text hidden

Sizes:
- sm: px-4 py-2 text-xs
- md: px-6 py-3 text-sm (default)
- lg: px-8 py-4 text-base


COMPONENT 2: Input (components/ui/Input.tsx)

Props interface:
```typescript
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}
```

Styling:
- Wrapper: flex flex-col gap-1
- Label: text-xs font-black uppercase tracking-widest text-swiss-black
- Input: w-full border-4 border-swiss-black bg-white px-4 py-3 text-sm font-medium
  border-radius: 0
  focus: outline-none, bg-yellow-100 (or a very light yellow), border stays black
  error: border-swiss-accent bg-red-50
  disabled: opacity-50 cursor-not-allowed bg-swiss-muted
- Error message: text-xs font-bold text-swiss-accent uppercase mt-1 border-l-4 border-swiss-accent pl-2
- Hint: text-xs text-gray-500 mt-1


COMPONENT 3: Textarea (components/ui/Textarea.tsx)

Same as Input but renders <textarea> with min-height: 160px.
Props: same as Input plus rows?: number


COMPONENT 4: Card (components/ui/Card.tsx)

Props interface:
```typescript
interface CardProps {
  children: React.ReactNode;
  className?: string;
  header?: React.ReactNode;
  interactive?: boolean; // adds hover effect
  accent?: 'red' | 'black' | 'none';
}
```

Styling:
- Base: border-4 border-swiss-black bg-white
- Shadow: 4px 4px 0px 0px rgba(0,0,0,0.15)
- Header (if provided): border-b-4 border-swiss-black px-6 py-4 font-black uppercase text-sm tracking-widest
- Body: p-6
- Interactive variant: cursor-pointer hover:translate-y-[-2px] hover:shadow-lg transition-all duration-200 ease-out
- Accent strip (if accent!='none'): 4px top border in accent color (replace border-swiss-black at top with accent color)


COMPONENT 5: Badge (components/ui/Badge.tsx)

Props interface:
```typescript
interface BadgeProps {
  variant: 'success' | 'warning' | 'error' | 'info' | 'default';
  size?: 'sm' | 'md';
  children: React.ReactNode;
}
```

Styling (all: no border-radius, uppercase, font-extrabold):
- success: bg-green-600 text-white border-2 border-green-800
- warning: bg-yellow-400 text-black border-2 border-yellow-600
- error: bg-swiss-accent text-white border-2 border-red-800
- info: bg-blue-600 text-white border-2 border-blue-800
- default: bg-swiss-muted text-black border-2 border-swiss-black


COMPONENT 6: Modal (components/ui/Modal.tsx)

Props interface:
```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  footer?: React.ReactNode;
}
```

Implementation:
- Use React Portal (createPortal into document.body)
- Backdrop: fixed inset-0 bg-black/70 z-50 (NO blur — backdrop-blur is banned)
- Modal container: fixed centered, bg-white, border-4 border-swiss-black, shadow-[12px_12px_0px_0px_rgba(0,0,0,0.3)]
- Header: bg-swiss-black text-white px-6 py-4 flex items-center justify-between
  - Title: font-black uppercase tracking-widest
  - Close button: X icon, hover:bg-swiss-accent transition-colors
- Body: p-6
- Footer (if provided): border-t-4 border-swiss-black p-6 flex gap-4 justify-end
- Animation: use Framer Motion with initial={{opacity:0, y:-8}} animate={{opacity:1, y:0}} transition={{duration:0.15, ease:'easeOut'}}
- Close on backdrop click and Escape key
- Trap focus inside modal (use focus-trap-react or custom)
- Block body scroll when open


COMPONENT 7: Table (components/ui/Table.tsx)

Props interface:
```typescript
interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
}
```

Styling:
- Table wrapper: border-4 border-swiss-black overflow-x-auto
- Table: w-full border-collapse
- thead: bg-swiss-black text-white
  - th: px-6 py-4 text-left text-xs font-black uppercase tracking-widest
- tbody tr: border-b-2 border-swiss-black bg-white hover:bg-swiss-muted transition-colors cursor-pointer (if onRowClick)
- td: px-6 py-4 text-sm font-medium
- Empty state: centered, muted text, icon
- Loading: show skeleton rows (3 placeholder rows)


COMPONENT 8: Tabs (components/ui/Tabs.tsx)

Props interface:
```typescript
interface Tab {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
}
```

Styling:
- Container: border-b-4 border-swiss-black flex
- Tab button: px-6 py-3 font-black uppercase text-sm tracking-widest border-r-2 border-swiss-black
  - Default: bg-swiss-muted text-black
  - Active: bg-swiss-black text-white (or bg-yellow-400 text-black)
  - Hover: bg-swiss-black text-white transition-colors duration-200
- Count badge: ml-2 inline-block bg-swiss-accent text-white text-xs px-2 py-0.5 font-extrabold (no border-radius)


COMPONENT 9: Toast (components/ui/Toast.tsx + useToast hook)

Create a toast system:
- Position: fixed bottom-6 right-6 z-50
- Stack multiple toasts vertically with gap-3
- Each toast: border-4 border-swiss-black shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)]
  - success: bg-green-600 text-white
  - error: bg-swiss-accent text-white
  - info: bg-swiss-black text-white
  - warning: bg-yellow-400 text-black
- Icon (left), message (middle), close button (right)
- Auto-dismiss after 5 seconds
- Framer Motion: slide in from right, slide out to right

Create useToast hook:
```typescript
const { toast } = useToast();
toast.success('Employee created!');
toast.error('Something went wrong');
```

Use Zustand store to manage toast state globally.


COMPONENT 10: LoadingSkeleton (components/ui/LoadingSkeleton.tsx)

Props:
```typescript
interface SkeletonProps {
  width?: string;
  height?: string;
  count?: number;  // renders N rows
}
```

Styling:
- bg-gray-200
- NO border-radius
- Animation: mechanical scan-line (NOT pulse/breathe)
  CSS: shimmer moving from left to right, 1.5s linear infinite
  Using background-gradient animation: from transparent → white → transparent
- No Tailwind animate-pulse — write custom animation


LAYOUT COMPONENTS:

COMPONENT 11: Sidebar (components/layout/Sidebar.tsx)

PNC sidebar:
- Fixed left, width 240px, height 100vh
- bg-white border-r-4 border-swiss-black
- Logo/title at top: NAVGURUKUL, font-black uppercase, border-b-4 border-swiss-black, px-6 py-6
- Nav items: list of links
  - Default: px-6 py-4 font-black uppercase text-sm tracking-widest hover:bg-swiss-black hover:text-white transition-colors
  - Active: bg-yellow-400 text-black border-4 border-swiss-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]
  - Transition: 150ms ease-out
- Mobile: hide behind hamburger, slide in from left as drawer
  - Overlay: bg-black/50 backdrop, click to close

COMPONENT 12: TopNav (components/layout/TopNav.tsx)

Employee/Manager/Buddy top nav:
- bg-white border-b-4 border-swiss-black shadow-[0px_4px_0px_0px_rgba(0,0,0,0.1)]
- Left: logo/title
- Center: nav links (MY JOURNEY, MY TASKS, MY PROFILE) — uppercase, font-black, text-sm, tracking-widest
  - Active: border-b-4 border-swiss-black (acts as underline indicator)
  - Hover: text-swiss-accent
- Right: notification bell + avatar/name + logout button

COMPONENT 13: ProtectedRoute (components/layout/ProtectedRoute.tsx)

Server component that:
1. Checks session via getServerSession()
2. If no session → redirect to /login
3. If session but wrong role → redirect to /403
4. If correct → renders children


TESTING:
1. All components render without TypeScript errors
2. Button hover/active states apply correctly
3. Input focus turns yellow background
4. Input error state shows red border and message
5. Modal opens/closes, blocks body scroll, closes on Escape
6. Table renders data, empty state, loading skeleton
7. Toast appears bottom-right, auto-dismisses after 5 seconds
8. Skeleton uses custom animation (not pulse)
9. Sidebar mobile hamburger works
10. All components are accessible (keyboard, ARIA)


DELIVERABLE:
- Complete component library (13 components)
- All design tokens applied correctly
- Mobile responsive
- Accessible
- TypeScript fully typed
```

---

### PROMPT F3: Authentication Pages

```
CONTEXT:
You are building the login page and magic link handler.
Reference: PRD Section 4 (Screen 7.1 Login), PRD Section 3 Module 1 (Auth)

Prerequisites: F2 (Component Library) is complete.
Create at: apps/web/app/(auth)/

Pages:
1. /login — Google OAuth button + Magic link email form
2. /auth/magic → handles magic link click from email
3. /403 — Access denied page
4. /404 — Not found page


PART 1: NextAuth Configuration

File: apps/web/lib/auth.ts

Configure NextAuth with Google provider:
- provider: Google OAuth (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET)
- After sign-in callback: call backend GET /api/v1/auth/google to validate user
  - If backend returns 200: store user role in session
  - If backend returns 403: return null (blocks sign-in), set error message
- session: JWT strategy, 15 minute maxAge
- pages: signIn: '/login', error: '/login'

File: apps/web/app/api/auth/[...nextauth]/route.ts
- Standard NextAuth route handler using the config from lib/auth.ts


PART 2: Login Page (app/(auth)/login/page.tsx)

Layout:
- Full screen (min-h-screen)
- Two-column on desktop (grid grid-cols-2), single column on mobile
- Left panel: bg-swiss-black, right panel: bg-white

Left Panel (decorative/brand):
- bg-swiss-black text-white
- Apply swiss-grid-pattern CSS class (subtle grid texture)
- Centered content:
  - Large typographic headline (font-black, text-8xl on desktop, text-5xl on mobile, uppercase)
    Text: "ONBOARDING. ORGANIZED." (can be split across lines for visual impact)
  - Subtext (optional): "NavGurukul People & Culture Platform"
- Bauhaus-style geometric decoration (use CSS absolute-positioned shapes):
  - Large circle: border-4 border-swiss-accent, 200px diameter, positioned at bottom-right of left panel
  - Rectangle: bg-swiss-accent, 60px × 200px, positioned overlapping circle
  - These create visual interest without images

Right Panel (form area):
- bg-white, flex flex-col items-center justify-center, p-12
- Logo/wordmark at top: "NAVGURUKUL" (font-black, text-2xl, uppercase, letter-spacing-widest)
- Tagline: "People & Culture Platform" (text-sm, font-medium, text-gray-500)
- Divider: border-b-4 border-swiss-black, width 48px, my-8

Google Sign-In Button:
- Full-width, py-5, border-4 border-swiss-black, bg-white
- No rounded corners
- Hover: bg-swiss-black text-white, transition 200ms
- Shadow: 6px 6px 0px 0px rgba(0,0,0,0.15), hover shadow grows
- Content: Google G logo SVG (left) + "SIGN IN WITH GOOGLE" (uppercase, font-black, tracking-widest)
- onClick: signIn('google')

Separator:
- "OR" text, centered between two lines
- Lines: border-t-2 border-gray-200
- Text: text-xs font-black uppercase text-gray-400

Magic Link Section:
- Label: "LOGIN WITH MAGIC LINK" (text-xs, font-black, uppercase, mb-2)
- Input + Button inline (flex row):
  - Input: email input, uses Input component, placeholder "your@personal.email"
  - Button: "SEND LINK" Button (secondary variant), onClick: submit form
- Show success state after submit: green bordered box
  - Icon: ✓
  - Text: "Check your inbox. Link expires in 72 hours."
- Show error state if API fails: red bordered box
- Loading state: button shows spinner

Error handling:
- If URL has ?error=invalid_link: show red alert at top "This link is invalid or expired. Please request a new one."
- If URL has ?error=not_registered: show "Your account is not registered. Contact P&C."

Mobile layout:
- Left panel becomes full-width top banner (height: 200px, not 50%)
- Right panel below, full width


PART 3: Magic Link Handler (app/(auth)/magic/page.tsx)

URL: /auth/magic?token=xxx

This is a client component that:
1. Reads token from URL search params
2. On mount: calls GET /api/v1/auth/magic-link/verify?token=xxx
3. While loading: shows full-screen spinner with "Verifying your link..."
4. On success: redirect to /employee/dashboard
5. On error: redirect to /login?error=invalid_link

```typescript
'use client'

import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import apiClient from '@/lib/api';

export default function MagicLinkPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      router.push('/login?error=invalid_link');
      return;
    }

    apiClient.get(`/api/v1/auth/magic-link/verify?token=${token}`)
      .then(() => router.push('/employee/dashboard'))
      .catch(() => router.push('/login?error=invalid_link'));
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="border-4 border-swiss-black p-12 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-swiss-black border-t-swiss-accent animate-spin mx-auto" />
        <p className="font-black uppercase tracking-widest">Verifying your link...</p>
      </div>
    </div>
  );
}
```


PART 4: Error Pages

app/(auth)/403/page.tsx:
- Full-page Swiss-design error page
- Large "403" (text-9xl, font-black, text-swiss-accent)
- "FORBIDDEN" (text-4xl, font-black, uppercase)
- "You don't have permission to access this page."
- Back to Home button (ghost variant)

app/(auth)/404/page.tsx:
- Same pattern as 403 but with 404 text
- "NOT FOUND"
- "The page you're looking for doesn't exist."


PART 5: Role-Based Layout Files

Create layout.tsx for each role group:

app/(pnc)/layout.tsx:
- Server component
- Use ProtectedRoute requiring role='PNC'
- Renders Sidebar + main content area
- Sidebar has PNC navigation items: Dashboard, Employees, Task Reviews, Reports, Settings

app/(employee)/layout.tsx:
- Server component  
- Use ProtectedRoute requiring role='EMPLOYEE'
- Renders TopNav + main content area
- TopNav has: MY JOURNEY, MY TASKS, MY PROFILE

app/(manager)/layout.tsx:
- Server component
- ProtectedRoute requiring role='MANAGER'
- TopNav with: MY TEAM

app/(buddy)/layout.tsx:
- Server component
- ProtectedRoute requiring role='BUDDY'
- TopNav with: MY TEAM


TESTING:
1. Login page loads at /login
2. Left/right panel layout correct on desktop
3. Mobile: stacked layout
4. Google OAuth button calls signIn('google')
5. Magic link form submits, shows success state
6. Invalid token in URL shows error message
7. Magic link handler redirects to /employee/dashboard on success
8. Magic link handler redirects to /login?error=invalid_link on failure
9. 403/404 pages render correctly
10. Role layouts protect routes (unauthenticated → /login, wrong role → /403)


DELIVERABLE:
- Login page with Google OAuth + Magic Link
- Magic link token verification handler
- 403 and 404 error pages
- Role-based layout wrappers
- NextAuth configuration
```

---

### PROMPT F4: PNC Navigation & Layout Shell

```
CONTEXT:
You are building the PNC sidebar shell and navigation.
This is the wrapper layout for all /pnc/* pages.

Prerequisites: F3 (Auth pages and layouts) is complete.

The PNC layout file at app/(pnc)/layout.tsx was created in F3.
This prompt adds the full sidebar with navigation, counts, and mobile support.


PART 1: PNC Sidebar Navigation Items

Nav links with icons (lucide-react):
- Dashboard → /pnc/dashboard (LayoutDashboard icon)
- Employees → /pnc/employees (Users icon)
- Task Reviews → /pnc/tasks/review (ClipboardCheck icon) — show pending count badge
- Reports → /pnc/reports (BarChart2 icon)
- Settings → /pnc/settings (Settings icon)
- At bottom: Logout link (LogOut icon)

Pending count badge on "Task Reviews":
- Fetches from GET /api/v1/submissions?status=PENDING (count only)
- Shows red badge with number
- Refreshes every 60 seconds using TanStack Query with refetchInterval


PART 2: PNC Dashboard Stats API

Create these API hooks (used by dashboard):
- useGetDashboardStats(): GET /api/v1/reports/active-onboarding (returns counts by status)
- useGetUrgentAlerts(): GET /api/v1/employees?status=DELAYED&limit=5
- useGetPendingActions(): GET /api/v1/submissions?status=PENDING&limit=10
- useGetRecentActivity(): GET /api/v1/audit?limit=10


PART 3: Mobile Sidebar Drawer

When screen < 768px:
- Sidebar is hidden (translate-x-[-240px] or display:none)
- Show hamburger button in top-left of main area: border-4 border-swiss-black, bg-white
  - Icon: Menu (hamburger) from lucide-react
- Click hamburger → Sidebar slides in from left
  - Framer Motion: x: -240 → x: 0, 250ms ease-out
  - Overlay: fixed inset-0 bg-black/50, z-40
  - Clicking overlay: closes sidebar


PART 4: Active Navigation State

Use usePathname() from next/navigation to determine active route:
- /pnc/dashboard → Dashboard is active
- /pnc/employees/* → Employees is active
- /pnc/tasks/review → Task Reviews is active
- etc.


DELIVERABLE:
- PNC sidebar with icons and labels
- Pending count badge on Task Reviews
- Mobile hamburger + drawer
- Active state highlighting
- Logout functionality
```

---

### PROMPT F5: Employee Navigation & Layout Shell

```
CONTEXT:
You are building the employee/manager/buddy top navigation.
These are the navigation shells for the non-PNC roles.

Prerequisites: F4 (PNC Navigation) is complete.


PART 1: Employee Top Navigation (components/layout/EmployeeTopNav.tsx)

Layout: horizontal full-width nav bar
- bg-white, border-b-4 border-swiss-black
- Shadow: 0px 4px 0px 0px rgba(0,0,0,0.08)
- Height: 64px

Left: Logo/App name
- "NAVGURUKUL" font-black uppercase text-lg tracking-widest
- Clicking logo → /employee/dashboard

Center: Navigation links
- "MY JOURNEY" → /employee/journey
- "MY TASKS" → /employee/tasks
- "MY PROFILE" → /employee/profile
- Link style: uppercase font-black text-sm tracking-widest
- Active link: border-b-4 border-swiss-black pb-1 (visual underline)
- Hover: text-swiss-accent transition-colors

Right: Notification bell + User menu
- Notification bell: square button, border-4 border-swiss-black, 44×44px
  - Bell icon from lucide-react
  - If unreadCount > 0: show small red badge (absolute positioned, top-right corner)
  - Click: toggles notification panel
- User name (shown on desktop, hidden on mobile)
- Logout button: ghost variant, small size


PART 2: Notification Panel (components/notifications/NotificationPanel.tsx)

Slide-in drawer from right (NOT a modal):
- Fixed right: 0, top: 64px (below nav), height: calc(100vh - 64px)
- Width: 380px (full width on mobile)
- bg-white border-l-4 border-swiss-black
- Shadow: -8px 0px 0px 0px rgba(0,0,0,0.1)
- z-index: 40

Header:
- "NOTIFICATIONS" font-black uppercase
- "MARK ALL READ" ghost button (small, right-aligned)

Notification list (scrollable):
- If no notifications: EmptyState component
- Each notification:
  - If unread: border-l-4 border-swiss-black bg-swiss-muted
  - If read: bg-white
  - Padding: p-4
  - Title: font-bold text-sm uppercase
  - Body: text-sm text-gray-600 (max 2 lines, truncate)
  - Timestamp: text-xs text-gray-400 mt-1 (relative: "2 hours ago")
  - Clicking: marks as read + navigates to relatedEntity

Poll for new notifications: refetchInterval: 30000 (30 seconds) when window focused


PART 3: Manager/Buddy Navigation

Same component as Employee TopNav but with different links:
- Manager: "MY TEAM" → /manager/dashboard
- Buddy: "MY TEAM" → /buddy/dashboard

Create: components/layout/ManagerTopNav.tsx (same component, different links)


PART 4: Route Guards at Layout Level

app/(employee)/layout.tsx — verify role=EMPLOYEE
app/(manager)/layout.tsx — verify role=MANAGER
app/(buddy)/layout.tsx — verify role=BUDDY

Each layout:
- Server component
- getServerSession() to check auth
- Check role matches expected role
- Redirect to /403 if wrong role, /login if unauthenticated


DELIVERABLE:
- Employee top navigation with active states
- Notification bell with unread count
- Notification panel (slide-in drawer)
- Manager/Buddy navigation variants
- Role-based layout guards
```

---

### PROMPT F6: Shared Hooks, Types & Utilities

```
CONTEXT:
You are creating shared frontend utilities, types, and hooks.

Prerequisites: F5 (Navigation) is complete.

These are infrastructure pieces used by all pages.


PART 1: API Client Setup (lib/api.ts)

This was outlined in PROMPT I1 in Part 2.
Create it now since all page components need it.

Key features:
- baseURL from NEXT_PUBLIC_API_URL
- withCredentials: true (sends cookies)
- Request interceptor: adds X-Request-ID header
- Response interceptor: on 401 → refresh tokens → retry
- Error parsing: extract message from { success: false, error: { message } }


PART 2: TanStack Query Client (lib/queryClient.ts)

Configure QueryClient with:
- defaultOptions.queries.staleTime: 30 seconds
- defaultOptions.queries.gcTime: 5 minutes
- defaultOptions.queries.retry: 1
- defaultOptions.queries.refetchOnWindowFocus: 'stale'


PART 3: Frontend Types (lib/types.ts)

Import enums from @navgurukul/types and add frontend-specific types:

```typescript
import { UserRole, OnboardingStage, EmployeeStatus, TaskStatus, ReviewType } from '@navgurukul/types';
export * from '@navgurukul/types';

// Frontend-specific response types
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: { page: number; total: number; limit: number };
}

export interface ApiErrorResponse {
  success: false;
  error: { code: string; message: string; details?: Array<{ field: string; message: string }> };
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface EmployeeProfile {
  id: string;
  userId: string;
  user: User;
  dateOfJoining: string;
  department?: string;
  designation?: string;
  managerId?: string;
  buddyId?: string;
  manager?: User;
  buddy?: User;
  currentStage: OnboardingStage;
  status: EmployeeStatus;
  journey?: OnboardingJourney;
}

export interface OnboardingJourney {
  id: string;
  startedAt: string;
  completedAt?: string;
  archivedAt?: string;
  targetCompletionDate?: string;
}

export interface EmployeeTask {
  id: string;
  employeeProfileId: string;
  task: Task;
  status: TaskStatus;
  dueDate: string;
  stageStartedAt: string;
  completedAt?: string;
  submissions: Submission[];
}

export interface Task {
  id: string;
  slug: string;
  title: string;
  description: string;
  stage: OnboardingStage;
  sequenceOrder: number;
  reviewType: ReviewType;
  submissionType: string;
  dueDaysFromStageStart: number;
  isMandatory: boolean;
  isActive: boolean;
}

export interface Submission {
  id: string;
  employeeTaskId: string;
  version: number;
  isActive: boolean;
  reflectionText?: string;
  fileUrl?: string;
  linkUrl?: string;
  reviewStatus: string;
  reviewer?: User;
  reviewedAt?: string;
  reviewerNotes?: string;
  submittedAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body?: string;
  isRead: boolean;
  relatedEntityType?: string;
  relatedEntityId?: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { page: number; total: number; limit: number };
}
```


PART 4: API Hooks (lib/hooks/)

Create individual hook files. Each exports TanStack Query hooks.

lib/hooks/useEmployees.ts:
```typescript
export function useGetEmployees(filters: EmployeeFilters) { ... }
export function useGetEmployee(id: string) { ... }
export function useCreateEmployee() { ... }
export function useUpdateEmployee(id: string) { ... }
export function useDeactivateEmployee(id: string) { ... }
```

lib/hooks/useAuth.ts:
```typescript
export function useRequestMagicLink() { ... }
export function useLogout() { ... }
```

lib/hooks/useTasks.ts:
```typescript
export function useGetEmployeeTasks(employeeProfileId: string) { ... }
export function useGetTaskDetail(employeeProfileId: string, taskId: string) { ... }
export function useConfirmTask(employeeProfileId: string, taskId: string) { ... }
```

lib/hooks/useSubmissions.ts:
```typescript
export function useGetSubmissions(filters) { ... }
export function useSubmitTask(employeeTaskId: string) { ... }
export function useReviewSubmission() { ... }
export function useGetUploadUrl() { ... }
```

lib/hooks/useNotifications.ts:
```typescript
export function useGetNotifications() { ... }
export function useMarkNotificationRead() { ... }
export function useMarkAllRead() { ... }
```

lib/hooks/useJourney.ts:
```typescript
export function useGetJourney(employeeProfileId: string) { ... }
export function useManualAdvanceStage(employeeProfileId: string) { ... }
```


PART 5: Utility Functions (lib/utils.ts)

```typescript
// Format date: "15 Jan 2024"
export function formatDate(dateString: string): string

// Format relative time: "2 hours ago"
export function formatRelativeTime(dateString: string): string

// Calculate days from today
export function daysFromNow(dateString: string): number

// Get status badge color
export function getStatusColor(status: EmployeeStatus): string

// Get stage display name
export function getStageName(stage: OnboardingStage): string

// Calculate progress percentage
export function calculateProgress(tasks: EmployeeTask[]): number
  // Returns: (approved tasks / total tasks) * 100

// Check if task is overdue
export function isOverdue(dueDate: string): boolean

// Get days until/overdue
export function getDaysUntilDue(dueDate: string): number
  // Negative: overdue by X days, Positive: X days remaining
```


PART 6: Zustand Store (lib/store.ts)

Create global Zustand store:

```typescript
interface AppStore {
  // Toast notifications
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;

  // Notification panel
  isNotificationPanelOpen: boolean;
  toggleNotificationPanel: () => void;
  closeNotificationPanel: () => void;

  // Mobile sidebar
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;
}
```


DELIVERABLE:
- API client with auth interceptors
- TanStack Query client configured
- Frontend type definitions for all entities
- All API hooks for backend endpoints
- Utility functions for dates, formatting, calculations
- Zustand store for UI state (toasts, sidebar, panels)
```

---

## END OF PART 3

**Full Build Order (Updated):**

```
Phase 1 Foundation:
  P0 → P1 (in Part 1)

Phase 2 Backend:
  B1 → B2 (in Part 1)
  B3 → B4 → B5 → B6 → B7 → B8 → B9 → B10 → B11 → B12 (in THIS FILE)

Phase 3 Frontend:
  F1 (in Part 1)
  F2 → F3 → F4 → F5 → F6 (in THIS FILE)
  F7 → F8 → F9 → F10 → F11 (in Part 2)

Phase 4 Integration:
  I1 (in Part 2)

Phase 5 Debug:
  DEBUG P1-P5 (in Part 2)

Phase 6 Deploy:
  D1 (in Part 2)
```

**File Reference:**
- Part 1: Foundation (P0, P1), DB (B1), NestJS foundation (B2), Frontend Tailwind (F1)
- **Part 3 (THIS FILE)**: All backend modules (B3-B12), component library (F2), auth pages (F3), layouts (F4-F6)
- Part 2: All page screens (F7-F11), API integration (I1), debug prompts, deployment (D1)
