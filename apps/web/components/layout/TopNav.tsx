'use client'

import { signOut, useSession } from 'next-auth/react'
import { UserRole } from '@navgurukul/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

export interface TopNavProps {
  onMenuToggle?: () => void
  title?: string
}

const roleLabels: Record<UserRole, string> = {
  [UserRole.PNC]: 'P&C',
  [UserRole.MANAGER]: 'Manager',
  [UserRole.BUDDY]: 'Buddy',
  [UserRole.EMPLOYEE]: 'Employee',
}

export function TopNav({ onMenuToggle, title }: TopNavProps) {
  const { data: session } = useSession()
  const user = session?.user

  return (
    <header className="flex h-16 items-center justify-between border-b-4 border-swiss-black bg-swiss-white px-4 lg:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="border-2 border-swiss-black p-2 lg:hidden focus-visible:outline focus-visible:outline-4 focus-visible:outline-swiss-accent"
          aria-label="Toggle navigation menu"
        >
          <span className="block h-0.5 w-5 bg-swiss-black" />
          <span className="mt-1 block h-0.5 w-5 bg-swiss-black" />
          <span className="mt-1 block h-0.5 w-5 bg-swiss-black" />
        </button>
        {title && (
          <h1 className="text-sm font-black uppercase tracking-tight lg:text-base">
            {title}
          </h1>
        )}
      </div>

      {user && (
        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-bold">{user.name}</p>
            <p className="text-xs text-swiss-black/50">{user.email}</p>
          </div>
          {user.role && (
            <Badge variant="violet">{roleLabels[user.role]}</Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            Sign Out
          </Button>
        </div>
      )}
    </header>
  )
}
