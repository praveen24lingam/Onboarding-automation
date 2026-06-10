export function unwrapData<T>(response: any, fallback: T): T {
  return (response?.data?.data ?? response?.data ?? response ?? fallback) as T
}

export function unwrapList<T>(response: any): T[] {
  const payload = response?.data?.data ?? response?.data ?? response
  if (Array.isArray(payload)) return payload as T[]
  if (Array.isArray(payload?.data)) return payload.data as T[]
  return []
}

export function unwrapMeta(response: any) {
  return response?.data?.meta ?? response?.meta ?? response?.data?.data?.meta ?? { page: 1, total: 0, limit: 20 }
}
