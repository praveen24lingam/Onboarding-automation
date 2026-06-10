'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { Bell } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useAppStore } from '@/lib/store'
import { useGetNotifications } from '@/lib/hooks/useNotifications'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

const links = [
  { href: '/employee/journey', label: 'MY JOURNEY' },
  { href: '/employee/tasks', label: 'MY TASKS' },
  { href: '/employee/profile', label: 'MY PROFILE' },
]

export function EmployeeTopNav() {
  const pathname = usePathname()
  const { data } = useSession()
  const { toggleNotificationPanel } = useAppStore()
  const { data: notifications } = useGetNotifications()
  const unreadCount = (notifications?.data ?? []).filter((item: any) => !item.isRead).length
  const previousUnread = useRef(unreadCount)
  useEffect(() => {
    if (unreadCount > previousUnread.current && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') new Notification('New onboarding notification')
      if (Notification.permission === 'default') Notification.requestPermission()
    }
    previousUnread.current = unreadCount
  }, [unreadCount])
  return (
    <header className="flex h-16 items-center justify-between border-b-4 border-swiss-black bg-white px-4 shadow-[0px_4px_0px_0px_rgba(0,0,0,0.08)]">
      <Link href="/employee/dashboard" className="text-lg font-black uppercase tracking-widest">NAVGURUKUL</Link>
      <nav className="hidden gap-6 md:flex">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={cn('border-b-4 pb-1 text-sm font-black uppercase tracking-widest', pathname.startsWith(link.href) ? 'border-swiss-black' : 'border-transparent hover:text-swiss-accent')}>
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-3">
        <button onClick={toggleNotificationPanel} className="relative flex h-11 w-11 items-center justify-center border-4 border-swiss-black bg-white">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && <span className="absolute -right-2 -top-2 border-2 border-swiss-black bg-swiss-accent px-1 text-[10px] font-black text-white">{unreadCount}</span>}
        </button>
        <span className="hidden text-sm font-bold md:block">{data?.user?.name}</span>
        <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: '/login' })}>Logout</Button>
      </div>
    </header>
  )
}
