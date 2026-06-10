import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '../api'

export function useGetSubmissions(filters: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ['submissions', filters],
    queryFn: async () => (await api.get('/api/v1/submissions', { params: filters })).data,
    refetchInterval: filters.status === 'PENDING' ? 60000 : false,
  })
}

export function useGetSubmission(id: string) {
  return useQuery({
    queryKey: ['submission', id],
    queryFn: async () => (await api.get(`/api/v1/submissions/${id}`)).data,
    enabled: !!id,
  })
}

export function useSubmitTask(employeeTaskId: string) {
  return useMutation({
    mutationFn: async (payload: { reflectionText?: string; fileUrl?: string; linkUrl?: string }) =>
      (await api.post(`/api/v1/submissions/${employeeTaskId}`, payload)).data,
  })
}

export function useReviewSubmission() {
  return useMutation({
    mutationFn: async ({ id, action, notes }: { id: string; action: 'APPROVE' | 'REQUEST_REVISION'; notes?: string }) =>
      (await api.patch(`/api/v1/submissions/${id}/review`, { action, notes })).data,
  })
}

export function useGetUploadUrl() {
  return useMutation({
    mutationFn: async (fileType: string) =>
      (await api.get('/api/v1/submissions/upload-url', { params: { fileType } })).data,
  })
}
