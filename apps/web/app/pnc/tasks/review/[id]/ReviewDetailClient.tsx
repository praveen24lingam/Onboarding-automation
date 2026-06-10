'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'
import { useGetSubmission, useReviewSubmission } from '@/lib/hooks/useSubmissions'
import { formatDate, getStageName } from '@/lib/utils'
import { unwrapData } from '@/lib/response'

export default function ReviewDetailClient({ id }: { id: string }) {
  const { data, isPending } = useGetSubmission(id)
  const review = useReviewSubmission()
  const router = useRouter()
  const { toast } = useToast()
  const [action, setAction] = useState<'APPROVE' | 'REQUEST_REVISION' | null>(null)
  const [notes, setNotes] = useState('')
  const submission = unwrapData<any | null>(data, null)

  const submitReview = async () => {
    if (action === 'REQUEST_REVISION' && !notes.trim()) return
    await review.mutateAsync({ id, action: action!, notes: notes || undefined })
    toast(action === 'APPROVE' ? 'Submission approved' : 'Revision requested', 'success')
    router.push('/pnc/tasks/review')
  }

  if (isPending || !submission) return <div className="min-h-screen bg-swiss-white p-12 font-black uppercase">Loading submission...</div>
  const task = submission.employeeTask?.task
  const employee = submission.employeeTask?.employeeProfile

  return (
    <div className="min-h-screen bg-swiss-white p-6 pb-32 md:p-12">
      <div className="grid gap-6 lg:grid-cols-3">
        <main className="space-y-6 lg:col-span-2">
          <div className="border-b-4 border-swiss-black pb-4">
            <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">{employee?.user?.name}</p>
            <h1 className="text-4xl font-black uppercase leading-none">{task?.title ?? 'Submission Review'}</h1>
            <div className="mt-3 flex gap-2"><Badge>{getStageName(task?.stage ?? 'PRE_BOARDING')}</Badge><Badge variant="warning">{submission.reviewStatus}</Badge></div>
          </div>
          <Card>
            <CardHeader>Submission Content</CardHeader>
            <CardBody className="space-y-4">
              {submission.reflectionText && <pre className="whitespace-pre-wrap border-4 border-swiss-black bg-swiss-muted p-4 font-mono text-sm">{submission.reflectionText}</pre>}
              {submission.fileUrl && <a className="font-black uppercase text-swiss-accent" href={submission.fileUrl} target="_blank">Open attached file</a>}
              {submission.linkUrl && <a className="font-black uppercase text-swiss-accent" href={submission.linkUrl} target="_blank">Open submitted link</a>}
              <p className="text-sm font-bold">Submitted {formatDate(submission.submittedAt)} | Revision {submission.version}</p>
            </CardBody>
          </Card>
          {submission.employeeTask?.submissions?.length > 1 && (
            <Card>
              <CardHeader>Previous Submissions</CardHeader>
              <CardBody className="space-y-3">
                {submission.employeeTask.submissions.filter((item: any) => item.id !== submission.id).map((item: any) => (
                  <div key={item.id} className="border-2 border-swiss-black p-3">
                    <p className="font-black uppercase">Revision {item.version} | {item.reviewStatus}</p>
                    <p className="text-sm">{item.reflectionText || item.linkUrl || item.fileUrl || 'No preview'}</p>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}
        </main>
        <aside>
          <Card>
            <CardBody className="space-y-3">
              <div className="flex h-20 w-20 items-center justify-center border-4 border-swiss-black bg-yellow-400 text-3xl font-black">{employee?.user?.name?.slice(0, 1) ?? '?'}</div>
              <h2 className="text-xl font-black uppercase">{employee?.user?.name}</h2>
              <p className="font-bold">{employee?.designation}</p>
              <Link className="font-black uppercase text-swiss-accent" href={`/pnc/employees/${employee?.id}`}>View full profile</Link>
            </CardBody>
          </Card>
        </aside>
      </div>
      <div className="fixed bottom-0 left-0 right-0 grid gap-3 border-t-4 border-swiss-black bg-white p-4 md:grid-cols-2">
        <Button onClick={() => setAction('APPROVE')}>Approve</Button>
        <Button variant="secondary" onClick={() => setAction('REQUEST_REVISION')}>Request Revision</Button>
      </div>
      <Modal open={!!action} onClose={() => setAction(null)} title={action === 'APPROVE' ? 'Approve submission?' : 'Request revision'} footer={<div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => setAction(null)}>Cancel</Button><Button loading={review.isPending} onClick={submitReview}>{action === 'APPROVE' ? 'Approve' : 'Send Revision'}</Button></div>}>
        <Textarea label="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} required={action === 'REQUEST_REVISION'} />
      </Modal>
    </div>
  )
}
