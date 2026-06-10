'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { useGetMyEmployeeProfile } from '@/lib/hooks/useEmployees'
import { useGetEmployeeTasks } from '@/lib/hooks/useTasks'
import { calculateProgress, formatDate, getDaysUntilDue } from '@/lib/utils'
import { unwrapData, unwrapList } from '@/lib/response'
import type { EmployeeProfile, EmployeeTask } from '@/lib/types'

export default function EmployeeDashboardClient() {
  const { data: session } = useSession()
  const { data: employeeData, isPending } = useGetMyEmployeeProfile()
  const employee = unwrapData<EmployeeProfile | null>(employeeData, null)
  const { data: tasksData } = useGetEmployeeTasks(employee?.id ?? '')
  const tasks = unwrapList<{ stage: string; tasks: EmployeeTask[] }>(tasksData).flatMap((group) => group.tasks ?? [])
  const progress = calculateProgress(tasks)
  const pendingTasks = tasks.filter((task) => ['PENDING', 'REVISION_REQUESTED'].includes(task.status))
  const nextTask = pendingTasks[0]

  if (isPending || !employee) return <div className="min-h-screen bg-swiss-white p-12 font-black uppercase">Loading dashboard...</div>

  return (
    <div className="mx-auto min-h-screen max-w-5xl space-y-8 bg-swiss-white p-6 md:p-12">
      <section>
        <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">Employee Dashboard</p>
        <h1 className="text-5xl font-black uppercase leading-none md:text-7xl">Welcome back, {session?.user?.name ?? employee.user?.name}.</h1>
      </section>
      <section>
        <div className="mb-2 flex justify-between text-xs font-black uppercase"><span>Onboarding Progress</span><span>{progress}% Complete</span></div>
        <div className="h-6 border-4 border-swiss-black bg-white"><div className="h-full bg-swiss-accent" style={{ width: `${progress}%` }} /></div>
      </section>
      <Card className="rotate-1 bg-yellow-400 shadow-[12px_12px_0_0_rgba(0,0,0,0.2)]">
        <CardBody className="space-y-4">
          <Badge variant="warning">Next Step</Badge>
          <h2 className="text-3xl font-black uppercase">{nextTask ? nextTask.task.title : 'All tasks submitted'}</h2>
          <p className="font-bold">{nextTask ? `Due ${formatDate(nextTask.dueDate)} | ${getDaysUntilDue(nextTask.dueDate)} days remaining` : 'Awaiting P&C review or next stage unlock.'}</p>
          {nextTask && <Button><Link href={`/employee/tasks/${nextTask.task.id}`}>Go to task</Link></Button>}
        </CardBody>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card><CardBody><p className="text-5xl font-black">{pendingTasks.length}</p><p className="font-black uppercase">Pending Tasks</p></CardBody></Card>
        <Card><CardBody><p className="text-5xl font-black">{Math.max(0, getDaysUntilDue(employee.journey?.targetCompletionDate ?? employee.dateOfJoining))}</p><p className="font-black uppercase">Days Remaining</p></CardBody></Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <ContactCard title="Manager" name={employee.manager?.name} email={employee.manager?.email} />
        <ContactCard title="Buddy" name={employee.buddy?.name} email={employee.buddy?.email} />
      </div>
    </div>
  )
}

function ContactCard({ title, name, email }: { title: string; name?: string; email?: string }) {
  return (
    <Card>
      <CardBody>
        <p className="text-xs font-black uppercase tracking-widest">{title}</p>
        <p className="text-xl font-black uppercase">{name ?? 'Not assigned'}</p>
        {email && <a className="font-bold text-swiss-accent" href={`mailto:${email}`}>{email}</a>}
      </CardBody>
    </Card>
  )
}
