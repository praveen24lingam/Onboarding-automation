'use client'

import { createContext, ReactNode, useContext, useState } from 'react'
import { cn } from '@/lib/utils'

interface TabsContextValue {
  activeTab: string
  setActiveTab: (id: string) => void
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabsContext() {
  const ctx = useContext(TabsContext)
  if (!ctx) throw new Error('Tabs components must be used within <Tabs>')
  return ctx
}

export interface TabsProps {
  defaultTab: string
  children: ReactNode
  className?: string
  onChange?: (tabId: string) => void
}

export function Tabs({ defaultTab, children, className, onChange }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab)

  const handleChange = (id: string) => {
    setActiveTab(id)
    onChange?.(id)
  }

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab: handleChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

export interface TabListProps {
  children: ReactNode
  className?: string
  'aria-label'?: string
}

export function TabList({ children, className, 'aria-label': ariaLabel }: TabListProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('flex border-b-2 border-swiss-black', className)}
    >
      {children}
    </div>
  )
}

export interface TabProps {
  id: string
  children: ReactNode
  className?: string
}

export function Tab({ id, children, className }: TabProps) {
  const { activeTab, setActiveTab } = useTabsContext()
  const isActive = activeTab === id

  return (
    <button
      role="tab"
      id={`tab-${id}`}
      aria-selected={isActive}
      aria-controls={`panel-${id}`}
      tabIndex={isActive ? 0 : -1}
      onClick={() => setActiveTab(id)}
      className={cn(
        'px-6 py-3 text-xs font-extrabold uppercase tracking-wider transition-colors',
        'focus-visible:outline focus-visible:outline-4 focus-visible:outline-swiss-accent focus-visible:outline-offset-[-4px]',
        isActive
          ? 'border-b-4 border-swiss-accent bg-swiss-white text-swiss-black -mb-[2px]'
          : 'text-swiss-black/50 hover:text-swiss-black hover:bg-swiss-muted',
        className,
      )}
    >
      {children}
    </button>
  )
}

export interface TabPanelProps {
  id: string
  children: ReactNode
  className?: string
}

export function TabPanel({ id, children, className }: TabPanelProps) {
  const { activeTab } = useTabsContext()
  if (activeTab !== id) return null

  return (
    <div
      role="tabpanel"
      id={`panel-${id}`}
      aria-labelledby={`tab-${id}`}
      tabIndex={0}
      className={cn('py-6', className)}
    >
      {children}
    </div>
  )
}
