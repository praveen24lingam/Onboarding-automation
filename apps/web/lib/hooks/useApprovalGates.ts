import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'

export function useGetApprovalGates(employeeProfileId: string) {
  return useQuery({
    queryKey: ['approval-gates', employeeProfileId],
    queryFn: async () => (await api.get(`/api/v1/approval-gates/${employeeProfileId}`)).data,
    enabled: !!employeeProfileId,
  })
}

export function useReviewApprovalGate(employeeProfileId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: 'APPROVED' | 'REJECTED'; notes?: string }) =>
      (await api.patch(`/api/v1/approval-gates/${id}`, { status, notes })).data,
    onSuccess: () => {
      if (employeeProfileId) queryClient.invalidateQueries({ queryKey: ['approval-gates', employeeProfileId] })
      queryClient.invalidateQueries({ queryKey: ['employee'] })
    },
  })
}
