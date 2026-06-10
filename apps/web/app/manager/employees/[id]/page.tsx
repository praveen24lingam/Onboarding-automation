import { TeamEmployeeDetailClient } from '../../../(team)/TeamEmployeeDetailClient'

export default async function ManagerEmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <TeamEmployeeDetailClient id={id} role="manager" />
}
