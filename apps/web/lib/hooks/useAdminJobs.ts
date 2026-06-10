import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'

export function useGetAdminJobs() {
  return useQuery({
    queryKey: ['admin-jobs'],
    queryFn: async () => (await api.get('/api/v1/admin/jobs')).data,
  })
}

export function useRetryAdminJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => (await api.patch(`/api/v1/admin/jobs/${id}/retry`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-jobs'] }),
  })
}
