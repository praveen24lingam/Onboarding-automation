'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Table } from '@/components/ui/Table'
import { Tab, TabList, Tabs } from '@/components/ui/Tabs'
import { downloadReportCsv, ReportType, useGetReport } from '@/lib/hooks/useReports'
import { unwrapList, unwrapMeta } from '@/lib/response'

const reportTabs: Array<{ id: ReportType; label: string }> = [
  { id: 'active-onboarding', label: 'Active Onboarding' },
  { id: 'completion', label: 'Completion' },
  { id: 'delays', label: 'Delays' },
  { id: 'upcoming-joiners', label: 'Upcoming Joiners' },
]

export default function ReportsClient() {
  const [type, setType] = useState<ReportType>('active-onboarding')
  const [filters, setFilters] = useState({ startDate: '', endDate: '', department: '', stage: '' })
  const queryFilters = Object.fromEntries(Object.entries(filters).filter(([, value]) => value))
  const { data, isPending } = useGetReport(type, queryFilters)
  const rows = unwrapList<any>(data)
  const meta = unwrapMeta(data)

  return (
    <div className="min-h-screen space-y-6 bg-swiss-white p-6 md:p-12">
      <div className="flex flex-col justify-between gap-4 border-b-4 border-swiss-black pb-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">Onboarding Analytics</p>
          <h1 className="text-5xl font-black uppercase leading-none">Reports</h1>
        </div>
        <Button variant="ghost" onClick={() => downloadReportCsv(type, queryFilters)}>Export CSV</Button>
      </div>
      <Tabs defaultTab={type} onChange={(id) => setType(id as ReportType)}>
        <TabList className="overflow-x-auto">
          {reportTabs.map((tab) => <Tab key={tab.id} id={tab.id}>{tab.label}</Tab>)}
        </TabList>
      </Tabs>
      <Card>
        <CardBody className="grid gap-3 md:grid-cols-4">
          <Input label="Start Date" type="date" value={filters.startDate} onChange={(event) => setFilters((current) => ({ ...current, startDate: event.target.value }))} />
          <Input label="End Date" type="date" value={filters.endDate} onChange={(event) => setFilters((current) => ({ ...current, endDate: event.target.value }))} />
          <Input label="Department" value={filters.department} onChange={(event) => setFilters((current) => ({ ...current, department: event.target.value }))} />
          <Input label="Stage" value={filters.stage} onChange={(event) => setFilters((current) => ({ ...current, stage: event.target.value }))} />
        </CardBody>
      </Card>
      {isPending ? (
        <Card><CardBody><p className="font-black uppercase">Loading report...</p></CardBody></Card>
      ) : (
        <Table
          data={rows}
          keyExtractor={(row) => row.id}
          emptyMessage="No report rows found"
          columns={[
            { key: 'name', header: 'Name', render: (row) => row.user?.name ?? row.name ?? '-' },
            { key: 'email', header: 'Email', render: (row) => row.user?.email ?? row.email ?? '-' },
            { key: 'department', header: 'Department', render: (row) => row.department ?? '-' },
            { key: 'stage', header: 'Stage', render: (row) => row.currentStage ?? row.stage ?? '-' },
            { key: 'status', header: 'Status', render: (row) => row.status ?? '-' },
            { key: 'date', header: 'Date', render: (row) => row.dateOfJoining ? new Date(row.dateOfJoining).toLocaleDateString('en-IN') : '-' },
          ]}
        />
      )}
      <p className="text-xs font-black uppercase">Total rows: {meta.total ?? rows.length}</p>
    </div>
  )
}
