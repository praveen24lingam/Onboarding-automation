# NavGurukul Onboarding Platform - Complete Prompts (Part 2)

## FRONTEND COMPONENT PROMPTS (Continued)

### PROMPT F7: PNC Dashboard

```
CONTEXT:
You are building the P&C (People & Culture) Dashboard - the command center for onboarding management.
Reference: PRD Section 4 (Screen 7.2 P&C Dashboard)

This is the first screen PNC users see after login. It shows:
- KPI cards (stats)
- Urgent alert panel (if delayed employees exist)
- Active onboarding table (filterable)
- Pending actions
- Recent activity feed

All data fetched via TanStack Query with loading states.


PART 1: app/(pnc)/dashboard/page.tsx

Structure:
- Page title: "DASHBOARD" (h1, uppercase, 48px, font-black)
- 4-column grid of stat cards (responsive: 1 column mobile, 2 tablet, 4 desktop)
- Urgent alert panel (full width, only if delayed count > 0)
- Active onboarding table (full width, below alerts)
- Pending actions list + Recent activity feed (2-column layout on desktop, stacked on mobile)

Code outline:
```typescript
export default function DashboardPage() {
  const { stats, loading } = useGetDashboardStats(); // TanStack Query
  const { urgent, loading: urgentLoading } = useGetUrgentAlerts();
  const { onboarding, loading: onboardingLoading } = useGetActiveOnboarding();

  return (
    <div className="space-y-8 p-12">
      <h1>DASHBOARD</h1>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        <StatCard title="Upcoming Joiners" value={stats?.upcomingCount} color="violet" />
        <StatCard title="Active Journeys" value={stats?.activeCount} color="green" />
        <StatCard title="Delayed" value={stats?.delayedCount} color="red" />
        <StatCard title="Pending Reviews" value={stats?.pendingReviewCount} color="orange" />
      </div>

      {/* Urgent Alert */}
      {urgent && urgent.length > 0 && <UrgentAlertPanel data={urgent} />}

      {/* Tables and Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <ActiveOnboardingTable data={onboarding} loading={onboardingLoading} />
        </div>
        <div className="space-y-6">
          <PendingActionsList />
          <RecentActivityFeed />
        </div>
      </div>
    </div>
  );
}
```


PART 2: components/dashboard/StatCard.tsx

Props:
- title: string
- value: number
- color: 'violet' | 'green' | 'red' | 'orange'
- onClick?: () => void (navigate to detail view)

Design:
- Border-4 border-swiss-black, bg-swiss-white
- Top accent strip (4px) in color: violet/green/red/orange
- Value: massive (font-9xl), font-black, left-aligned
- Title: uppercase, 14px, font-bold, below value
- Hover: translateY(-4px), shadow grows
- Transition: 200ms ease-out

Loading state: use NbLoadingSkeleton


PART 3: components/dashboard/UrgentAlertPanel.tsx

Props:
- data: Array<{ employee: string; daysOverdue: number; task: string }>

Design:
- Full-width container
- bg-swiss-accent (#FF004F)
- text-white
- border-4 border-swiss-black
- shadow-[16px_16px_0_0_rgba(0,0,0,0.2)]
- padding-12
- Top-left emoji: 🚨
- Heading: "URGENT — ACTION REQUIRED" (font-black, uppercase, text-6xl)
- List of employees below:
  - Item: [Name] — [Task] (overdue [X] days)
  - Click item → navigate to /pnc/employees/[id]
  - Font: 16px, font-bold, text-white


PART 4: components/dashboard/ActiveOnboardingTable.tsx

Columns:
- Name (avatar + name, click → employee detail)
- DOJ (date of joining)
- Stage (badge)
- Status (badge color-coded)
- Days in Stage (number)
- Action (button → detail)

Features:
- Filterable by stage (tabs above table or dropdown)
- Filterable by status (dropdown)
- Sortable by column
- Paginated (10 rows per page)
- Search by name/email

Table styling: NbTable component from design system
- Header: black bg, white text
- Rows: cream bg, 2px black borders
- Hover: muted gray bg
- Badges for stage/status


PART 5: components/dashboard/PendingActionsList.tsx

Shows high-priority actions PNC needs to take:
- Submissions awaiting review: "[Name] submitted [Task]" — click to review
- Employees blocked: "[Name] is BLOCKED" — click to view
- Gates needing approval: "[Name] needs gate approval" — click to approve
- Overdue task reminders: "[Name]'s [Task] is overdue" — click to task

Cards: each action is a bordered block
- Icon + title + timestamp
- Click → navigate to relevant detail page
- Loading: skeleton list


PART 6: components/dashboard/RecentActivityFeed.tsx

Shows audit log entries (latest 10):
- [Actor] [Action] [Entity] at [Timestamp]
- Examples: "John created Employee Priya Sharma", "Admin approved submission for AI Fluency"
- Newest first
- Scrollable list (max height 400px)
- Click → navigate to entity detail


TESTING:
1. Stat cards display correct counts
2. Urgent alert only shows if delayed employees exist
3. Filters work (stage, status)
4. Pagination loads correct rows
5. Click on employee → navigates to detail page
6. Click on action → navigates to related page
7. Loading states show spinners
8. Error states show error message with retry button
9. Layout responsive at all breakpoints


DELIVERABLE:
- Complete P&C dashboard
- Real-time stat cards
- Urgent alert system
- Filterable active onboarding table
- Pending actions list
- Activity feed
```

---

### PROMPT F8: Employee List & Detail Pages (PNC)

```
CONTEXT:
You are building pages for P&C to manage employees.
Reference: PRD Section 4 (Screens 7.3, 7.4) and PRD Section 3 Module 2 (Employee Management)

Pages:
1. /pnc/employees — Employee list with search/filter
2. /pnc/employees/new — Add new employee form
3. /pnc/employees/[id] — Employee detail with tabs


PART 1: app/(pnc)/employees/page.tsx

Features:
- Search by name/email (real-time filter)
- Tabs to quick-filter by stage: All | Pre-Boarding | Joining Day | Warm | Induction | Completed
- Additional filters: status, department, DOJ range (in collapsible panel)
- Table with columns: Avatar | Name | Email | Stage | Status | DOJ | Days | Action
- Pagination: 20 per page
- "ADD EMPLOYEE" button (violet, top-right)

Design:
- Tab bar: NbTabs with stage options
- Filter panel: collapsible section, bg-swiss-muted, border-4
- Table: NbTable from design system
- Each row clickable → /pnc/employees/[id]


PART 2: app/(pnc)/employees/new/page.tsx

Form page for creating new employee.

Fields (all required):
- Full Name (text input)
- Work Email (email input, unique validation)
- Personal Email (email input)
- Department (dropdown)
- Designation (text input)
- Date of Joining (date input)
- Manager (dropdown, searchable)
- Buddy (dropdown, searchable)

Form sections (use <fieldset> with legend):
1. Personal Information
2. Employment Details
3. Team Assignment

Styling:
- 2-column grid on desktop (name + email in row 1, etc.)
- Single column on mobile
- All inputs use NbInput component
- Button bar at bottom: "CREATE EMPLOYEE" (primary) + "CANCEL"

On submit:
- POST /api/v1/employees
- Success: toast, redirect to /pnc/employees/[newEmployeeId]
- Error: toast with error message, keep form filled

Validation:
- Email format + uniqueness (check via API)
- DOJ must be future date (or today)
- Manager and buddy must exist in system
- All fields required


PART 3: app/(pnc)/employees/[id]/page.tsx

Employee detail page with multiple tabs.

Layout:
- Left panel (1/3): Profile card with avatar, name, designation, stage badge, status badge, progress bar
- Right panel (2/3): NbTabs with content

Profile card design:
- Border-4, bg-swiss-white
- Avatar (large, 120px, square)
- Name (font-black, uppercase)
- Designation + Department (14px, muted)
- Badges: stage + status
- Progress bar: 24px height, border-4, violet fill
- Contact info: Manager name + email (clickable), Buddy name + email (clickable)

Tabs:
1. Journey: vertical timeline showing all stages
2. Tasks: all tasks grouped by stage, with status badges + due dates
3. Submissions: all submissions with review status, PNC can approve/request revision from here
4. Activity: full audit trail for this employee

Additional UI:
- Top-right: "EDIT PROFILE" button (ghost variant)
- Top-right: "REASSIGN MANAGER/BUDDY" button (ghost)
- Top-right: "DEACTIVATE EMPLOYEE" button (urgent/red variant)
  - Triggers confirmation modal before deactivation

Tab content:

**Journey Tab:**
- Vertical timeline (CSS: border-l-4)
- Stage nodes: square boxes with stage name, start date, end date (if completed)
- Current stage: highlighted in yellow, larger
- Completed stages: show checkmark icon, muted color
- Future stages: grayed out
- Connection lines between stages (CSS border-l)

**Tasks Tab:**
- Grouped by stage (collapsible sections)
- Each task card: title, status badge, due date countdown, review type
- Click task → view submissions (or inline expand)
- Overdue tasks: red border, red accent strip

**Submissions Tab:**
- List of all submissions (newest first)
- Each item: task name, employee name, submitted date, review status, reviewer name
- Click → view detail modal or navigate to /pnc/tasks/review/[submissionId]
- PNC action buttons: APPROVE, REQUEST REVISION

**Activity Tab:**
- Chronological list of audit log entries for this employee
- Columns: Timestamp | Action | Actor | Details
- Sortable, filterable by action type
- Expandable to see old/new values (JSON)

Code structure example (activity tab):
```typescript
const ActivityTab = ({ employeeId }) => {
  const { data: logs, loading } = useGetAuditLogs({ entityId: employeeId });

  if (loading) return <NbLoadingSkeleton />;

  return (
    <div className="space-y-4">
      {logs.map((log) => (
        <ActivityLogItem key={log.id} log={log} />
      ))}
    </div>
  );
};
```


TESTING:
1. Employee list loads with pagination
2. Search filters by name/email in real-time
3. Stage tabs filter correctly
4. Add employee form validates all fields
5. Success creates employee, fetches new one, navigates to detail
6. Edit profile updates employee data
7. Deactivate shows confirmation modal, archives journey on confirm
8. Tabs switch content without page reload
9. Click on manager/buddy name navigates to their user detail (if accessible)
10. Activity tab shows correct audit trail


DELIVERABLE:
- Employee list with search/filter
- Add employee form with validation
- Employee detail page with multi-tab interface
- Activity audit trail viewer
```

---

### PROMPT F9: Task Review System

```
CONTEXT:
You are building the task review workflow for P&C.
Reference: PRD Section 4 (Screen 7.7) and PRD Section 3 Module 5 (Submissions)

Pages:
1. /pnc/tasks/review — Pending submissions list
2. /pnc/tasks/review/[id] — Review detail with approve/reject actions


PART 1: app/(pnc)/tasks/review/page.tsx

Features:
- List all submissions pending MANUAL_REVIEW
- Oldest submissions first (prioritize)
- NbTabs: Pending | Reviewed Today | All
- Each submission card shows: employee name + photo, task title, stage, submitted date
- Click → detail page
- Pagination: 15 per page

Card styling:
- Border-4, bg-swiss-white
- Left accent strip: color depends on stage
- Hover: bg-swiss-accent (red), text inverts

Tab behavior:
- Pending: where review_status = 'PENDING'
- Reviewed Today: where reviewed_at >= today at 00:00
- All: all MANUAL_REVIEW submissions


PART 2: app/(pnc)/tasks/review/[id]/page.tsx

Full review detail page.

Layout:
- Header: employee name + photo, task title, stage badge
- Main content: submission display (text/file/link)
- Previous submissions history (collapsed accordion)
- Fixed bottom action bar with APPROVE / REQUEST REVISION buttons

Submission display area:
- If reflection_text: bordered box (16px padding, border-4), monospace font, left-aligned
- If file_url: download/preview button (link to R2 URL)
- If link_url: clickable, opens in new tab

Previous submissions (if version > 1):
- Accordion list: "Previous Submission — [timestamp] by [reviewer] — [status]"
- Click expand: show old submission content + old reviewer notes
- Show version number: "Revision 1 of 3"

Bottom action bar (sticky):
- Two full-width buttons in a row (50/50 split on desktop, stacked on mobile)
- Left: APPROVE button (primary/green)
- Right: REQUEST REVISION button (warning/yellow)
- On click: opens action modal

APPROVE action:
- Confirmation: "Approve this submission?"
- On confirm: PATCH /api/v1/submissions/[id]/review with { action: 'APPROVE', notes?: string }
- Optionally: add notes in textarea before confirming
- Success: toast, redirect back to /pnc/tasks/review list
- Error: toast with error message

REQUEST REVISION action:
- Modal appears with textarea for revision notes (required)
- On submit: PATCH /api/v1/submissions/[id]/review with { action: 'REQUEST_REVISION', notes: string }
- Success: toast, redirect to list
- Error: toast

Employee info sidebar (optional right column on desktop):
- Square avatar (80px)
- Name, designation, current stage
- Manager + buddy contact info
- "View Full Profile" link → /pnc/employees/[id]

Code structure:
```typescript
const ReviewDetailPage = ({ params: { id } }) => {
  const { submission, loading } = useGetSubmission(id); // TanStack Query
  const { mutate: approveSubmission } = useApproveSubmission();
  const { mutate: requestRevision } = useRequestRevision();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-32">
      {/* Main */}
      <div className="lg:col-span-2 space-y-8">
        <SubmissionHeader submission={submission} />
        <SubmissionContent submission={submission} />
        <PreviousSubmissions submissions={submission.previousVersions} />
      </div>

      {/* Sidebar */}
      <div>
        <EmployeeInfoCard employee={submission.employee} />
      </div>

      {/* Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-swiss-white border-t-4 border-swiss-black p-4 flex gap-4">
        <Button onClick={() => approveSubmission(id)} variant="primary" className="flex-1">
          APPROVE
        </Button>
        <Button onClick={() => openRevisionModal()} variant="warning" className="flex-1">
          REQUEST REVISION
        </Button>
      </div>
    </div>
  );
};
```


TESTING:
1. List loads pending submissions in order
2. Tabs filter correctly (pending/reviewed/all)
3. Click submission → detail page loads
4. Submission content displays correctly (text/file/link)
5. Previous versions expandable
6. APPROVE button approves submission, redirects to list
7. REQUEST REVISION modal appears, requires notes
8. Error states show toast
9. Optimistic UI update (card changes status immediately)
10. Layout responsive on all breakpoints


DELIVERABLE:
- Submissions pending review list
- Review detail page with content display
- Approve/request revision workflow
- Revision history viewer
```

---

### PROMPT F10: Employee Dashboard & Journey

```
CONTEXT:
You are building the employee-facing dashboard and journey pages.
Reference: PRD Section 4 (Screens 7.5, 7.6)

Employees see:
1. Dashboard: welcome, progress, next steps, team info
2. Journey: visual timeline of stages
3. Tasks: list and detail for task submission
4. Profile: personal information


PART 1: app/(employee)/dashboard/page.tsx

Layout:
- Top nav (already built in F5): MY JOURNEY | MY TASKS | MY PROFILE
- Main content: centered, max-width 800px

Sections (top to bottom):
1. Welcome header: "WELCOME BACK, [NAME]." (font-9xl, uppercase, font-black)
2. Progress bar: 24px height, border-4, violet fill, label "[X]% COMPLETE"
3. Next Step card: MASSIVE yellow card with red shadow
4. Mini stats: 2 cards (pending tasks count, days remaining)
5. Team info: Manager + Buddy contact cards

Next Step card design:
- bg-swiss-accent (yellow: #FFDD00)
- border-4 border-swiss-black
- shadow-[12px_12px_0_0_rgba(0,0,0,0.2)]
- Slight rotation: transform rotate-2 (physical sticker feel)
- Task title (font-black, uppercase, font-3xl)
- Due date (16px, bold)
- Stage name (small, muted)
- Primary CTA button: "GO TO TASK →" (at bottom-right)

Next step logic (from PRD Section 3 Module 6):
```typescript
function getNextStep(employee) {
  // 1. Find first PENDING task in current stage (by sequence_order)
  const pendingTask = employee.tasks.find(t => t.status === 'PENDING' && t.stage === employee.currentStage);
  
  if (pendingTask) {
    return {
      type: 'task',
      task: pendingTask,
      message: `Your next task is ready`,
    };
  }

  // 2. If all tasks SUBMITTED (awaiting review)
  const allSubmitted = employee.tasks.every(t => t.status === 'SUBMITTED' || t.status === 'APPROVED');
  if (allSubmitted) {
    return {
      type: 'waiting',
      message: 'All tasks submitted — awaiting P&C review',
    };
  }

  // 3. If stage complete
  const nextStage = getNextStage(employee.currentStage);
  return {
    type: 'stage_complete',
    message: `Stage Complete! 🎉 Moving to ${nextStage}`,
  };

  // 4. If pre-boarding and no tasks yet
  if (employee.currentStage === 'PRE_BOARDING') {
    return {
      type: 'future',
      message: `Your tasks will unlock on ${employee.dateOfJoining}. Check back on your joining day.`,
    };
  }
}
```

Mini stats cards:
- Left card: "X PENDING TASKS" (big number, smaller label)
- Right card: "X DAYS REMAINING" (big number, smaller label)
- Click → navigate to tasks page

Team info cards:
- Side by side (stacked on mobile)
- Manager card: photo (small, 40px), name, email (clickable)
- Buddy card: photo (small, 40px), name, email (clickable)
- Click email → open mailto link


PART 2: app/(employee)/journey/page.tsx

Visual journey timeline showing all stages.

Design:
- Vertical flow (top to bottom)
- Vertical 4px border-l (left side)
- Stage nodes: square boxes connected by the border
- Each node shows: stage name, stage start date → end date (if completed)
- Current stage: bg-swiss-accent (yellow), text-black, larger (120px)
- Completed stages: bg-swiss-black, text-white, checkmark icon, opacity-60
- Future stages: bg-swiss-muted, text-muted, opacity-40
- Transition: 200ms ease-out

Below current stage: show tasks in a compact list:
- Task title, status badge, due date countdown (e.g., "2 days left")
- Click task → /employee/tasks/[id]

Collapsible completed stages:
- Click completed stage node → expand to show tasks completed in that stage
- Show task title, completion date, reviewer name

Code structure (simplified):
```typescript
const JourneyPage = () => {
  const { employee, loading } = useGetEmployeeJourney();

  if (loading) return <NbLoadingSkeleton />;

  const stages = ['PRE_BOARDING', 'JOINING_DAY', ...];

  return (
    <div className="max-w-2xl mx-auto space-y-12 py-12">
      <h1>YOUR JOURNEY</h1>
      <div className="relative">
        {/* Vertical timeline line */}
        <div className="absolute left-[60px] top-0 bottom-0 w-1 bg-swiss-black" />

        {/* Stage nodes */}
        {stages.map((stage) => (
          <StageNode
            key={stage}
            stage={stage}
            isCurrent={stage === employee.currentStage}
            isCompleted={stages.indexOf(stage) < stages.indexOf(employee.currentStage)}
            tasks={employee.tasks.filter(t => t.stage === stage)}
          />
        ))}
      </div>
    </div>
  );
};
```


TESTING:
1. Welcome message displays correct name
2. Progress bar calculates % correctly
3. Next step card shows correct task (or waiting/complete message)
4. Click next step button → navigates to task detail
5. Journey timeline displays all stages
6. Current stage highlighted in yellow
7. Completed stages show checkmark
8. Click completed stage → expands to show tasks
9. Dates format consistently (DD MMM YYYY)
10. Mobile layout is single column, responsive


DELIVERABLE:
- Employee dashboard with next-step card
- Visual journey timeline
- Team contact information
- Progress tracking
```

