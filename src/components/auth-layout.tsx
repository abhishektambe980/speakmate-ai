import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, AudioLines, Check, MessageCircle, Mic } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function AuthLayout({ children, title, description }: { children: ReactNode; title: string; description: string }) {
  return <main className="min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-[0.95fr_1.05fr]">
    <section className="relative hidden flex-col overflow-hidden bg-foreground p-12 text-primary-foreground lg:flex xl:p-16">
      <Link to="/" className="relative flex w-fit items-center gap-2.5 text-xl font-semibold tracking-tight hover:opacity-80"><span className="grid size-10 place-items-center rounded-xl bg-primary"><AudioLines className="size-6" /></span>SpeakMate<span className="text-sm font-normal opacity-60">AI</span></Link>
      <div className="relative my-auto py-14">
        <p className="text-xs font-medium uppercase tracking-[0.2em] opacity-60">A little practice. A stronger voice.</p>
        <h2 className="mt-5 max-w-md font-serif text-4xl leading-tight xl:text-5xl">Your words.<br />Your confidence.<br /><span className="opacity-60">Your next chapter.</span></h2>
        <p className="mt-6 max-w-sm text-sm leading-7 opacity-70">A welcoming space to practice English, with Hindi and Marathi support. Start where you are. Grow at your own pace.</p>
        <div aria-hidden="true" className="relative mt-12 max-w-sm rounded-3xl border border-primary-foreground/15 bg-primary-foreground/5 p-6 shadow-lg">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-primary/70"><MessageCircle className="size-5" /></span><span className="text-sm">Every conversation is a new beginning.</span></div>
          <div className="my-6 flex h-12 items-center justify-center gap-1.5">{[14, 24, 36, 20, 44, 30, 48, 28, 40, 20, 32, 16].map((height, i) => <span key={i} className="w-1.5 rounded-full bg-primary-foreground/60" style={{ height }} />)}</div>
          <div className="flex items-center justify-between border-t border-primary-foreground/15 pt-4 text-xs opacity-75"><span className="flex items-center gap-2"><Mic className="size-4" /> One small step, every day</span><Check className="size-4" /></div>
        </div>
      </div>
      <p className="text-xs opacity-50">Progress starts with the courage to try.</p>
    </section>
    <section className="flex min-h-dvh flex-col px-6 py-7 sm:px-12 lg:px-14">
      <div className="flex items-center justify-between gap-4 text-xs"><Link to="/" className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-primary"><ArrowLeft className="size-3.5" /> Back to home</Link><span className="rounded-full border border-border px-3 py-1 text-muted-foreground">Frontend preview</span></div>
      <div className="mx-auto my-auto w-full max-w-md py-10">
        <Link to="/" className="mb-8 flex items-center gap-2 font-semibold lg:hidden"><AudioLines className="size-6 text-primary" /> SpeakMate AI</Link>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mb-8 mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
        {children}
      </div>
      <p className="text-center text-xs leading-5 text-muted-foreground">A safe place to begin. No account or progress is saved in this preview.</p>
    </section>
  </main>
}

export function AuthField({ id, label, type = 'text', autoComplete, minLength, placeholder }: { id: string; label: string; type?: string; autoComplete?: string; minLength?: number; placeholder?: string }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label><Input id={id} name={id} type={type} autoComplete={autoComplete} minLength={minLength} placeholder={placeholder} required className="h-11 rounded-xl bg-card" /></div>
}

export function AuthNotice({ children }: { children: ReactNode }) {
  return <p role="status" className="rounded-xl border border-primary/15 bg-primary/5 p-4 text-sm leading-6 text-foreground">{children}</p>
}
