import { create } from 'zustand'

type Toast = { id: string; title: string; description?: string; variant?: 'success' | 'error' | 'info' | 'warning' }

interface AppStore {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
  isNotificationPanelOpen: boolean
  toggleNotificationPanel: () => void
  closeNotificationPanel: () => void
  isSidebarOpen: boolean
  toggleSidebar: () => void
  closeSidebar: () => void
}

export const useAppStore = create<AppStore>((set) => ({
  toasts: [],
  addToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}` }],
    })),
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
  isNotificationPanelOpen: false,
  toggleNotificationPanel: () => set((state) => ({ isNotificationPanelOpen: !state.isNotificationPanelOpen })),
  closeNotificationPanel: () => set({ isNotificationPanelOpen: false }),
  isSidebarOpen: false,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  closeSidebar: () => set({ isSidebarOpen: false }),
}))