---

### PROMPT F11: Employee Task Submission Pages

```
CONTEXT:
You are building the task submission workflow for employees.
Reference: PRD Section 4 (Screens 7.6) and PRD Section 3 Module 5 (Submissions)

Pages:
1. /employee/tasks — List of all tasks for employee
2. /employee/tasks/[id] — Task detail with submission form


PART 1: app/(employee)/tasks/page.tsx

Features:
- NbTabs: PENDING | SUBMITTED | COMPLETED
- Task cards in grid (2 columns desktop, 1 mobile)
- Each card: task title, due date, days remaining/overdue, stage badge, status badge
- Overdue tasks: red border, accent strip
- Click → /employee/tasks/[id]

Tab filtering logic:
- PENDING: where status = 'PENDING' OR 'REVISION_REQUESTED'
- SUBMITTED: where status = 'SUBMITTED'
- COMPLETED: where status = 'APPROVED'

Card design:
- Border-4 border-swiss-black (red if overdue)
- bg-swiss-white
- Top accent strip (8px) in color (red/yellow/green)
- Task title (font-bold, uppercase, 18px)
- Due date + countdown (14px, muted)
- Stage + status badges
- Hover: bg-swiss-accent, text inverts, shadow grows

Loading: NbLoadingSkeleton cards


PART 2: app/(employee)/tasks/[id]/page.tsx

Full task submission page.

Layout:
- Top: task header (title, stage, status badge)
- Middle: instructions box, submission zones, submission history
- If overdue: red alert box at top with "OVERDUE BY X DAYS"

Task header:
- Task title (h2, uppercase, font-black)
- Stage badge (top-right)
- Status badge (top-right)

Instructions box:
- Border-4 border-swiss-black, bg-swiss-muted, padding-8
- Task description text (16px, line-height 1.6)
- "Review Type" indicator (AUTO_COMPLETE, MANUAL_REVIEW, etc.)

Submission zones (only if status = PENDING or REVISION_REQUESTED):

**If REVISION_REQUESTED:** Show reviewer notes in red alert box
- Heading: "REVISION REQUESTED"
- Reviewer notes (italic, 16px)
- "Resubmit your work below"

**Text submission:**
- NbTextarea component
- Placeholder: "Your response here..."
- Min height: 200px
- Border-4, focus bg-swiss-accent (yellow)
- Character count (optional): "X characters entered"

**File submission:**
- Drop zone (if file type allowed)
- Dashed border-4 border-swiss-black
- Hover: bg-swiss-accent
- Allowed: pdf, doc, docx, png, jpg, mp4 (max 50MB)
- Click to browse OR drag-drop
- On drop: show upload progress (progress bar)
- Uploaded file: show filename + remove button
- Pre-signed URL upload to Cloudflare R2 (backend handles URL generation)

**Link submission:**
- NbInput with URL validation
- Placeholder: "https://..."
- Validate format on blur

**Submit button (full-width):**
- Primary variant (violet)
- Text: "SUBMIT WORK"
- Disabled until at least one field is filled
- On click: POST /api/v1/submissions/[employeeTaskId]
- Success: toast "Submitted!", redirect to /employee/tasks or stay and show "Submitted" state
- Error: toast with error message

Submission history (if previous submissions exist):
- Accordion: "Previous Submissions" (collapsed by default)
- Click expand: show list of previous versions
- Each version: timestamp, reviewer name, review status, reviewer notes, submission content
- Label: "Revision 1 of 3"

Code structure:
```typescript
const TaskDetailPage = ({ params: { id } }) => {
  const { task, loading } = useGetEmployeeTask(id);
  const [textValue, setTextValue] = useState('');
  const [fileUrl, setFileUrl] = useState(null);
  const [linkValue, setLinkValue] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { mutate: submitTask } = useSubmitTask();

  const handleFileSelect = async (file) => {
    // 1. Get pre-signed URL from backend
    const { uploadUrl } = await getUploadUrl(file.type, file.size);
    // 2. Upload directly to R2
    await fetch(uploadUrl, { method: 'PUT', body: file });
    // 3. Store file URL
    setFileUrl(uploadUrl); // Actually, get from response
  };

  const handleSubmit = async () => {
    if (!textValue && !fileUrl && !linkValue) {
      return; // Show validation error
    }

    setSubmitting(true);
    try {
      await submitTask({
        employeeTaskId: id,
        reflection_text: textValue || null,
        file_url: fileUrl || null,
        link_url: linkValue || null,
      });
      // Show success toast
      // Optionally redirect or clear form
    } catch (error) {
      // Show error toast
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <NbLoadingSkeleton />;
  if (!task) return <ErrorState />;

  return (
    <div className="max-w-3xl mx-auto py-12 space-y-8">
      <TaskHeader task={task} />

      {task.isOverdue && <OverdueAlert days={task.daysOverdue} />}

      {task.status === 'REVISION_REQUESTED' && (
        <RevisionAlert notes={task.lastSubmission.reviewer_notes} />
      )}

      <InstructionsBox task={task} />

      {task.status === 'PENDING' || task.status === 'REVISION_REQUESTED' ? (
        <SubmissionForm
          task={task}
          onFileSelect={handleFileSelect}
          onSubmit={handleSubmit}
          submitting={submitting}
          textValue={textValue}
          setTextValue={setTextValue}
          linkValue={linkValue}
          setLinkValue={setLinkValue}
        />
      ) : (
        <StatusMessage status={task.status} />
      )}

      {task.submissions.length > 1 && (
        <SubmissionHistory submissions={task.submissions} />
      )}
    </div>
  );
};
```


TESTING:
1. Task list loads with correct filtering
2. Tabs switch correctly (pending/submitted/completed)
3. Overdue tasks show red indicator
4. Click task → detail page loads
5. Text input validates and accepts input
6. File drop zone accepts files, uploads to R2, shows progress
7. File size/type validation works (rejects >50MB, non-allowed types)
8. Link input validates URL format
9. Submit button disabled until input provided
10. Submit success redirects and shows toast
11. Previous submissions expand/collapse
12. Revision requested shows notes clearly
13. Error states show helpful messages
14. Mobile layout is single column


DELIVERABLE:
- Task list with status filtering
- Task detail page with submission form
- Text, file, and link submission support
- Revision history viewer
- R2 pre-signed URL file upload
```

---

## INTEGRATION PROMPTS

### PROMPT I1: API Integration & TanStack Query Setup

```
CONTEXT:
You are setting up the API integration layer and data fetching with TanStack Query v5.
Reference: PRD Section 5 (API Response Envelope)

All API responses follow this shape:
{ success: boolean; data?: T; error?: { code: string; message: string; details?: array }; meta?: { page, total } }

This prompt covers:
- Axios instance with interceptors
- TanStack Query configuration
- React Query hooks for each API endpoint
- Error handling and retry logic


PART 1: lib/api.ts

Create axios instance:
```typescript
import axios, { AxiosError } from 'axios';
import { signOut } from 'next-auth/react';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  withCredentials: true, // Include cookies (JWT)
  timeout: 30000,
});

