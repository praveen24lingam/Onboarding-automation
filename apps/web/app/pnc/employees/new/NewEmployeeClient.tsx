'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useCreateEmployee } from '@/lib/hooks/useEmployees'
import { useToast } from '@/components/ui/Toast'

const initialForm = {
  name: '',
  workEmail: '',
  personalEmail: '',
  department: '',
  designation: '',
  dateOfJoining: '',
  managerId: '',
  buddyId: '',
}

export default function NewEmployeeClient() {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const router = useRouter()
  const createEmployee = useCreateEmployee()
  const { toast } = useToast()

  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (!form.name || !form.workEmail || !form.personalEmail || !form.department || !form.designation || !form.dateOfJoining) {
      setError('All required fields must be filled')
      return
    }
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (new Date(form.dateOfJoining) < today) {
      setError('Date of joining must be today or a future date')
      return
    }
    try {
      const response = await createEmployee.mutateAsync({
        ...form,
        managerId: form.managerId || undefined,
        buddyId: form.buddyId || undefined,
      })
      toast('Employee created!', 'success')
      const id = response?.data?.profile?.id ?? response?.profile?.id
      router.push(id ? `/pnc/employees/${id}` : '/pnc/employees')
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Could not create employee'
      setError(message)
      toast(message, 'error')
    }
  }

  return (
    <form onSubmit={submit} className="min-h-screen space-y-6 bg-swiss-white p-6 md:p-12">
      <div className="border-b-4 border-swiss-black pb-4">
        <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">Employee Management</p>
        <h1 className="text-5xl font-black uppercase leading-none">Add Employee</h1>
      </div>
      {error && <div className="border-4 border-swiss-accent bg-red-50 p-4 text-sm font-black uppercase text-swiss-accent">{error}</div>}
      <Card>
        <CardBody className="space-y-8">
          <fieldset className="grid gap-4 md:grid-cols-2">
            <legend className="mb-4 text-sm font-black uppercase tracking-widest">Personal Information</legend>
            <Input label="Full Name" value={form.name} onChange={(event) => update('name', event.target.value)} required />
            <Input label="Personal Email" type="email" value={form.personalEmail} onChange={(event) => update('personalEmail', event.target.value)} required />
          </fieldset>
          <fieldset className="grid gap-4 md:grid-cols-2">
            <legend className="mb-4 text-sm font-black uppercase tracking-widest">Employment Details</legend>
            <Input label="Work Email" type="email" value={form.workEmail} onChange={(event) => update('workEmail', event.target.value)} required />
            <Input label="Department" value={form.department} onChange={(event) => update('department', event.target.value)} required />
            <Input label="Designation" value={form.designation} onChange={(event) => update('designation', event.target.value)} required />
            <Input label="Date of Joining" type="date" value={form.dateOfJoining} onChange={(event) => update('dateOfJoining', event.target.value)} required />
          </fieldset>
          <fieldset className="grid gap-4 md:grid-cols-2">
            <legend className="mb-4 text-sm font-black uppercase tracking-widest">Team Assignment</legend>
            <Input label="Manager ID" value={form.managerId} onChange={(event) => update('managerId', event.target.value)} hint="Paste an existing manager user id" />
            <Input label="Buddy ID" value={form.buddyId} onChange={(event) => update('buddyId', event.target.value)} hint="Paste an existing buddy user id" />
          </fieldset>
          <div className="flex flex-col gap-3 border-t-4 border-swiss-black pt-6 md:flex-row md:justify-end">
            <Button type="button" variant="ghost" onClick={() => router.push('/pnc/employees')}>Cancel</Button>
            <Button type="submit" loading={createEmployee.isPending}>Create Employee</Button>
          </div>
        </CardBody>
      </Card>
    </form>
  )
}
