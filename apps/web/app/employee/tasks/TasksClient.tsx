'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody } from '@/components/ui/Card'
import { Tab, TabList, Tabs } from '@/components/ui/Tabs'
import { useGetMyEmployeeProfile } from '@/lib/hooks/useEmployees'
import { useGetEmployeeTasks } from '@/lib/hooks/useTasks'
import { formatDate, getDaysUntilDue, getStageName, isOverdue } from '@/lib/utils'
import { unwrapData, unwrapList } from '@/lib/response'
import type { EmployeeProfile, EmployeeTask } from '@/lib/types'

export default function TasksClient() {
  const [tab, setTab] = useState('PENDING')
  const { data: employeeData, isPending } = useGetMyEmployeeProfile()
  const employee = unwrapData<EmployeeProfile | null>(employeeData, null)
  const { data: taskData } = useGetEmployeeTasks(employee?.id ?? '')
  const tasks = unwrapList<{ stage: string; tasks: EmployeeTask[] }>(taskData).flatMap((group) => group.tasks ?? [])
  const filtered = tasks.filter((task) => {
    if (tab === 'PENDING') return ['PENDING', 'REVISION_REQUESTED'].includes(task.status)
    if (tab === 'SUBMITTED') return task.status === 'SUBMITTED'
    return task.status === 'APPROVED'
  })

  if (isPending || !employee) return <div className="min-h-screen bg-swiss-white p-12 font-black uppercase">Loading tasks...</div>

  return (
    <div className="min-h-screen space-y-6 bg-swiss-white p-6 md:p-12">
      <h1 className="border-b-4 border-swiss-black pb-4 text-5xl font-black uppercase">My Tasks</h1>
      <Tabs defaultTab={tab} onChange={setTab}>
        <TabList>
          <Tab id="PENDING">Pending</Tab>
          <Tab id="SUBMITTED">Submitted</Tab>
          <Tab id="COMPLETED">Completed</Tab>
        </TabList>
      </Tabs>
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((task) => {
          const overdue = isOverdue(task.dueDate) && task.status !== 'APPROVED'
          return (
            <Link key={task.id} href={`/employee/tasks/${task.task.id}`} className={overdue ? 'border-4 border-swiss-accent bg-white p-5 shadow-[6px_6px_0_0_rgba(255,48,0,0.2)]' : 'border-4 border-swiss-black bg-white p-5 transition-all hover:-translate-y-1 hover:bg-yellow-400'}>
              <div className={overdue ? 'mb-4 h-2 bg-swiss-accent' : 'mb-4 h-2 bg-green-600'} />
              <h2 className="text-lg font-black uppercase">{task.task.title}</h2>
              <p className="mt-2 text-sm font-bold">Due {formatDate(task.dueDate)} | {getDaysUntilDue(task.dueDate)} days</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge>{getStageName(task.task.stage)}</Badge>
                <Badge variant={task.status === 'APPROVED' ? 'success' : task.status === 'SUBMITTED' ? 'info' : overdue ? 'error' : 'warning'}>{task.status}</Badge>
              </div>
            </Link>
          )
        })}
        {!filtered.length && <Card><CardBody><p className="font-black uppercase text-swiss-black/50">No tasks in this bucket</p></CardBody></Card>}
      </div>
    </div>
  )
}
