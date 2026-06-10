'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { useGetNotifications, useMarkAllRead, useMarkNotificationRead } from '@/lib/hooks/useNotifications'
import { Button } from '@/components/ui/Button'
import { formatRelativeTime } from '@/lib/utils'
import { useRouter } from 'next/navigation'

export function NotificationPanel() {
  const { isNotificationPanelOpen, closeNotificationPanel } = useAppStore()
  const { data } = useGetNotifications()
  const markAll = useMarkAllRead()
  const markRead = useMarkNotificationRead()
  const router = useRouter()
  const [visibleCount, setVisibleCount] = useState(20)
  if (!isNotificationPanelOpen) return null
  const notifications = data?.data ?? []
  const visibleNotifications = notifications.slice(0, visibleCount)
  const goToNotification = (notification: any) => {
    markRead.mutate(notification.id)
    if (notification.relatedEntityType && notification.relatedEntityId) {
      router.push(`/notifications/${notification.relatedEntityType}/${notification.relatedEntityId}`)
      closeNotificationPanel()
    }
  }
  return (
    <aside className="fixed right-0 top-16 z-40 h-[calc(100vh-64px)] w-full border-l-4 border-swiss-black bg-white shadow-[-8px_0px_0px_0px_rgba(0,0,0,0.1)] sm:w-[380px]">
      <div className="flex items-center justify-between border-b-4 border-swiss-black p-4">
        <h2 className="font-black uppercase tracking-widest">NOTIFICATIONS</h2>
        <Button variant="ghost" size="sm" onClick={() => markAll.mutate(undefined)}>MARK ALL READ</Button>
      </div>
      <div className="h-full overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-6 text-sm font-bold uppercase text-gray-500">No notifications yet</div>
        ) : visibleNotifications.map((n: any) => (
          <button key={n.id} onClick={() => goToNotification(n)} className={n.isRead ? 'block w-full border-b p-4 text-left' : 'block w-full border-b-4 border-swiss-black bg-swiss-muted p-4 text-left'}>
            <div className="text-sm font-bold uppercase">{n.title}</div>
            <div className="text-sm text-gray-600">{n.body}</div>
            <div className="mt-1 text-xs text-gray-400">{formatRelativeTime(n.createdAt)}</div>
          </button>
        ))}
        {notifications.length > visibleCount && (
          <div className="p-4">
            <Button variant="secondary" fullWidth onClick={() => setVisibleCount((count) => count + 20)}>Load More</Button>
          </div>
        )}
      </div>
      <button className="absolute inset-0 -z-10" aria-label="Close notifications" onClick={closeNotificationPanel} />
    </aside>
  )
}
