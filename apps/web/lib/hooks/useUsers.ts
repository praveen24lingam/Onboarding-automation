import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'

export function useGetUsers(filters: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ['users', filters],
    queryFn: async () => (await api.get('/api/v1/users', { params: filters })).data,
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { name: string; email: string; role: 'PNC' | 'MANAGER' | 'BUDDY' }) =>
      (await api.post('/api/v1/users', payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...payload }: { id: string; name?: string; role?: 'PNC' | 'MANAGER' | 'BUDDY' }) =>
      (await api.patch(`/api/v1/users/${id}`, payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useDeactivateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => (await api.delete(`/api/v1/users/${id}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}
