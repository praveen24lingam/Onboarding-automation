'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Users, CheckSquare, BarChart2, Settings } from 'lucide-react'

const nav = [
  { href: '/pnc/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/pnc/employees', label: 'Employees',  icon: Users },
  { href: '/pnc/tasks/review', label: 'Reviews', icon: CheckSquare },
  { href: '/pnc/reports',   label: 'Reports',    icon: BarChart2 },
  { href: '/pnc/settings',  label: 'Settings',   icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-56 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center gap-2.5 border-b border-gray-100 px-4 py-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500">
          <span className="text-xs font-bold text-white">N</span>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">NavGurukul</p>
          <p className="text-xs text-gray-400">People & Culture</p>
        </div>
      </div>
      <nav className="flex flex-col gap-0.5 p-2 flex-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-100',
                active
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <Icon size={16} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          )
        })}
      </nav>
      <div className="border-t border-gray-100 p-3">
        <p className="text-xs text-gray-400">P&C Portal v1.0</p>
      </div>
    </aside>
  )
}
