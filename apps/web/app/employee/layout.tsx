import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { UserRole } from '@navgurukul/types'
import { EmployeeTopNav } from '@/components/layout/EmployeeTopNav'
import { NotificationPanel } from '@/components/notifications/NotificationPanel'
import { authOptions } from '@/lib/auth'

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')
  if (session.user?.role !== UserRole.EMPLOYEE) redirect('/403')

  return (
    <div className="min-h-screen bg-swiss-white">
      <EmployeeTopNav />
      <NotificationPanel />
      <main>{children}</main>
    </div>
  )
}
