import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'

export function useGetEmployees(filters: Record<string, string | number | undefined>) {
  return useQuery({
    queryKey: ['employees', filters],
    queryFn: async () => (await api.get('/api/v1/employees', { params: filters })).data,
  })
}
export function useGetEmployee(id: string) {
  return useQuery({ queryKey: ['employee', id], queryFn: async () => (await api.get(`/api/v1/employees/${id}`)).data, enabled: !!id })
}
export function useGetMyEmployeeProfile() {
  return useQuery({ queryKey: ['employee-me'], queryFn: async () => (await api.get('/api/v1/employees/me')).data })
}
export function useCreateEmployee() {
  return useMutation({ mutationFn: async (payload: any) => (await api.post('/api/v1/employees', payload)).data })
}
export function useUpdateEmployee(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: any) => (await api.patch(`/api/v1/employees/${id}`, payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee', id] })
      queryClient.invalidateQueries({ queryKey: ['employee-me'] })
      queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}
export function useAssignEmployee(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { managerId?: string; buddyId?: string }) => (await api.patch(`/api/v1/employees/${id}/assign`, payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee', id] })
      queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}
export function useDeactivateEmployee(id: string) {
  return useMutation({ mutationFn: async () => (await api.delete(`/api/v1/employees/${id}`)).data })
}
