'use client'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { useGetEmployee } from '@/lib/hooks/useEmployees'
import { useConfirmTask, useGetEmployeeTasks } from '@/lib/hooks/useTasks'
import { calculateProgress, formatDate, getDaysUntilDue, getStageName } from '@/lib/utils'
import { unwrapData, unwrapList } from '@/lib/response'
import type { EmployeeProfile, EmployeeTask } from '@/lib/types'

const stages = ['PRE_BOARDING', 'JOINING_DAY', 'WARM_ONBOARDING', 'INDUCTION_CHALLENGE', 'COMPLETED']

export function TeamEmployeeDetailClient({ id, role }: { id: string; role: 'manager' | 'buddy' }) {
  const { data, isPending } = useGetEmployee(id)
  const { data: taskData } = useGetEmployeeTasks(id)
  const employee = unwrapData<EmployeeProfile | null>(data, null)
  const grouped = unwrapList<{ stage: string; tasks: EmployeeTask[] }>(taskData)
  const tasks = grouped.flatMap((group) => group.tasks ?? [])
  const progress = calculateProgress(tasks)

  if (isPending || !employee) return <div className="min-h-screen bg-swiss-white p-12 font-black uppercase">Loading employee...</div>

  return (
    <div className="min-h-screen space-y-6 bg-swiss-white p-6 md:p-12">
      <div className="border-b-4 border-swiss-black pb-4">
        <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">{role === 'manager' ? 'Manager read-only view' : 'Buddy read-only view'}</p>
        <h1 className="text-5xl font-black uppercase leading-none">{employee.user?.name}</h1>
        <div className="mt-3 flex gap-2"><Badge>{getStageName(employee.currentStage)}</Badge><Badge>{employee.status}</Badge></div>
      </div>
      <Card>
        <CardBody>
          <div className="mb-2 flex justify-between text-xs font-black uppercase"><span>Progress</span><span>{progress}%</span></div>
          <div className="h-6 border-4 border-swiss-black bg-white"><div className="h-full bg-swiss-accent" style={{ width: `${progress}%` }} /></div>
        </CardBody>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>Journey Timeline</CardHeader>
          <CardBody className="space-y-3">
            {stages.map((stage) => <div key={stage} className={stage === employee.currentStage ? 'border-4 border-swiss-black bg-yellow-400 p-3 font-black uppercase' : 'border-2 border-swiss-black p-3 font-black uppercase opacity-70'}>{getStageName(stage as any)}</div>)}
          </CardBody>
        </Card>
        <Card>
          <CardHeader>Tasks</CardHeader>
          <CardBody className="space-y-3">
            {tasks.map((task) => <TeamTaskRow key={task.id} task={task} employeeId={id} role={role} />)}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

function TeamTaskRow({ task, employeeId, role }: { task: EmployeeTask; employeeId: string; role: 'manager' | 'buddy' }) {
  const confirm = useConfirmTask(employeeId, task.task.id)
  const canConfirm = (role === 'manager' && task.task.reviewType === 'MANAGER_CONFIRMED') || (role === 'buddy' && task.task.reviewType === 'BUDDY_CONFIRMED')
  return (
    <div className="border-2 border-swiss-black p-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-black uppercase">{task.task.title}</p>
          <p className="text-sm font-bold">Due {formatDate(task.dueDate)} | {getDaysUntilDue(task.dueDate)} days</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge>{task.status}</Badge>
          {canConfirm && task.status !== 'APPROVED' && <Button size="sm" loading={confirm.isPending} onClick={() => confirm.mutate()}>Mark as done</Button>}
        </div>
      </div>
    </div>
  )
}
