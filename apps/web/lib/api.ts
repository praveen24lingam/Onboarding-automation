import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { signOut } from 'next-auth/react'

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  withCredentials: true,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  config.headers = config.headers || {}
  config.headers['X-Request-ID'] = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`
  return config
})

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean }

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<any>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true
      try {
        await api.post('/api/v1/auth/refresh')
        return api(originalRequest)
      } catch (refreshError) {
        await signOut({ callbackUrl: '/login' })
        return Promise.reject(refreshError)
      }
    }
    const message =
      error.response?.data?.error?.message ||
      error.message ||
      'An unexpected error occurred'
    const normalizedError = new Error(message) as Error & { code?: string; details?: unknown }
    normalizedError.code = error.response?.data?.error?.code
    normalizedError.details = error.response?.data?.error?.details
    return Promise.reject(normalizedError)
  },
)

export default api
