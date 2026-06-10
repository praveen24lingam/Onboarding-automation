import { Card } from '@/components/ui/Card'

export function SwissPage({ title, eyebrow, children }: { title: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <div className="min-h-screen space-y-6 bg-swiss-white p-6 md:p-12">
      <div className="border-b-4 border-swiss-black pb-4">
        {eyebrow && <p className="text-xs font-black uppercase tracking-widest text-swiss-black/60">{eyebrow}</p>}
        <h1 className="text-4xl font-black uppercase leading-none tracking-tight text-swiss-black md:text-6xl">{title}</h1>
      </div>
      {children ?? (
        <Card>
          <p className="text-sm font-bold uppercase tracking-widest text-swiss-black/70">This workspace is ready for the next screen prompt.</p>
        </Card>
      )}
    </div>
  )
}
