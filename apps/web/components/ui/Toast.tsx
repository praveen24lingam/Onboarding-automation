'use client'

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'

export type ToastVariant = 'success' | 'error' | 'info' | 'warning'

export interface ToastMessage {
  id: string
  message: string
  variant: ToastVariant
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const variantStyles: Record<ToastVariant, string> = {
  success: 'border-swiss-black bg-swiss-white text-swiss-black',
  error: 'border-swiss-accent bg-swiss-white text-swiss-accent',
  info: 'border-swiss-black bg-swiss-muted text-swiss-black',
  warning: 'border-swiss-black bg-swiss-white text-swiss-black',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const toast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { id, message, variant }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2"
            aria-live="polite"
            aria-label="Notifications"
          >
            {toasts.map((t) => (
              <div
                key={t.id}
                role="status"
                className={cn(
                  'flex min-w-[280px] items-center justify-between gap-4 border-2 px-4 py-3 shadow-lg',
                  variantStyles[t.variant],
                )}
              >
                <span className="text-sm font-bold uppercase">{t.message}</span>
                <button
                  onClick={() => dismiss(t.id)}
                  className="text-xs font-extrabold uppercase hover:text-swiss-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-swiss-accent"
                  aria-label="Dismiss notification"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
