import EmployeeDetailClient from './EmployeeDetailClient'

export default async function EmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EmployeeDetailClient id={id} />
}
