'use client'

import { FormEvent, useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useGetMyEmployeeProfile, useUpdateEmployee } from '@/lib/hooks/useEmployees'
import { useToast } from '@/components/ui/Toast'
import { unwrapData } from '@/lib/response'
import type { EmployeeProfile } from '@/lib/types'

export default function ProfileClient() {
  const { data, isPending } = useGetMyEmployeeProfile()
  const employee = unwrapData<EmployeeProfile | null>(data, null)
  const update = useUpdateEmployee(employee?.id ?? '')
  const { toast } = useToast()
  const [showBank, setShowBank] = useState(false)
  const [form, setForm] = useState({
    phone: '',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    bankAccountNumber: '',
    bankIfsc: '',
    profilePhotoUrl: '',
  })

  useEffect(() => {
    if (!employee?.personalDetails) return
    setForm({
      phone: employee.personalDetails.phone ?? '',
      address: employee.personalDetails.address ?? '',
      emergencyContactName: employee.personalDetails.emergencyContactName ?? '',
      emergencyContactPhone: employee.personalDetails.emergencyContactPhone ?? '',
      bankAccountNumber: employee.personalDetails.bankAccountNumber ?? '',
      bankIfsc: employee.personalDetails.bankIfsc ?? '',
      profilePhotoUrl: employee.personalDetails.profilePhotoUrl ?? '',
    })
  }, [employee?.personalDetails])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    await update.mutateAsync(form)
    toast('Profile updated', 'success')
  }

  if (isPending || !employee) return <div className="min-h-screen bg-swiss-white p-12 font-black uppercase">Loading profile...</div>

  return (
    <form onSubmit={submit} className="mx-auto min-h-screen max-w-3xl space-y-6 bg-swiss-white p-6 md:p-12">
      <div className="border-b-4 border-swiss-black pb-4">
        <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">Personal Information</p>
        <h1 className="text-5xl font-black uppercase">My Profile</h1>
      </div>
      <Card>
        <CardBody className="space-y-6">
          <div className="flex items-center gap-5">
            <div className="flex h-24 w-24 items-center justify-center border-4 border-swiss-black bg-yellow-400 text-4xl font-black">
              {form.profilePhotoUrl ? <img alt="" src={form.profilePhotoUrl} className="h-full w-full object-cover" /> : employee.user?.name?.slice(0, 1)}
            </div>
            <Input label="Profile Photo URL" value={form.profilePhotoUrl} onChange={(event) => setForm((current) => ({ ...current, profilePhotoUrl: event.target.value }))} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
          <Input label="Name" value={employee.user?.name ?? ''} disabled />
          <Input label="Work Email" value={employee.user?.email ?? ''} disabled />
          <Input label="Designation" value={employee.designation ?? ''} disabled />
          <Input label="Department" value={employee.department ?? ''} disabled />
          <Input label="Date of Joining" value={employee.dateOfJoining ? new Date(employee.dateOfJoining).toLocaleDateString('en-IN') : ''} disabled />
          <Input label="Phone" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
          <Input label="Address" value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} />
          <Input label="Emergency Contact Name" value={form.emergencyContactName} onChange={(event) => setForm((current) => ({ ...current, emergencyContactName: event.target.value }))} />
          <Input label="Emergency Contact Phone" value={form.emergencyContactPhone} onChange={(event) => setForm((current) => ({ ...current, emergencyContactPhone: event.target.value }))} />
          </div>
          <Button type="button" variant="secondary" onClick={() => setShowBank((value) => !value)}>{showBank ? 'Hide Bank Details' : 'Edit Bank Details'}</Button>
          {showBank && (
            <div className="grid gap-4 border-4 border-swiss-black bg-swiss-muted p-4 md:grid-cols-2">
              <Input label="Bank Account Number" value={form.bankAccountNumber} onChange={(event) => setForm((current) => ({ ...current, bankAccountNumber: event.target.value }))} />
              <Input label="IFSC" value={form.bankIfsc} onChange={(event) => setForm((current) => ({ ...current, bankIfsc: event.target.value }))} />
            </div>
          )}
        </CardBody>
      </Card>
      <Button type="submit" loading={update.isPending}>Save Profile</Button>
    </form>
  )
}
