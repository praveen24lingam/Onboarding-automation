'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody } from '@/components/ui/Card'
import { useGetMyEmployeeProfile } from '@/lib/hooks/useEmployees'
import { useGetEmployeeTasks } from '@/lib/hooks/useTasks'
import { formatDate, getDaysUntilDue, getStageName } from '@/lib/utils'
import { unwrapData, unwrapList } from '@/lib/response'
import type { EmployeeProfile, EmployeeTask } from '@/lib/types'

const stages = ['PRE_BOARDING', 'JOINING_DAY', 'WARM_ONBOARDING', 'INDUCTION_CHALLENGE', 'COMPLETED']

export default function JourneyClient() {
  const { data, isPending } = useGetMyEmployeeProfile()
  const employee = unwrapData<EmployeeProfile | null>(data, null)
  const { data: tasksData } = useGetEmployeeTasks(employee?.id ?? '')
  const grouped = unwrapList<{ stage: string; tasks: EmployeeTask[] }>(tasksData)

  if (isPending || !employee) return <div className="min-h-screen bg-swiss-white p-12 font-black uppercase">Loading journey...</div>

  return (
    <div className="mx-auto min-h-screen max-w-3xl space-y-8 bg-swiss-white p-6 md:p-12">
      <h1 className="border-b-4 border-swiss-black pb-4 text-5xl font-black uppercase">Your Journey</h1>
      <div className="relative space-y-8 border-l-4 border-swiss-black pl-8">
        {stages.map((stage) => {
          const current = employee.currentStage === stage
          const complete = stages.indexOf(stage) < stages.indexOf(employee.currentStage)
          const tasks = grouped.find((group) => group.stage === stage)?.tasks ?? []
          return (
            <Card key={stage} className={current ? 'bg-yellow-400' : complete ? 'bg-swiss-black text-white opacity-70' : 'bg-swiss-muted opacity-60'}>
              <CardBody>
                <h2 className="text-2xl font-black uppercase">{complete ? '✓ ' : ''}{getStageName(stage as any)}</h2>
                <p className="text-sm font-bold uppercase">{current ? 'Current stage' : complete ? 'Completed' : 'Upcoming'}</p>
                {tasks.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {tasks.map((task) => (
                      <Link key={task.id} href={`/employee/tasks/${task.task.id}`} className="block border-2 border-swiss-black bg-white p-3 text-black">
                        <span className="font-black uppercase">{task.task.title}</span>
                        <span className="ml-2"><Badge size="sm">{task.status}</Badge></span>
                        <span className="ml-2 text-xs font-bold">Due {formatDate(task.dueDate)} | {getDaysUntilDue(task.dueDate)} days</span>
                      </Link>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
