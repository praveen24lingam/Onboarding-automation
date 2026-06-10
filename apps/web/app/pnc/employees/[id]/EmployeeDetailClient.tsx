'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/Tabs'
import { Textarea } from '@/components/ui/Textarea'
import { useAssignEmployee, useDeactivateEmployee, useGetEmployee, useUpdateEmployee } from '@/lib/hooks/useEmployees'
import { useGetApprovalGates, useReviewApprovalGate } from '@/lib/hooks/useApprovalGates'
import { useReviewSubmission } from '@/lib/hooks/useSubmissions'
import { useGetEmployeeTasks } from '@/lib/hooks/useTasks'
import { api } from '@/lib/api'
import { calculateProgress, formatDate, getDaysUntilDue, getStageName, isOverdue } from '@/lib/utils'
import { unwrapData, unwrapList } from '@/lib/response'
import type { EmployeeProfile, EmployeeTask } from '@/lib/types'

const stages = ['PRE_BOARDING', 'JOINING_DAY', 'WARM_ONBOARDING', 'INDUCTION_CHALLENGE', 'COMPLETED']

export default function EmployeeDetailClient({ id }: { id: string }) {
  const { data, isPending } = useGetEmployee(id)
  const { data: taskData } = useGetEmployeeTasks(id)
  const deactivate = useDeactivateEmployee(id)
  const updateEmployee = useUpdateEmployee(id)
  const assignEmployee = useAssignEmployee(id)
  const reviewSubmission = useReviewSubmission()
  const { data: gateData } = useGetApprovalGates(id)
  const reviewGate = useReviewApprovalGate(id)
  const router = useRouter()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)
  const [revisionTarget, setRevisionTarget] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [editForm, setEditForm] = useState({ name: '', department: '', designation: '', dateOfJoining: '' })
  const [assignForm, setAssignForm] = useState({ managerId: '', buddyId: '' })
  const employee = unwrapData<EmployeeProfile | null>(data, null)
  const groupedTasks = unwrapList<{ stage: string; tasks: EmployeeTask[] }>(taskData)
  const tasks = groupedTasks.flatMap((group) => group.tasks ?? [])
  const progress = calculateProgress(tasks)
  const gates = unwrapList<any>(gateData)

  const handleDeactivate = async () => {
    await deactivate.mutateAsync()
    setConfirmOpen(false)
    router.push('/pnc/employees')
  }

  const openEdit = () => {
    setEditForm({
      name: employee?.user?.name ?? '',
      department: employee?.department ?? '',
      designation: employee?.designation ?? '',
      dateOfJoining: employee?.dateOfJoining ? employee.dateOfJoining.slice(0, 10) : '',
    })
    setEditOpen(true)
  }

  const openAssign = () => {
    setAssignForm({ managerId: employee?.managerId ?? '', buddyId: employee?.buddyId ?? '' })
    setAssignOpen(true)
  }

  const approveSubmission = async (submissionId: string) => {
    await reviewSubmission.mutateAsync({ id: submissionId, action: 'APPROVE' })
  }

  const requestRevision = async () => {
    if (!revisionTarget || !notes.trim()) return
    await reviewSubmission.mutateAsync({ id: revisionTarget, action: 'REQUEST_REVISION', notes })
    setRevisionTarget(null)
    setNotes('')
  }

  if (isPending || !employee) {
    return <div className="min-h-screen bg-swiss-white p-12 font-black uppercase">Loading employee...</div>
  }

  return (
    <div className="min-h-screen space-y-6 bg-swiss-white p-6 md:p-12">
      <div className="flex flex-col justify-between gap-4 border-b-4 border-swiss-black pb-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">Employee Profile</p>
          <h1 className="text-5xl font-black uppercase leading-none">{employee.user?.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={openEdit}>Edit Profile</Button>
          <Button variant="ghost" onClick={openAssign}>Reassign Manager/Buddy</Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>Deactivate Employee</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardBody className="space-y-5 text-center">
            <div className="mx-auto flex h-28 w-28 items-center justify-center border-4 border-swiss-black bg-yellow-400 text-5xl font-black">
              {employee.user?.name?.slice(0, 1)}
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase">{employee.user?.name}</h2>
              <p className="font-bold text-swiss-black/60">{employee.designation} | {employee.department}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Badge>{getStageName(employee.currentStage)}</Badge>
              <Badge variant={employee.status === 'DELAYED' || employee.status === 'BLOCKED' ? 'error' : employee.status === 'AT_RISK' ? 'warning' : 'success'}>{employee.status}</Badge>
            </div>
            <div className="text-left">
              <div className="mb-2 flex justify-between text-xs font-black uppercase"><span>Progress</span><span>{progress}%</span></div>
              <div className="h-6 border-4 border-swiss-black bg-white"><div className="h-full bg-swiss-accent" style={{ width: `${progress}%` }} /></div>
            </div>
            <div className="space-y-3 border-t-4 border-swiss-black pt-4 text-left text-sm">
              <p><span className="font-black uppercase">Manager:</span> {employee.manager?.name ?? 'Not assigned'}</p>
              <p><span className="font-black uppercase">Buddy:</span> {employee.buddy?.name ?? 'Not assigned'}</p>
              <p><span className="font-black uppercase">Joining:</span> {formatDate(employee.dateOfJoining)}</p>
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardBody>
            <Tabs defaultTab="journey">
              <TabList className="overflow-x-auto">
                <Tab id="journey">Journey</Tab>
                <Tab id="tasks">Tasks</Tab>
                <Tab id="submissions">Submissions</Tab>
                <Tab id="activity">Activity</Tab>
              </TabList>
              <TabPanel id="journey">
                <div className="relative space-y-5 border-l-4 border-swiss-black pl-6">
                  {stages.map((stage) => {
                    const current = stage === employee.currentStage
                    const complete = stages.indexOf(stage) < stages.indexOf(employee.currentStage)
                    return (
                      <div key={stage} className={current ? 'border-4 border-swiss-black bg-yellow-400 p-4' : complete ? 'border-4 border-swiss-black bg-swiss-black p-4 text-white opacity-70' : 'border-4 border-swiss-black bg-swiss-muted p-4 opacity-50'}>
                        <p className="font-black uppercase">{complete ? '✓ ' : ''}{getStageName(stage as any)}</p>
                        <p className="text-xs font-bold uppercase">{current ? 'Current stage' : complete ? 'Completed' : 'Upcoming'}</p>
                      </div>
                    )
                  })}
                </div>
              </TabPanel>
              <TabPanel id="tasks">
                <div className="space-y-4">
                  {tasks.map((task) => (
                    <Card key={task.id} className={isOverdue(task.dueDate) && task.status !== 'APPROVED' ? 'border-swiss-accent' : ''}>
                      <CardHeader>{task.task.title}</CardHeader>
                      <CardBody className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <Badge>{task.status}</Badge>
                          <p className="mt-2 text-sm font-bold">Due {formatDate(task.dueDate)} | {getDaysUntilDue(task.dueDate)} days</p>
                        </div>
                        <p className="text-xs font-black uppercase">{task.task.reviewType}</p>
                      </CardBody>
                    </Card>
                  ))}
                </div>
              </TabPanel>
              <TabPanel id="submissions">
                <div className="space-y-3">
                  {tasks.flatMap((task) => task.submissions.map((submission) => ({ submission, task }))).map(({ submission, task }) => (
                    <div key={submission.id} className="border-4 border-swiss-black p-4">
                      <p className="font-black uppercase">{task.task.title}</p>
                      <p className="text-sm">Submitted {formatDate(submission.submittedAt)} | {submission.reviewStatus}</p>
                      {submission.reviewStatus === 'PENDING' && (
                        <div className="mt-3 flex gap-2">
                          <Button size="sm" loading={reviewSubmission.isPending} onClick={() => approveSubmission(submission.id)}>Approve</Button>
                          <Button size="sm" variant="secondary" onClick={() => setRevisionTarget(submission.id)}>Request Revision</Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </TabPanel>
              <TabPanel id="activity">
                <div className="mb-6 space-y-3">
                  <h3 className="font-black uppercase">Approval Gates</h3>
                  {gates.map((gate) => (
                    <div key={gate.id} className="flex flex-col gap-3 border-2 border-swiss-black p-3 md:flex-row md:items-center md:justify-between">
                      <div><p className="font-black uppercase">{gate.gateType}</p><Badge>{gate.status}</Badge></div>
                      {gate.status === 'PENDING' && (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => reviewGate.mutate({ id: gate.id, status: 'APPROVED' })}>Approve Gate</Button>
                          <Button size="sm" variant="danger" onClick={() => reviewGate.mutate({ id: gate.id, status: 'REJECTED', notes: 'Rejected from PNC detail' })}>Reject</Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <Activity employeeId={id} />
              </TabPanel>
            </Tabs>
          </CardBody>
        </Card>
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Deactivate employee" footer={<div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setConfirmOpen(false)}>Cancel</Button><Button variant="danger" loading={deactivate.isPending} onClick={handleDeactivate}>Deactivate</Button></div>}>
        <p className="font-bold">This will archive the employee journey. This action can affect reporting and active task views.</p>
      </Modal>
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit profile" footer={<div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button><Button loading={updateEmployee.isPending} onClick={async () => { await updateEmployee.mutateAsync(editForm); setEditOpen(false) }}>Save</Button></div>}>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Name" value={editForm.name} onChange={(event) => setEditForm((current) => ({ ...current, name: event.target.value }))} />
          <Input label="Department" value={editForm.department} onChange={(event) => setEditForm((current) => ({ ...current, department: event.target.value }))} />
          <Input label="Designation" value={editForm.designation} onChange={(event) => setEditForm((current) => ({ ...current, designation: event.target.value }))} />
          <Input label="Date of Joining" type="date" value={editForm.dateOfJoining} onChange={(event) => setEditForm((current) => ({ ...current, dateOfJoining: event.target.value }))} />
        </div>
      </Modal>
      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="Reassign manager/buddy" footer={<div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setAssignOpen(false)}>Cancel</Button><Button loading={assignEmployee.isPending} onClick={async () => { await assignEmployee.mutateAsync({ managerId: assignForm.managerId || undefined, buddyId: assignForm.buddyId || undefined }); setAssignOpen(false) }}>Save Assignment</Button></div>}>
        <div className="grid gap-4">
          <Input label="Manager ID" value={assignForm.managerId} onChange={(event) => setAssignForm((current) => ({ ...current, managerId: event.target.value }))} />
          <Input label="Buddy ID" value={assignForm.buddyId} onChange={(event) => setAssignForm((current) => ({ ...current, buddyId: event.target.value }))} />
        </div>
      </Modal>
      <Modal open={!!revisionTarget} onClose={() => setRevisionTarget(null)} title="Request revision" footer={<div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setRevisionTarget(null)}>Cancel</Button><Button loading={reviewSubmission.isPending} onClick={requestRevision}>Send Revision</Button></div>}>
        <Textarea label="Revision Notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
      </Modal>
    </div>
  )
}

function Activity({ employeeId }: { employeeId: string }) {
  const [logs, setLogs] = useState<any[] | null>(null)
  useEffect(() => {
    let mounted = true
    api.get('/api/v1/audit', { params: { entityId: employeeId, limit: 20 } })
      .then((res) => { if (mounted) setLogs(unwrapList(res.data)) })
      .catch(() => { if (mounted) setLogs([]) })
    return () => { mounted = false }
  }, [employeeId])

  if (logs === null) {
    return <p className="font-black uppercase">Loading activity...</p>
  }
  if (!logs.length) return <p className="font-black uppercase text-swiss-black/50">No activity found</p>
  return (
    <div className="space-y-3">
      {logs.map((log) => (
        <div key={log.id} className="border-2 border-swiss-black p-3 text-sm">
          <p className="font-black uppercase">{log.action}</p>
          <p>{log.actor?.name ?? 'System'} | {formatDate(log.createdAt)}</p>
        </div>
      ))}
    </div>
  )
}
