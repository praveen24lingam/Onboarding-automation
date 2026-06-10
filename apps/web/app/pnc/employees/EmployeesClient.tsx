'use client'

import Link from 'next/link'
import { useDeferredValue, useState } from 'react'
import { OnboardingStage } from '@navgurukul/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Tab, TabList, Tabs } from '@/components/ui/Tabs'
import { useGetEmployees } from '@/lib/hooks/useEmployees'
import { daysFromNow, formatDate, getStageName } from '@/lib/utils'
import { unwrapList, unwrapMeta } from '@/lib/response'
import type { EmployeeProfile } from '@/lib/types'

const stageTabs = [
  { id: 'ALL', label: 'All' },
  { id: OnboardingStage.PRE_BOARDING, label: 'Pre-Boarding' },
  { id: OnboardingStage.JOINING_DAY, label: 'Joining Day' },
  { id: OnboardingStage.WARM_ONBOARDING, label: 'Warm' },
  { id: OnboardingStage.INDUCTION_CHALLENGE, label: 'Induction' },
  { id: OnboardingStage.COMPLETED, label: 'Completed' },
]

export default function EmployeesClient() {
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState('ALL')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const deferredSearch = useDeferredValue(search)
  const filters = { page, limit: 20, search: deferredSearch || undefined, stage: stage === 'ALL' ? undefined : stage, status: status || undefined }
  const { data, isPending } = useGetEmployees(filters)
  const employees = unwrapList<EmployeeProfile>(data)
  const meta = unwrapMeta(data)

  return (
    <div className="min-h-screen space-y-6 bg-swiss-white p-6 md:p-12">
      <div className="flex flex-col justify-between gap-4 border-b-4 border-swiss-black pb-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">P&C Directory</p>
          <h1 className="text-5xl font-black uppercase leading-none">Employees</h1>
        </div>
        <Link className="inline-flex items-center justify-center border-2 border-swiss-black bg-swiss-black px-6 py-3 text-sm font-extrabold uppercase tracking-wider text-white" href="/pnc/employees/new">
          Add Employee
        </Link>
      </div>

      <Card>
        <CardBody className="space-y-4">
          <Input label="Search by name or email" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employees..." />
          <Tabs defaultTab={stage} onChange={(id) => { setStage(id); setPage(1) }}>
            <TabList className="overflow-x-auto">
              {stageTabs.map((item) => <Tab key={item.id} id={item.id}>{item.label}</Tab>)}
            </TabList>
          </Tabs>
          <div className="grid gap-3 md:grid-cols-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-black uppercase tracking-widest">Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)} className="border-4 border-swiss-black bg-white px-4 py-3 text-sm font-bold">
                <option value="">All statuses</option>
                <option value="ON_TRACK">On Track</option>
                <option value="AT_RISK">At Risk</option>
                <option value="DELAYED">Delayed</option>
                <option value="BLOCKED">Blocked</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </label>
          </div>
        </CardBody>
      </Card>

      {isPending ? (
        <Card><CardBody><p className="font-black uppercase">Loading employees...</p></CardBody></Card>
      ) : (
        employees.length === 0 ? (
          <Card><CardBody><p className="font-black uppercase">No employees found</p></CardBody></Card>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Avatar</TableHeader>
                <TableHeader>Name</TableHeader>
                <TableHeader>Email</TableHeader>
                <TableHeader>Stage</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>DOJ</TableHeader>
                <TableHeader>Days</TableHeader>
                <TableHeader>Action</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell><div className="flex h-10 w-10 items-center justify-center border-4 border-neo-black bg-neo-yellow font-black">{employee.user?.name?.slice(0, 1) ?? '?'}</div></TableCell>
                  <TableCell><Link className="font-black uppercase hover:text-neo-red" href={`/pnc/employees/${employee.id}`}>{employee.user?.name}</Link></TableCell>
                  <TableCell>{employee.user?.email}</TableCell>
                  <TableCell><Badge>{getStageName(employee.currentStage)}</Badge></TableCell>
                  <TableCell><Badge variant={employee.status === 'DELAYED' || employee.status === 'BLOCKED' ? 'error' : employee.status === 'AT_RISK' ? 'warning' : 'success'}>{employee.status}</Badge></TableCell>
                  <TableCell>{formatDate(employee.dateOfJoining)}</TableCell>
                  <TableCell>{Math.abs(daysFromNow(employee.dateOfJoining))} days</TableCell>
                  <TableCell><Link className="font-black uppercase text-neo-red" href={`/pnc/employees/${employee.id}`}>View</Link></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )
      )}

      <div className="flex items-center justify-between">
        <p className="text-xs font-black uppercase tracking-widest">Page {meta.page} | Total {meta.total}</p>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Prev</Button>
          <Button variant="secondary" size="sm" disabled={employees.length < 20} onClick={() => setPage((value) => value + 1)}>Next</Button>
        </div>
      </div>
    </div>
  )
}
