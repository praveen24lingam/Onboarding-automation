import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '../api'

export function useGetJourney(employeeProfileId: string) {
  return useQuery({ queryKey: ['journey', employeeProfileId], queryFn: async () => (await api.get(`/api/v1/journey/${employeeProfileId}`)).data, enabled: !!employeeProfileId })
}
export function useManualAdvanceStage(employeeProfileId: string) {
  return useMutation({ mutationFn: async (reason: string) => (await api.post(`/api/v1/journey/${employeeProfileId}/advance`, { reason })).data })
}

