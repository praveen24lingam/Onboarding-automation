import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface TableColumn<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  className?: string
}

export interface TableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  keyExtractor: (row: T) => string
  striped?: boolean
  emptyMessage?: string
  className?: string
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  striped = true,
  emptyMessage = 'No data available',
  className,
}: TableProps<T>) {
  if (data.length === 0) {
    return (
      <p className="border-2 border-swiss-black bg-swiss-muted px-6 py-8 text-center text-sm font-bold uppercase text-swiss-black/60">
        {emptyMessage}
      </p>
    )
  }

  return (
    <div className={cn('w-full overflow-x-auto border-2 border-swiss-black', className)}>
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-swiss-black bg-swiss-black text-swiss-white">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  'px-4 py-3 text-xs font-extrabold uppercase tracking-wider',
                  col.className,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr
              key={keyExtractor(row)}
              className={cn(
                'border-b border-swiss-black/20',
                striped && index % 2 === 1 && 'bg-swiss-muted/50',
              )}
            >
              {columns.map((col) => (
                <td key={col.key} className={cn('px-4 py-3 text-sm', col.className)}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
