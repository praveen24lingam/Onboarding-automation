'use client'

import { ChangeEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'
import { useGetMyEmployeeProfile } from '@/lib/hooks/useEmployees'
import { useGetTaskDetail } from '@/lib/hooks/useTasks'
import { useGetUploadUrl, useSubmitTask } from '@/lib/hooks/useSubmissions'
import { formatDate, getDaysUntilDue, getStageName, isOverdue } from '@/lib/utils'
import { unwrapData } from '@/lib/response'
import type { EmployeeProfile, EmployeeTask } from '@/lib/types'

const allowedTypes = ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg', 'mp4']

export default function TaskSubmissionClient({ taskId }: { taskId: string }) {
  const { data: employeeData } = useGetMyEmployeeProfile()
  const employee = unwrapData<EmployeeProfile | null>(employeeData, null)
  const { data, isPending } = useGetTaskDetail(employee?.id ?? '', taskId)
  const task = unwrapData<EmployeeTask | null>(data, null)
  const submitTask = useSubmitTask(task?.id ?? '')
  const uploadUrl = useGetUploadUrl()
  const router = useRouter()
  const { toast } = useToast()
  const [reflectionText, setReflectionText] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [fileUrl, setFileUrl] = useState('')
  const [error, setError] = useState('')

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    if (!allowedTypes.includes(ext)) {
      setError('Unsupported file type')
      return
    }
    if (file.size > 50 * 1024 * 1024) {
      setError('File must be 50MB or smaller')
      return
    }
    const response = await uploadUrl.mutateAsync(ext)
    const target = response?.data ?? response
    await fetch(target.uploadUrl, { method: 'PUT', body: file })
    setFileUrl(target.fileUrl)
  }

  const submit = async () => {
    setError('')
    if (!reflectionText && !fileUrl && !linkUrl) {
      setError('At least one of text, file, or link is required')
      return
    }
    if (linkUrl) {
      try { new URL(linkUrl) } catch { setError('Link must be a valid URL'); return }
    }
    await submitTask.mutateAsync({ reflectionText: reflectionText || undefined, fileUrl: fileUrl || undefined, linkUrl: linkUrl || undefined })
    toast('Submitted!', 'success')
    router.push('/employee/tasks')
  }

  if (isPending || !task) return <div className="min-h-screen bg-swiss-white p-12 font-black uppercase">Loading task...</div>
  const overdue = isOverdue(task.dueDate) && task.status !== 'APPROVED'
  const lastSubmission = task.submissions?.[task.submissions.length - 1]

  return (
    <div className="mx-auto min-h-screen max-w-4xl space-y-6 bg-swiss-white p-6 md:p-12">
      <header className="border-b-4 border-swiss-black pb-4">
        <h1 className="text-4xl font-black uppercase">{task.task.title}</h1>
        <div className="mt-3 flex gap-2"><Badge>{getStageName(task.task.stage)}</Badge><Badge>{task.status}</Badge></div>
      </header>
      {overdue && <div className="border-4 border-swiss-accent bg-red-50 p-4 font-black uppercase text-swiss-accent">Overdue by {Math.abs(getDaysUntilDue(task.dueDate))} days</div>}
      {task.status === 'REVISION_REQUESTED' && <div className="border-4 border-swiss-accent p-4"><p className="font-black uppercase text-swiss-accent">Revision requested</p><p className="font-bold italic">{lastSubmission?.reviewerNotes ?? 'Please revise and resubmit your work.'}</p></div>}
      <Card>
        <CardHeader>Instructions</CardHeader>
        <CardBody>
          <p className="leading-7">{task.task.description}</p>
          <p className="mt-4 text-xs font-black uppercase">Review Type: {task.task.reviewType}</p>
          <p className="text-xs font-black uppercase">Due: {formatDate(task.dueDate)} | {getDaysUntilDue(task.dueDate)} days</p>
        </CardBody>
      </Card>
      {['PENDING', 'REVISION_REQUESTED'].includes(task.status) ? (
        <Card>
          <CardHeader>Submit Work</CardHeader>
          <CardBody className="space-y-4">
            {error && <div className="border-4 border-swiss-accent p-3 text-sm font-black uppercase text-swiss-accent">{error}</div>}
            <Textarea label="Text Submission" value={reflectionText} onChange={(event) => setReflectionText(event.target.value)} placeholder="Your response here..." />
            <Input label="Link Submission" value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="https://..." />
            <label className="block border-4 border-dashed border-swiss-black p-6 text-center font-black uppercase hover:bg-yellow-100">
              {fileUrl ? 'File uploaded' : 'Click to upload file'}
              <input className="hidden" type="file" onChange={handleFile} />
            </label>
            <Button fullWidth loading={submitTask.isPending || uploadUrl.isPending} disabled={!reflectionText && !fileUrl && !linkUrl} onClick={submit}>Submit Work</Button>
          </CardBody>
        </Card>
      ) : (
        <Card><CardBody><p className="font-black uppercase">This task is currently {task.status}.</p></CardBody></Card>
      )}
      {task.submissions?.length > 0 && (
        <Card>
          <CardHeader>Previous Submissions</CardHeader>
          <CardBody className="space-y-3">
            {task.submissions.map((submission) => (
              <div key={submission.id} className="border-2 border-swiss-black p-3">
                <p className="font-black uppercase">Revision {submission.version} | {submission.reviewStatus}</p>
                <p className="text-sm">{submission.reflectionText || submission.linkUrl || submission.fileUrl}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </div>
  )
}
