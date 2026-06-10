import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { UserRole } from '@navgurukul/types'
import { PncShell } from '@/components/layout/PncShell'
import { authOptions } from '@/lib/auth'

export default async function PncLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')
  if (session.user?.role !== UserRole.PNC) redirect('/403')

  return <PncShell>{children}</PncShell>
}
