import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'

export function WorkspaceHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p><h1 className="text-3xl font-semibold tracking-tight md:text-[34px]">{title}</h1><p className="mt-2 text-sm text-muted-foreground">{description}</p></div>{action}</div>
}

export function Panel({ title, caption, children, action, className = '' }: { title: string; caption?: string; children: ReactNode; action?: ReactNode; className?: string }) {
  return <Card className={`gap-0 rounded-2xl border-primary/10 py-0 shadow-sm ${className}`}><div className="flex items-center justify-between gap-3 p-5 pb-4"><div><h2 className="font-semibold">{title}</h2>{caption && <p className="mt-1 text-xs text-muted-foreground">{caption}</p>}</div>{action}</div><div className="px-5 pb-5">{children}</div></Card>
}

export function SampleTag() {
  return <span className="rounded-md bg-secondary px-2 py-1 text-[10px] font-medium text-muted-foreground">Sample data</span>
}

export function WeeklyChart() {
  const days = [{ day: 'Mon', minutes: 12 }, { day: 'Tue', minutes: 18 }, { day: 'Wed', minutes: 10 }, { day: 'Thu', minutes: 24 }, { day: 'Fri', minutes: 16 }, { day: 'Sat', minutes: 28 }, { day: 'Sun', minutes: 8 }]
  return <div role="img" aria-label="Sample weekly practice minutes: Monday 12, Tuesday 18, Wednesday 10, Thursday 24, Friday 16, Saturday 28, Sunday 8." className="pt-5"><div className="relative flex h-40 items-end justify-around gap-3 border-b border-border px-2"><div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-border" /><div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-border" />{days.map(({ day, minutes }, index) => <div key={day} className="relative flex h-full flex-1 items-end justify-center"><div title={`${day}: ${minutes} minutes (sample)`} className={`relative w-full max-w-9 rounded-t-md transition-opacity hover:opacity-70 ${index === 5 ? 'bg-primary' : 'bg-primary/20'} ${['h-[40%]', 'h-[60%]', 'h-[33%]', 'h-[80%]', 'h-[53%]', 'h-[93%]', 'h-[27%]'][index]}`}><span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-medium text-muted-foreground">{minutes}</span></div></div>)}</div><div className="mt-3 flex justify-around gap-3 px-2">{days.map(({ day }) => <span className="flex-1 text-center text-[10px] text-muted-foreground" key={day}>{day}</span>)}</div></div>
}