// Request interceptor: add request ID header
apiClient.interceptors.request.use((config) => {
  config.headers['X-Request-ID'] = crypto.randomUUID();
  return config;
});

// Response interceptor: handle token refresh + errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    // 401: try refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        // POST /api/v1/auth/refresh
        await apiClient.post('/api/v1/auth/refresh');
        // Retry original request
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        await signOut({ callbackUrl: '/login' });
        return Promise.reject(refreshError);
      }
    }

    // Parse API error response
    const apiError = error.response?.data as { success: false; error: { code: string; message: string } };
    const errorMessage = apiError?.error?.message || error.message || 'An error occurred';

    // Create custom error object
    const customError = new Error(errorMessage);
    customError.code = apiError?.error?.code;
    customError.details = apiError?.error?.details;

    return Promise.reject(customError);
  }
);

export default apiClient;
```


PART 2: lib/hooks/useApi.ts

Generic query hook wrapper:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api';

export function useApiQuery<T>(
  queryKey: unknown[],
  url: string,
  options?: UseQueryOptions
) {
  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data } = await apiClient.get(url);
      return data.data as T;
    },
    staleTime: 30 * 1000, // 30 seconds
    retry: 1,
    ...options,
  });
}

export function useApiMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: UseMutationOptions
) {
  return useMutation(mutationFn, {
    retry: 1,
    ...options,
  });
}
```


