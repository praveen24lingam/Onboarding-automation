import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '../api'

export function useGetEmployeeTasks(employeeProfileId: string) {
  return useQuery({
    queryKey: ['employee-tasks', employeeProfileId],
    queryFn: async () => (await api.get(`/api/v1/employee-tasks/${employeeProfileId}`)).data,
    enabled: !!employeeProfileId,
  })
}

export function useGetTaskDetail(employeeProfileId: string, taskId: string) {
  return useQuery({
    queryKey: ['employee-task', employeeProfileId, taskId],
    queryFn: async () => (await api.get(`/api/v1/employee-tasks/${employeeProfileId}/${taskId}`)).data,
    enabled: !!employeeProfileId && !!taskId,
  })
}

export function useConfirmTask(employeeProfileId: string, taskId: string) {
  return useMutation({
    mutationFn: async () => (await api.patch(`/api/v1/employee-tasks/${employeeProfileId}/${taskId}/confirm`)).data,
  })
}
