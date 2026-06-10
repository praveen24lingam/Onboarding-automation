'use client'

import { Menu } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { useAppStore } from '@/lib/store'

export function PncShell({ children }: { children: React.ReactNode }) {
  const { isSidebarOpen, toggleSidebar, closeSidebar } = useAppStore()

  return (
    <div className="min-h-screen">
      <div className="hidden md:block">
        <Sidebar />
      </div>
      {isSidebarOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={closeSidebar} />}
      <div className="md:hidden">
        <Sidebar open={isSidebarOpen} onClose={closeSidebar} />
      </div>
      <main className="md:pl-64">
        <button
          aria-label="Open navigation"
          onClick={toggleSidebar}
          className="fixed left-4 top-4 z-20 border-4 border-swiss-black bg-white p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        {children}
      </main>
    </div>
  )
}
