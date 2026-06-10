import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'

export function useGetNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/api/v1/notifications')).data,
    refetchInterval: 30000,
    refetchIntervalInBackground: false,
  })
}
export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => (await api.patch(`/api/v1/notifications/${id}/read`)).data,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] })
      const previous = queryClient.getQueryData<any>(['notifications'])
      queryClient.setQueryData(['notifications'], (current: any) => {
        const rows = current?.data ?? []
        return { ...current, data: rows.map((item: any) => item.id === id ? { ...item, isRead: true } : item) }
      })
      return { previous }
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(['notifications'], context.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })
}
export function useMarkAllRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => (await api.patch('/api/v1/notifications/read-all')).data,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] })
      const previous = queryClient.getQueryData<any>(['notifications'])
      queryClient.setQueryData(['notifications'], (current: any) => {
        const rows = current?.data ?? []
        return { ...current, data: rows.map((item: any) => ({ ...item, isRead: true })) }
      })
      return { previous }
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(['notifications'], context.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })
}
