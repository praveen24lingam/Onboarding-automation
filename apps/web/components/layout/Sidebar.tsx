'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { UserRole } from '@navgurukul/types'
import { BarChart2, ClipboardCheck, LayoutDashboard, LogOut, Settings, Users } from 'lucide-react'
import { useGetSubmissions } from '@/lib/hooks/useSubmissions'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/pnc/dashboard', roles: [UserRole.PNC], icon: LayoutDashboard },
  { label: 'Employees', href: '/pnc/employees', roles: [UserRole.PNC], icon: Users },
  { label: 'Task Reviews', href: '/pnc/tasks/review', roles: [UserRole.PNC], icon: ClipboardCheck, count: true },
  { label: 'Reports', href: '/pnc/reports', roles: [UserRole.PNC], icon: BarChart2 },
  { label: 'Settings', href: '/pnc/settings', roles: [UserRole.PNC], icon: Settings },
]

export function Sidebar({ open = true, role = UserRole.PNC, onClose }: { open?: boolean; role?: UserRole; onClose?: () => void }) {
  const pathname = usePathname()
  const items = NAV_ITEMS.filter((item) => item.roles.includes(role))
  const { data } = useGetSubmissions({ status: 'PENDING', limit: 1 })
  const pendingCount = data?.data?.meta?.total ?? data?.meta?.total ?? 0

  return (
    <aside className={cn('fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r-4 border-swiss-black bg-white transition-transform duration-200 ease-out', open ? 'translate-x-0' : '-translate-x-full')}>
      <div className="border-b-4 border-swiss-black p-6 font-black uppercase tracking-widest">NAVGURUKUL</div>
      <nav className="flex flex-col">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
          const Icon = item.icon
          return (
            <Link key={item.href} href={item.href} onClick={onClose} className={cn('flex items-center gap-3 border-l-4 px-6 py-4 text-xs font-black uppercase tracking-widest transition-colors', active ? 'border-swiss-black bg-yellow-400 text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]' : 'border-transparent hover:bg-swiss-black hover:text-white')}>
              <Icon className="h-4 w-4" />
              <span className="flex-1">{item.label}</span>
              {item.count && pendingCount > 0 && <span className="border-2 border-swiss-black bg-swiss-accent px-1.5 py-0.5 text-[10px] text-white">{pendingCount}</span>}
            </Link>
          )
        })}
      </nav>
      <button
        onClick={() => signOut({ callbackUrl: '/login' })}
        className="mt-auto flex items-center gap-3 border-t-4 border-swiss-black px-6 py-4 text-xs font-black uppercase tracking-widest hover:bg-swiss-black hover:text-white"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </aside>
  )
}
