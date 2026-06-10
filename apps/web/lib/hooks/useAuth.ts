import { useMutation } from '@tanstack/react-query'
import { api } from '../api'

export function useRequestMagicLink() {
  return useMutation({
    mutationFn: async (personal_email: string) => {
      const { data } = await api.post('/api/v1/auth/magic-link/request', { personal_email })
      return data
    },
  })
}

export function useLogout() {
  return useMutation({
    mutationFn: async () => api.post('/api/v1/auth/logout'),
  })
}

