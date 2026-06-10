'use client'

import { FormEvent, useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/Tabs'
import { useCreateUser, useDeactivateUser, useGetUsers } from '@/lib/hooks/useUsers'
import { useGetAdminJobs, useRetryAdminJob } from '@/lib/hooks/useAdminJobs'
import { unwrapList } from '@/lib/response'

export default function SettingsClient() {
  return (
    <div className="min-h-screen space-y-6 bg-swiss-white p-6 md:p-12">
      <div className="border-b-4 border-swiss-black pb-4">
        <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">System Controls</p>
        <h1 className="text-5xl font-black uppercase leading-none">Settings</h1>
      </div>
      <Tabs defaultTab="users">
        <TabList>
          <Tab id="users">User Management</Tab>
          <Tab id="notifications">Notifications</Tab>
          <Tab id="health">System Health</Tab>
        </TabList>
        <TabPanel id="users"><UserManagement /></TabPanel>
        <TabPanel id="notifications"><NotificationSettings /></TabPanel>
        <TabPanel id="health"><SystemHealth /></TabPanel>
      </Tabs>
    </div>
  )
}

function UserManagement() {
  const { data, isPending } = useGetUsers({ limit: 100 })
  const users = unwrapList<any>(data).filter((user) => ['PNC', 'MANAGER', 'BUDDY'].includes(user.role))
  const create = useCreateUser()
  const deactivate = useDeactivateUser()
  const [form, setForm] = useState({ name: '', email: '', role: 'MANAGER' as 'PNC' | 'MANAGER' | 'BUDDY' })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    await create.mutateAsync(form)
    setForm({ name: '', email: '', role: 'MANAGER' })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>Add User</CardHeader>
        <CardBody>
          <form onSubmit={submit} className="grid gap-3 md:grid-cols-4">
            <Input label="Name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
            <Input label="Email" type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} required />
            <label className="flex flex-col gap-1">
              <span className="text-xs font-black uppercase tracking-widest">Role</span>
              <select value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value as any }))} className="border-4 border-swiss-black bg-white px-4 py-3 text-sm font-bold">
                <option value="PNC">PNC</option>
                <option value="MANAGER">Manager</option>
                <option value="BUDDY">Buddy</option>
              </select>
            </label>
            <Button type="submit" loading={create.isPending} className="self-end">Add User</Button>
          </form>
        </CardBody>
      </Card>
      {isPending ? <p className="font-black uppercase">Loading users...</p> : (
        <Table>
          <TableHead>
            <TableRow>
              <TableHeader>Name</TableHeader>
              <TableHeader>Email</TableHeader>
              <TableHeader>Role</TableHeader>
              <TableHeader>Action</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell><span className="font-black uppercase">{user.name}</span></TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell><Badge>{user.role}</Badge></TableCell>
                <TableCell><Button variant="red" size="sm" loading={deactivate.isPending} onClick={() => window.confirm(`Deactivate ${user.name}?`) && deactivate.mutate(user.id)}>Deactivate</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}

function NotificationSettings() {
  const items = ['Task assigned', 'Due soon reminders', 'Stage advanced', 'Revision requested', 'PNC blocked alerts']
  return (
    <Card>
      <CardBody className="space-y-4">
        {items.map((item) => (
          <label key={item} className="flex items-center justify-between border-2 border-swiss-black p-4">
            <span className="font-black uppercase">{item}</span>
            <input type="checkbox" defaultChecked className="h-6 w-6 accent-black" />
          </label>
        ))}
      </CardBody>
    </Card>
  )
}

function SystemHealth() {
  const { data, isPending } = useGetAdminJobs()
  const retry = useRetryAdminJob()
  const jobs = unwrapList<any>(data)
  return (
    <Card>
      <CardHeader>Dead Letter Queue</CardHeader>
      <CardBody>
        {isPending ? <p className="font-black uppercase">Loading jobs...</p> : (
          jobs.length === 0 ? (
            <p className="font-black uppercase text-neo-black/50">No failed jobs</p>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Error</TableHeader>
                  <TableHeader>Failed At</TableHeader>
                  <TableHeader>Action</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {jobs.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell>{job.type ?? job.name ?? '-'}</TableCell>
                    <TableCell>{job.error ?? job.failedReason ?? '-'}</TableCell>
                    <TableCell>{job.failedAt ? new Date(job.failedAt).toLocaleString('en-IN') : '-'}</TableCell>
                    <TableCell><Button size="sm" loading={retry.isPending} onClick={() => retry.mutate(job.id)}>Retry</Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )
        )}
      </CardBody>
    </Card>
  )
}
