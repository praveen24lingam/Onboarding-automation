import TaskSubmissionClient from './TaskSubmissionClient'

export default async function EmployeeTaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <TaskSubmissionClient taskId={id} />
}