PART 3: lib/hooks/api/

Create individual hook files for each API endpoint:

**useEmployees.ts:**
```typescript
export function useGetEmployees(page = 1, limit = 20) {
  return useApiQuery(
    ['employees', page, limit],
    `/api/v1/employees?page=${page}&limit=${limit}`
  );
}

export function useGetEmployee(id: string) {
  return useApiQuery(['employee', id], `/api/v1/employees/${id}`);
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();
  return useApiMutation(
    (data) => apiClient.post('/api/v1/employees', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['employees']);
      },
    }
  );
}

// Similar for update, delete, etc.
```

**useAuth.ts:**
```typescript
export function useMagicLinkRequest() {
  return useApiMutation((email: string) =>
    apiClient.post('/api/v1/auth/magic-link/request', { personal_email: email })
  );
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useApiMutation(() => apiClient.post('/api/v1/auth/logout'), {
    onSuccess: () => {
      queryClient.clear();
      signOut({ callbackUrl: '/login' });
    },
  });
}
```

**useSubmissions.ts:**
```typescript
export function useSubmitTask() {
  const queryClient = useQueryClient();
  return useApiMutation(
    (data: SubmissionData) =>
      apiClient.post(`/api/v1/submissions/${data.employeeTaskId}`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['employee-tasks']);
      },
    }
  );
}

export function useReviewSubmission() {
  const queryClient = useQueryClient();
  return useApiMutation(
    (data: { id: string; action: string; notes?: string }) =>
      apiClient.patch(`/api/v1/submissions/${data.id}/review`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['submissions']);
      },
    }
  );
}
```

// Create files for: users, tasks, journey, notifications, reports, etc.


PART 4: lib/hooks/index.ts

Export all hooks:
```typescript
export * from './useApi';
export * from './api/useEmployees';
export * from './api/useAuth';
export * from './api/useSubmissions';
// ... etc
```


