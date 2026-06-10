import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { UserRole } from '@navgurukul/types'
import { ManagerTopNav } from '@/components/layout/ManagerTopNav'
import { NotificationPanel } from '@/components/notifications/NotificationPanel'
import { authOptions } from '@/lib/auth'

export default async function ManagerLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')
  if (session.user?.role !== UserRole.MANAGER) redirect('/403')

  return (
    <div className="min-h-screen bg-swiss-white">
      <ManagerTopNav role="manager" />
      <NotificationPanel />
      <main>{children}</main>
    </div>
  )
}
