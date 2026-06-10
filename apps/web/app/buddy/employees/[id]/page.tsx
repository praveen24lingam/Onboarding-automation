import { TeamEmployeeDetailClient } from '../../../(team)/TeamEmployeeDetailClient'

export default async function BuddyEmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <TeamEmployeeDetailClient id={id} role="buddy" />
}