PART 5: Configure QueryClient

Create: lib/queryClient.ts
```typescript
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: 'stale',
    },
    mutations: {
      retry: 1,
    },
  },
});
```


PART 6: app/layout.tsx

Wrap app with QueryClientProvider:
```typescript
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </body>
    </html>
  );
}
```


ERROR HANDLING PATTERN:
All hooks should return { data, loading, error } or use TanStack Query's built-in status:

```typescript
const { data, isPending, error } = useGetEmployees();

if (isPending) return <LoadingSpinner />;
if (error) return <ErrorAlert error={error} />;
return <EmployeeList employees={data} />;
```


TESTING:
1. Axios interceptor adds X-Request-ID header
2. 401 response triggers refresh token → retry
3. Failed refresh redirects to login
4. API errors parsed correctly
5. TanStack Query caches responses
6. Mutations invalidate related queries
7. Optimistic updates work (if implemented)


DELIVERABLE:
- Axios instance with JWT + refresh token handling
- TanStack Query v5 configuration
- All API hooks for endpoints
- Error handling and retry logic
```

---

## DEBUG PROMPTS A-Z

### DEBUG P1: General Component Issue

```
PROBLEM: A React component is not rendering correctly or has an error.

DEBUGGING CHECKLIST:

1. Check Console Errors:
   - Open browser dev tools Console tab
   - Look for red errors (not warnings)
   - Copy exact error message and stack trace
   - Note: is it a runtime error (TypeError, ReferenceError) or a React error?

2. Check Props:
   - Are all required props being passed?
   - Are prop types correct (string vs number vs object)?
   - Are default values set if props are optional?
   - Check TypeScript: does component match interface?

3. Check State:
   - Is useState() called at top level (not inside conditionals)?
   - Are state setters being called correctly?
   - Is state used before it's initialized?
   - Check for stale closures (missing dependencies in useEffect)?

4. Check Dependencies:
   - useEffect() missing dependency array?
   - Infinite loops caused by missing dependencies?
   - Are dependencies correctly specified (no missing, no extra)?

5. Check Imports:
   - Is component imported correctly?
   - Are all dependencies installed (node_modules)?
   - Are CSS/styling imports present?
   - Are components from design system imported correctly?

6. Check Rendering Logic:
   - Are conditional renders correct (e.g., && operator safe)?
   - Are lists using correct keys (not index)?
   - Are null/undefined values handled gracefully?
   - Does loading state show while data is being fetched?

7. Check API Integration:
   - Is useQuery() hook being called correctly?
   - Are query keys correct?
   - Is error state handled and shown to user?
   - Is loading skeleton shown while fetching?

8. Check CSS/Styling:
   - Are Tailwind classes applied correctly?
   - Is custom CSS selector correct (no typos)?
   - Are responsive classes correct (sm:, md:, lg:)?
   - Are z-index stacking contexts correct?
   - Test in browser: does element have correct computed styles?

9. Check Browser Compatibility:
   - Test in Chrome, Firefox, Safari
   - Check for JavaScript features not supported in target browsers
   - Test on mobile (responsive)

10. Check Data Flow:
    - Props passed from parent → child?
    - Data returned from API hook → component state?
    - Events bubbling/propagating correctly?
    - Are event handlers attached to correct elements?

NEXT STEPS:
- Use browser DevTools to inspect element and check computed styles
- Add console.log() statements to trace data flow
- Use React DevTools extension to check component state/props
- Take screenshot of error for reference
- Provide: (1) exact error message, (2) component code, (3) expected behavior
```

---

### DEBUG P2: API / Network Issues

```
PROBLEM: API calls are failing, returning wrong data, or not sending requests.

DEBUGGING CHECKLIST:

1. Check Network Tab:
   - Open browser DevTools Network tab
   - Perform action that makes API call
   - Look for the request in the list
   - Check: Status code (200, 404, 500, etc.)
   - Check: Request URL (is it correct?)
   - Check: Request headers (Authorization, Content-Type)
   - Check: Request body (is data correct?)
   - Check: Response (is it the success envelope { success: true, data: ... }?)

2. Check Backend Logs:
   - If backend running locally: check terminal for logs
   - Look for error messages from API
   - Check request ID (from X-Request-ID header) to correlate logs
   - Note: endpoint path, HTTP method, status code, error message

3. Check Authentication:
   - Is JWT token in cookie? (DevTools → Application → Cookies → access_token)
   - Is token valid (not expired)?
   - Is token being sent with request (withCredentials: true in axios)?
   - Check: is CORS allowing the request? (check Access-Control-* headers)

4. Check Request Format:
   - Is URL correctly formed (base URL + endpoint path)?
   - Is HTTP method correct (GET, POST, PATCH, DELETE)?
   - Is request body valid JSON?
   - Are query parameters correct (e.g., ?page=1&limit=20)?
   - Are headers correct (Content-Type: application/json)?

5. Check Response Format:
   - Does response match expected envelope: { success: true, data: T }?
   - Is data type correct (should be object, array, string, etc.)?
   - Are nested objects/arrays correctly structured?
   - Are timestamps in correct format (ISO 8601)?
   - Are null/undefined values expected?

6. Check Error Handling:
   - Is error caught and displayed to user?
   - Does error message explain what went wrong?
   - Is error toast/modal appearing?
   - Are error details shown (for debugging)?

7. Check Caching:
   - Is TanStack Query caching old responses?
   - Try: invalidate query with queryClient.invalidateQueries()
   - Try: hard refresh browser (Ctrl+F5)
   - Check: is staleTime too high?

8. Check CORS:
   - Error message: "Access to XMLHttpRequest ... blocked by CORS"?
   - Check backend: is CORS configured correctly?
   - Check: is frontend origin in whitelist?
   - Check: does backend allow credentials?

