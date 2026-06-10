'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody } from '@/components/ui/Card'
import { Tab, TabList, Tabs } from '@/components/ui/Tabs'
import { useGetSubmissions } from '@/lib/hooks/useSubmissions'
import { formatDate, getStageName } from '@/lib/utils'
import { unwrapList } from '@/lib/response'

export default function TaskReviewListClient() {
  const [tab, setTab] = useState('PENDING')
  const { data, isPending } = useGetSubmissions({ status: tab === 'PENDING' ? 'PENDING' : undefined, limit: 15 })
  const submissions = unwrapList<any>(data)

  return (
    <div className="min-h-screen space-y-6 bg-swiss-white p-6 md:p-12">
      <div className="border-b-4 border-swiss-black pb-4">
        <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">P&C Review Queue</p>
        <h1 className="text-5xl font-black uppercase leading-none">Task Reviews</h1>
      </div>
      <Tabs defaultTab={tab} onChange={setTab}>
        <TabList>
          <Tab id="PENDING">Pending</Tab>
          <Tab id="TODAY">Reviewed Today</Tab>
          <Tab id="ALL">All</Tab>
        </TabList>
      </Tabs>
      {isPending ? (
        <Card><CardBody><p className="font-black uppercase">Loading submissions...</p></CardBody></Card>
      ) : (
        <div className="grid gap-4">
          {submissions.map((submission) => (
            <Link key={submission.id} href={`/pnc/tasks/review/${submission.id}`} className="group border-4 border-swiss-black bg-white p-5 transition-colors hover:bg-swiss-accent hover:text-white">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center border-4 border-swiss-black bg-yellow-400 font-black text-black">
                    {submission.employeeTask?.employeeProfile?.user?.name?.slice(0, 1) ?? '?'}
                  </div>
                  <div>
                    <p className="text-lg font-black uppercase">{submission.employeeTask?.employeeProfile?.user?.name ?? 'Employee'}</p>
                    <p className="text-sm font-bold">{submission.employeeTask?.task?.title ?? 'Task submission'}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge>{getStageName(submission.employeeTask?.task?.stage ?? 'PRE_BOARDING')}</Badge>
                  <Badge variant="warning">{formatDate(submission.submittedAt)}</Badge>
                </div>
              </div>
            </Link>
          ))}
          {!submissions.length && <Card><CardBody><p className="font-black uppercase text-swiss-black/50">No submissions found</p></CardBody></Card>}
        </div>
      )}
    </div>
  )
}
