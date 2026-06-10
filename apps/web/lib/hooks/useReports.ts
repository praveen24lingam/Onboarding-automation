import { useQuery } from '@tanstack/react-query'
import { api } from '../api'

export type ReportType = 'active-onboarding' | 'completion' | 'delays' | 'upcoming-joiners'

export function useGetReport(type: ReportType, filters: Record<string, string | number | undefined> = {}) {
  return useQuery({
    queryKey: ['report', type, filters],
    queryFn: async () => (await api.get(`/api/v1/reports/${type}`, { params: filters })).data,
  })
}

export async function downloadReportCsv(type: ReportType, filters: Record<string, string | number | undefined> = {}) {
  const response = await api.get(`/api/v1/reports/${type}`, {
    params: filters,
    headers: { Accept: 'text/csv' },
    responseType: 'blob',
  })
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = `${type}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