9. Check Environment Variables:
   - Is NEXT_PUBLIC_API_URL set correctly?
   - Is backend URL correct? (http://localhost:3001, not https)
   - Is .env file loaded (.env.local for Next.js)?
   - Did you restart dev server after changing .env?

10. Reproduce Systematically:
    - Clear browser cache and cookies
    - Close and reopen browser
    - Clear node_modules and reinstall (pnpm install)
    - Restart backend server
    - Restart frontend dev server

COMMON ISSUES & SOLUTIONS:
- 401 Unauthorized: Token expired or invalid. Check refresh token logic.
- 403 Forbidden: User doesn't have permission. Check role-based access.
- 404 Not Found: Endpoint URL wrong or resource doesn't exist. Check API path.
- 500 Internal Server Error: Backend error. Check backend logs.
- CORS blocked: Backend not allowing origin. Add to CORS whitelist.
- Timeout (no response): Backend not running or network unreachable.

NEXT STEPS:
- Provide: (1) network request/response screenshot, (2) error message, (3) backend logs
- Test API endpoint in Postman/curl to isolate frontend vs backend issue
- Check API response in DevTools Network tab → Response tab
```

---

### DEBUG P3: State & Props Issues

```
PROBLEM: Component state is not updating, props are not being passed correctly, or data is stale.

DEBUGGING CHECKLIST:

1. Check Component Hierarchy:
   - Is parent component rendering child?
   - Is data being passed as props from parent to child?
   - Is child component receiving props correctly?
   - Try: add console.log(props) in child to verify props are passed

2. Check State Updates:
   - Is setState() being called after action (e.g., button click)?
   - Is setState() synchronous or asynchronous? (React batches updates)
   - Are multiple setState() calls batching correctly?
   - Try: add console.log() before and after setState() to trace

3. Check useEffect() Dependencies:
   - Is dependency array specified? (missing = runs every render)
   - Are all used variables in dependency array?
   - Are dependencies causing infinite loop? (dependency changes every render)
   - Try: run effect manually (F12 → Console → manually call the function)

4. Check Conditional Renders:
   - Does component render when condition is true?
   - Does component hide when condition is false?
   - Are null/undefined handled? (e.g., data?.length instead of data.length)
   - Try: add console.log() to check condition value

5. Check Array/Object Mutations:
   - Are arrays/objects being mutated directly? (❌ bad: arr[0] = value)
   - Should use: new arrays ([...arr, value]) or new objects ({...obj, key: value})
   - Is React detecting change? (React only detects new object references for state)
   - Try: use Immer library to simplify immutable updates

6. Check Closure Issues:
   - Does event handler use stale state? (callback captures old value)
   - Try: use useCallback with correct dependency array
   - Try: pass state through event handler parameters instead of reading from closure

7. Check Component Remounting:
   - Is component being recreated (re-mounting) unnecessarily?
   - Check: is component key changing? (key should be stable, not random)
   - Check: is parent re-rendering and destroying/recreating child?
   - Try: move state up to parent if child shouldn't be destroyed

8. Check TanStack Query:
   - Is data being cached when it shouldn't be?
   - Try: queryClient.invalidateQueries(key) to force refetch
   - Is staleTime set too high? (default 30s, increase only if needed)
   - Is refetchOnWindowFocus enabled? (might cause unexpected refetches)
   - Try: check TanStack Query DevTools (if enabled)

9. Check Multiple Renders:
   - Is component rendering more than expected (console shows 2x, 4x)?
   - React Strict Mode causes double-render in dev (expected behavior)
   - Try: check if parent is re-rendering unnecessarily
   - Try: use React.memo() to prevent re-renders if props don't change

10. Use React DevTools:
    - Install React DevTools browser extension
    - Inspect component: check Props and State tabs
    - Track which renders are happening (Profiler tab)
    - Check component tree hierarchy

COMMON ISSUES & SOLUTIONS:
- State not updating: forgot to call setState(), or async operation not awaited
- Stale state: closure captured old state, need useCallback with dependencies
- Re-rendering loop: useEffect dependency missing or dependency always changes
- Props not passed: typo in prop name, or prop not exported from parent
- Data not loading: API call not triggered, or loading state stuck at true
- Cache stale: TanStack Query cache not invalidated after mutation

NEXT STEPS:
- Add console.log() statements strategically to trace data flow
- Use React DevTools to inspect component state/props
- Check TanStack Query DevTools for query status
- Provide: (1) component code, (2) console logs, (3) React DevTools screenshot
```

---

### DEBUG P4: Authentication & Authorization Issues

```
PROBLEM: User cannot log in, session not persisting, or protected routes not working.

DEBUGGING CHECKLIST:

1. Check Authentication Flow:
   - Can user click login button?
   - Does browser redirect to Google OAuth consent?
   - After consent, does browser redirect back to app?
   - Is callback URL in redirect correct?
   - Does backend receive authorization code and exchange it for tokens?

2. Check Cookies:
   - DevTools → Application → Cookies
   - Look for: access_token, refresh_token cookies
   - Are cookies present after login? (check HTTP-only flag)
   - Are cookies being sent with requests? (check Network tab → Request headers → Cookie: ...)
   - Are cookies domain/path correct? (should match backend domain)
   - Is Secure flag set? (should be true in production, not needed in dev http)
   - Is SameSite flag set to Strict? (should be Strict for security)

3. Check JWT Token:
   - In browser console: can you see access_token value? (cookies are HTTP-only, so no)
   - Use JWT decoder website: paste token (from Network tab) to decode payload
   - Check token payload: { sub, role, email, iat, exp }
   - Is exp (expiration time) in the future? (if past, token is expired)
   - Is role correct? (should be PNC, MANAGER, BUDDY, or EMPLOYEE)

4. Check Session Management:
   - Is useSession() returning null or undefined? (means not logged in)
   - Is NextAuth session persisting across page reloads? (should persist)
   - Try: hard refresh (Ctrl+F5) to see if session persists
   - Check: is NextAuth configured correctly (lib/auth.ts)?

5. Check Protected Routes:
   - Is route inside <ProtectedRoute> component?
   - Does ProtectedRoute check session and require role?
   - Is requiredRole parameter matching user.role?
   - Try: log what session.user.role is vs what route requires

6. Check CORS & Credentials:
   - In axios: is withCredentials: true set?
   - In backend CORS: is credentials: true allowed?
   - In backend CORS: is frontend origin whitelisted?
   - Check Network tab: do responses have Access-Control-Allow-Credentials: true?

7. Check Backend Auth:
   - Is JWT secret in backend matching secret used to sign token?
   - Is refresh token rotation working? (old token invalidated, new one issued)
   - Is 401 being returned when token expired?
   - Check backend logs: any auth errors?

8. Check Magic Link Flow:
   - Is email submitted and API receives it?
   - Is magic link token generated and stored in DB?
   - Is email sent with correct link (check backend logs or email service)?
   - Can user click link and reach /auth/magic-link/callback?
   - Does callback verify token and create session?
   - Is token marked as consumed after use?

9. Check Token Refresh:
   - Is 401 response triggering refresh endpoint?
   - Does refresh endpoint return new tokens?
   - Are new cookies set in response?
   - Is original request retried after refresh?
   - Does retry succeed with new token?

10. Check Environment:
    - Is GOOGLE_CLIENT_ID set in backend .env?
    - Is GOOGLE_CLIENT_SECRET set in backend .env?
    - Is JWT_SECRET set (should not be default)?
    - Is FRONTEND_URL correct (for callback)?

COMMON ISSUES & SOLUTIONS:
- "Your account is not registered": User email not in database (create user as PNC first)
- "Cannot read property of undefined": session is null (user not logged in)
- CORS error: frontend origin not in backend CORS whitelist
- 401 keeps happening: JWT secret mismatch between backend and frontend
- Refresh token not rotating: refresh endpoint not returning new tokens
- Magic link expired: token TTL (72h) already passed
- Magic link consumed: token already used once (should prevent reuse)

DEBUGGING STEPS:
1. Check Network tab for auth endpoint requests and responses
2. Decode JWT token to verify claims and expiration
3. Check cookies in DevTools to verify they're being set
4. Check backend logs to see if auth endpoint is being called
5. Verify environment variables are loaded correctly
6. Test magic link directly via URL to isolate issue

NEXT STEPS:
- Provide: (1) Network tab screenshot showing login request/response, (2) JWT decoded payload, (3) backend logs
- Test auth flow step-by-step (login → consent → callback → session check)
```

---

### DEBUG P5: Styling & Layout Issues

```
PROBLEM: Component looks wrong, CSS not applied, layout broken, or responsive behavior incorrect.

DEBUGGING CHECKLIST:

1. Check CSS Applied:
   - DevTools → Elements tab
   - Right-click element → Inspect
   - Look at Styles panel (right side)
   - Are Tailwind classes showing up? (look for generated CSS rules)
   - Are classes overridden by other rules? (cascade problem)
   - Try: remove conflicting class to see if style applies

2. Check Tailwind Build:
   - Is tailwind.config.ts configured correctly?
   - Does config include content paths? (content: ['./app/**/*.{js,ts,jsx,tsx}', ...])
   - Are custom colors/spacing defined in theme.extend?
   - Did you restart dev server after changing tailwind.config.ts?
   - Try: pnpm --filter web build to rebuild CSS

3. Check Responsive Classes:
   - Are breakpoint prefixes correct? (sm:, md:, lg:, xl:)
   - Is correct breakpoint used for intended screen size? (sm: 640px, md: 768px, lg: 1024px)
   - Test: resize browser and check if layout changes
   - Use DevTools to emulate different devices (iPhone, iPad, desktop)

4. Check Specificity & Cascade:
   - Is inline style overriding Tailwind class?
   - Are global styles in globals.css overriding component styles?
   - Is CSS module (*.module.css) conflicting with Tailwind?
   - Try: remove inline styles and use only Tailwind classes

5. Check Z-Index Stacking:
   - Are modals/dropdowns appearing behind other elements?
   - DevTools → Computed styles → search for z-index
   - Is z-index value high enough? (try z-50, z-40, etc.)
   - Are z-index stacking contexts correct? (parent with lower z-index can't raise children above siblings)

6. Check Typography:
   - Are fonts loading correctly? (check Google Fonts link in head)
   - Is font-family correct in Tailwind config?
   - Are font weights available? (check weight values: 400, 600, 700, 900)
   - Test: DevTools → Computed styles → search for font-family, font-weight

7. Check Colors:
   - Is color value correct in tailwind.config.ts? (hex format #RRGGBB)
   - Are Tailwind color utilities using correct names? (bg-swiss-accent, not bg-red-500)
   - Test: inspect element and check background-color in computed styles
   - Try: override with hardcoded color (style={{ backgroundColor: '#FF3000' }}) to isolate issue

8. Check Spacing (Margin/Padding):
   - Are spacing units correct? (4, 6, 8, 12, 16, 20, 24)
   - Are classes applied to correct element? (p-8 on div, not on h1)
   - Test: remove all spacing classes and add back one by one to find issue

9. Check Flexbox/Grid:
   - Are flex/grid classes applied to parent (not child)?
   - Is flex-direction correct? (row is default, column for vertical)
   - Is justify-content/items-center correct? (center alignment)
   - Is gap defined between items? (gap-4, gap-8)
   - Test: add border to each element to see layout boxes

10. Check Custom CSS:
    - Is custom CSS in globals.css applied?
    - Are selectors correct (no typos)?
    - Is !important used (avoid unless necessary)?
    - Does CSS follow CSS syntax rules? (semicolons, braces)

11. Browser DevTools Tips:
    - DevTools → Elements → drag element to move it in DOM
    - DevTools → Styles → toggle classes on/off to test
    - DevTools → Layout tab → see flexbox/grid visualization
    - DevTools → Computed → see final computed style value

COMMON ISSUES & SOLUTIONS:
- Colors not showing: wrong color name in Tailwind (check tailwind.config.ts)
- Layout broken: flex/grid parent selector wrong
- Text too small/large: font-size class or responsive breakpoint wrong
- Element behind modal: z-index too low or stacking context issue
- Mobile layout wrong: responsive classes using wrong breakpoint
- Borders missing: 4px borders require border-4 or custom style

RESPONSIVE CHECKLIST:
- Mobile (< 640px): single column, full-width buttons, large touch targets
- Tablet (640px-1024px): 2 columns, adjusted spacing
- Desktop (> 1024px): full layout, all features visible
- Test each breakpoint in DevTools device emulation

NEXT STEPS:
- Provide: (1) screenshot of what you see, (2) screenshot of what you expect, (3) component code
- Describe: which element is wrong, what style is incorrect
- Check: is class spelled correctly? Is value in tailwind.config.ts? Is build output updated?
```

---

## DEPLOYMENT PROMPTS

### PROMPT D1: Complete Deployment Checklist

```
CONTEXT:
You are preparing the NavGurukul platform for production deployment.
Reference: PRD Section 11 (Deployment Guide)

Target:
- Backend: Render.com (managed PaaS)
- Frontend: Vercel
- Database: Supabase PostgreSQL (or Neon)
- Cache: Render Redis
- Storage: Cloudflare R2
- Email: SendGrid

This prompt covers complete pre-deployment checklist and deployment process.


PART 1: Pre-Deployment Checklist (1-2 weeks before)

Code Quality:
- [ ] pnpm lint passes with no errors (pnpm lint)
- [ ] pnpm test passes (jest unit tests, >80% coverage recommended)
- [ ] TypeScript strict mode, no any types (pnpm tsc --noEmit)
- [ ] No console.log() statements in production code
- [ ] No TODO/FIXME comments in critical code
- [ ] .env files not committed to git (check .gitignore)
- [ ] Secrets not hardcoded anywhere

Database:
- [ ] All migrations tested locally (pnpm --filter api prisma migrate dev)
- [ ] Data model validated (run SELECT on each table)
- [ ] Foreign key constraints correct
- [ ] Indexes defined on frequently-queried columns
- [ ] Soft delete filters working (WHERE deleted_at IS NULL)
- [ ] Seed data loaded successfully
- [ ] Backup strategy planned (Supabase Pro handles this)

Backend:
- [ ] Environment variables documented in docs/env-setup.md
- [ ] Error handling covers all edge cases
- [ ] Rate limiting configured (10 req/min on auth endpoints)
- [ ] CORS whitelist includes only production frontend domain
- [ ] JWT secrets regenerated (not using example values)
- [ ] Google OAuth credentials created (production OAuth client)
- [ ] Sentry integration configured (for error tracking)
- [ ] API response format consistent (all endpoints use success envelope)
- [ ] Database connection pooling configured
- [ ] Health check endpoint working (/api/v1/health)

Frontend:
- [ ] All environment variables correct (NEXT_PUBLIC_API_URL, etc.)
- [ ] Build completes without warnings (pnpm --filter web build)
- [ ] No hardcoded localhost URLs
- [ ] Service worker (if using) configured
- [ ] Analytics configured (optional, but recommended)
- [ ] Error boundary implemented
- [ ] 404 and 50x error pages exist
- [ ] Images optimized (use Next.js Image component)

Security:
- [ ] HTTPS enforced everywhere
- [ ] CORS headers restrict to frontend domain only
- [ ] JWT secrets changed from defaults
- [ ] Rate limiting on all auth endpoints
- [ ] SQL injection prevented (using ORM, not raw SQL)
- [ ] XSS protected (Content-Security-Policy header via Helmet)
- [ ] CSRF tokens if needed (next-auth handles for you)
- [ ] Passwords never stored (OAuth + magic links only)
- [ ] Bank account numbers encrypted before DB storage
- [ ] API secrets (Google, SendGrid, R2) not exposed in frontend
- [ ] Sentry DSN configured for error tracking

API Integrations:
- [ ] Google OAuth tested with production credentials
- [ ] SendGrid API key configured and tested
- [ ] Cloudflare R2 bucket created and credentials set
- [ ] Magic link email template tested
- [ ] All email templates tested
- [ ] File upload flow tested (end-to-end)

Testing:
- [ ] Playwright e2e tests written and passing for critical flows
- [ ] Login flow tested (Google OAuth + Magic Link)
- [ ] Employee creation tested
- [ ] Task submission tested
- [ ] All major user journeys tested
- [ ] Error scenarios tested (404, 500, 401, 403, 429)
- [ ] Mobile responsiveness tested (iPhone 12, iPad, desktop)
- [ ] Cross-browser tested (Chrome, Firefox, Safari)

Documentation:
- [ ] API documentation updated (or use Swagger/OpenAPI)
- [ ] Environment variables documented (.env.example complete)
- [ ] Deployment runbook written
- [ ] Troubleshooting guide written
- [ ] Database schema documented
- [ ] Architecture diagram updated

Performance:
- [ ] Bundle size checked (pnpm --filter web build → check .next/ size)
- [ ] API response times < 200ms (test with Network tab)
- [ ] Database queries optimized (no N+1 queries, use indexes)
- [ ] Image sizes optimized (<100KB each)
- [ ] Lighthouse score > 80 (test with DevTools)

Monitoring & Logging:
- [ ] Sentry project created and DSN configured
- [ ] Backend logs structured (JSON format)
- [ ] Frontend logs sent to external service (optional)
- [ ] Health check monitoring configured (if using Render)
- [ ] Alert rules configured (if backend goes down)
- [ ] Log retention policy set (keep for 30+ days)


PART 2: Environment Setup

Create production secrets:

1. Database:
   - Create PostgreSQL database on Supabase (Pro tier recommended)
   - Get connection string: postgresql://user:password@host:5432/db
   - Enable backup (Supabase Pro has 7-day backup retention)

2. Redis:
   - Create Redis instance on Render
   - Get connection URL: redis://user:password@host:6379
   - Enable AOF persistence (for job durability)

3. Google OAuth:
   - Create new OAuth 2.0 client in Google Cloud Console
   - Authorized redirect URIs: https://your-frontend.vercel.app/api/auth/callback/google
   - Get: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET

4. Cloudflare R2:
   - Create bucket named "onboarding-uploads"
   - Create API token with S3 Admin permissions
   - Get: R2_ACCOUNT_ID, R2_ACCESS_KEY, R2_SECRET_KEY

5. SendGrid:
   - Create API key with Mail.Send permission
   - Get: SENDGRID_API_KEY
   - Verify sender email: noreply@navgurukul.org (or custom domain)

6. JWT Secrets:
   - Generate secure random keys:
     - Node.js: require('crypto').randomBytes(32).toString('hex')
   - Create: JWT_SECRET, JWT_REFRESH_SECRET (different keys)

7. Sentry:
   - Create Sentry project (https://sentry.io)
   - Get: SENTRY_DSN (for both frontend and backend)

8. GitHub:
   - Create GitHub Actions repository
   - Add environment secrets (Render deploy key, Vercel token)


PART 3: Deploy Backend

1. Connect Render to GitHub:
   - Sign up at Render.com
   - Connect GitHub repository
   - Create new "Web Service"
   - Branch: main
   - Build command: pnpm --filter api build
   - Start command: node dist/main
   - Instance type: "Free" for testing, "Starter" ($7/month) for production
   - Node version: 18+

2. Set Environment Variables in Render:
   - Add all secrets from Part 2 (DATABASE_URL, REDIS_URL, JWT_SECRET, etc.)
   - All vars must be added before deploy
   - Render reads from UI form, not from .env

3. Create Worker Service:
   - Same as Web Service but:
   - Start command: WORKER_MODE=true node dist/main
   - Instance: "Free" tier
   - Purpose: runs BullMQ workers for background jobs

4. Run Migrations:
   - After deploy, manually run migration:
   - Render → Web Service → Console (top-right)
   - Command: DATABASE_URL=[from env] pnpm --filter api prisma migrate deploy
   - Seed database: DATABASE_URL=[from env] pnpm --filter api prisma db seed

5. Verify Deployment:
   - GET /api/v1/health should return 200 OK
   - Check Render logs for errors


PART 4: Deploy Frontend

1. Connect Vercel to GitHub:
   - Sign up at vercel.com
   - Import GitHub repository
   - Framework: Next.js
   - Root directory: apps/web
   - Build command: pnpm --filter web build
   - Output directory: .next (default)
   - Install command: pnpm install

2. Set Environment Variables in Vercel:
   - NEXT_PUBLIC_API_URL: https://[your-render-backend-url]
   - Add for Preview (PR) and Production deployments separately
   - Preview can point to staging backend, Production to prod

3. Configure Custom Domain:
   - Add custom domain in Vercel dashboard
   - Update DNS records (Vercel provides instructions)
   - HTTPS auto-configured (Vercel handles SSL)

4. Test Production Build Locally:
   - pnpm --filter web build
   - pnpm --filter web start
   - Visit http://localhost:3000
   - Test login flow

5. Verify Deployment:
   - Visit your frontend URL
   - Check that page loads without errors
   - Open DevTools Console (should have no errors)
   - Test login with Google (redirects to Google OAuth)


PART 5: GitHub Actions CI/CD

Create: .github/workflows/

**ci.yml** (runs on every push to PR):
```yaml
name: CI
on:
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm lint
      - run: pnpm test
      - run: pnpm build
```

**deploy-staging.yml** (runs on push to main):
```yaml
name: Deploy to Staging
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Render (staging)
        run: |
          curl -X POST "https://api.render.com/deploy/srv-xxx?key=${{ secrets.RENDER_DEPLOY_KEY }}"
      - name: Deploy to Vercel (preview)
        run: |
          vercel deploy --token=${{ secrets.VERCEL_TOKEN }}
```

**deploy-production.yml** (manual trigger or release):
```yaml
name: Deploy to Production
on:
  release:
    types: [published]

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: pnpm install
      - run: pnpm test
      - run: pnpm build
      - name: Deploy Backend
        run: curl -X POST "https://api.render.com/deploy/srv-xxx?key=${{ secrets.RENDER_DEPLOY_KEY }}"
      - name: Deploy Frontend
        run: vercel deploy --prod --token=${{ secrets.VERCEL_TOKEN }}
      - name: Database Migrations
        run: |
          pnpm --filter api prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
```


PART 6: Post-Deployment

1. Smoke Tests:
   - Visit https://your-domain.com
   - Try logging in with Google
   - Create a test employee
   - Try submitting a task
   - Check Sentry for errors (should be none)

2. Monitor Logs:
   - Render: Backend logs visible in dashboard
   - Vercel: Frontend errors visible in dashboard
   - Sentry: All errors aggregated

3. Database Verification:
   - Supabase dashboard: can you query tables?
   - Check: tasks table has 9 rows?
   - Check: can you see user data in users table?

4. Performance Check:
   - Lighthouse: should be > 80
   - API response time: < 200ms
   - Page load: < 3 seconds

5. Security Check:
   - HTTPS enforced (redirect http to https)
   - CORS headers correct (only frontend domain)
   - No sensitive data in logs


DELIVERABLE:
- Pre-deployment checklist completed
- All environment variables configured
- Backend deployed to Render
- Frontend deployed to Vercel
- Database migrated and seeded
- CI/CD pipeline configured
- Post-deployment tests passing
```

---

**END OF COMPLETE PROMPTS**

---

## How to Use These Prompts

1. **Start in order**: Begin with F1 (Foundation), then B1 (Backend), then F4+ (Frontend)

2. **Copy-paste prompts into your AI**:
   - Use Cursor, Claude Code, or Antigravity AI
   - Paste entire prompt (including all sections)
   - AI will build that component/module completely

3. **For each prompt**:
   - AI will ask clarifying questions (answer them)
   - AI will write code matching Swiss design + PRD spec
   - You review code, test it
   - Move to next prompt

4. **When stuck, use debug prompts**:
   - Copy relevant DEBUG prompt
   - Add your error message + code
   - AI will diagnose and fix

5. **For deployment**:
   - Follow D1 checklist step-by-step
   - Use terminal commands provided
   - Verify each stage before moving forward

---

**Total Build Time (with AI assistance)**:
- Foundation: 2-3 hours
- Backend: 20-25 hours
- Frontend: 25-30 hours
- Integration: 5-8 hours
- Testing: 5-10 hours
- Deployment: 2-3 hours

**Total: ~60-80 hours** for a complete, production-ready platform
