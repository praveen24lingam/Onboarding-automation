import { useMutation, useQuery, type UseMutationOptions, type UseQueryOptions } from '@tanstack/react-query'
import apiClient from '../api'

export function useApiQuery<T>(queryKey: unknown[], url: string, options?: Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>) {
  return useQuery<T>({
    queryKey,
    queryFn: async () => {
      const { data } = await apiClient.get(url)
      return (data?.data ?? data) as T
    },
    staleTime: 30 * 1000,
    retry: 1,
    ...options,
  })
}

export function useApiMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: UseMutationOptions<TData, Error, TVariables>,
) {
  return useMutation<TData, Error, TVariables>({
    mutationFn,
    retry: 1,
    ...options,
  })
}
