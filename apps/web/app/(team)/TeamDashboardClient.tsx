'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody } from '@/components/ui/Card'
import { useGetEmployees } from '@/lib/hooks/useEmployees'
import { unwrapList } from '@/lib/response'
import { calculateProgress, getStageName, isOverdue } from '@/lib/utils'
import type { EmployeeProfile } from '@/lib/types'

export function TeamDashboardClient({ role }: { role: 'manager' | 'buddy' }) {
  const { data, isPending } = useGetEmployees({ page: 1, limit: 50 })
  const employees = unwrapList<EmployeeProfile>(data)

  return (
    <div className="min-h-screen space-y-6 bg-swiss-white p-6 md:p-12">
      <div className="border-b-4 border-swiss-black pb-4">
        <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">{role === 'manager' ? 'Manager View' : 'Buddy View'}</p>
        <h1 className="text-5xl font-black uppercase leading-none">My Team</h1>
        <p className="mt-2 font-bold uppercase">You have {employees.length} team members currently onboarding.</p>
      </div>
      {isPending ? (
        <Card><CardBody><p className="font-black uppercase">Loading team...</p></CardBody></Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {employees.map((employee: any) => {
            const tasks = employee.employeeTasks ?? []
            const overdue = tasks.some((task: any) => isOverdue(task.dueDate) && task.status !== 'APPROVED')
            const progress = calculateProgress(tasks)
            return (
              <Link key={employee.id} href={`/${role}/employees/${employee.id}`} className="border-4 border-swiss-black bg-white p-5 transition-all hover:-translate-y-1 hover:shadow-[8px_8px_0_0_rgba(0,0,0,0.2)]">
                <div className="flex items-start gap-4">
                  <div className="relative flex h-16 w-16 items-center justify-center border-4 border-swiss-black bg-yellow-400 text-2xl font-black">
                    {employee.user?.name?.slice(0, 1) ?? '?'}
                    {role === 'buddy' && overdue && <span className="absolute -right-2 -top-2 h-4 w-4 animate-pulse border-2 border-swiss-black bg-swiss-accent" />}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-black uppercase">{employee.user?.name}</h2>
                    <p className="font-bold text-swiss-black/60">{employee.designation ?? 'New hire'}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge>{getStageName(employee.currentStage)}</Badge>
                      <Badge variant={employee.status === 'DELAYED' || overdue ? 'error' : employee.status === 'AT_RISK' ? 'warning' : 'success'}>{employee.status}</Badge>
                    </div>
                    <div className="mt-4 h-5 border-4 border-swiss-black bg-white"><div className="h-full bg-swiss-accent" style={{ width: `${progress}%` }} /></div>
                    <p className="mt-1 text-xs font-black uppercase">{progress}% complete</p>
                  </div>
                </div>
              </Link>
            )
          })}
          {!employees.length && <Card><CardBody><p className="font-black uppercase text-swiss-black/50">No assigned employees yet.</p></CardBody></Card>}
        </div>
      )}
    </div>
  )
}
