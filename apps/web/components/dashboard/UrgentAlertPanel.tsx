import Link from 'next/link'
import { UrgentAlert } from '@/hooks/useDashboard'

interface UrgentAlertPanelProps {
  data: UrgentAlert[]
}

export function UrgentAlertPanel({ data }: UrgentAlertPanelProps) {
  if (!data || data.length === 0) return null

  return (
    <div className="w-full bg-swiss-accent text-swiss-white border-4 border-swiss-black p-6 md:p-8 shadow-xl relative overflow-hidden select-none">
      {/* Decorative Diagonal Stripes or Accent details */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-swiss-white/10 transform rotate-45 translate-x-12 -translate-y-12" />

      <div className="flex items-start gap-4">
        <span className="text-4xl md:text-5xl animate-bounce" role="img" aria-label="alert">
          🚨
        </span>
        <div className="space-y-4 w-full">
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-black uppercase tracking-tight text-swiss-white border-none pb-0">
            URGENT — ACTION REQUIRED
          </h2>
          
          <div className="border-t-2 border-swiss-white/20 pt-4">
            <ul className="space-y-3">
              {data.map((alert) => (
                <li key={alert.id} className="transition-all duration-150 hover:translate-x-1">
                  <Link
                    href={`/pnc/employees/${alert.employeeId}`}
                    className="inline-flex items-center gap-2 text-sm md:text-base font-bold text-swiss-white hover:underline group"
                  >
                    <span>➔</span>
                    <span>
                      <strong className="underline decoration-2">{alert.employee}</strong> — {alert.task}{' '}
                      <span className="bg-swiss-black text-swiss-accent text-xs px-2 py-0.5 ml-2 font-black">
                        OVERDUE {alert.daysOverdue} DAYS
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
