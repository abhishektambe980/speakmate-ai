import { useState, type FormEvent } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, KeyRound } from 'lucide-react'
import { AuthField, AuthLayout, AuthNotice } from '@/components/auth-layout'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/forgot-password')({
  head: () => ({ meta: [{ title: 'Forgot password · SpeakMate AI' }, { name: 'description', content: 'Preview password recovery for SpeakMate AI. Email delivery and authentication are not connected.' }] }),
  component: ForgotPassword,
})

function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSubmitted(true) }
  return <AuthLayout title="Let's find your way back." description="Forgotten passwords happen. Your learning journey can wait a moment.">
    <div className="mb-7 flex size-14 items-center justify-center rounded-2xl border border-primary/10 bg-primary/5 text-primary"><KeyRound className="size-6" /></div>
    <form onSubmit={submit} className="space-y-5">
      <AuthField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" />
      <p className="text-xs leading-5 text-muted-foreground">In the connected app, you would receive an email with a link to reset your password.</p>
      {submitted && <AuthNotice>Password recovery is not connected. No reset email has been sent and no account lookup was performed.</AuthNotice>}
      <Button type="submit" className="h-11 w-full rounded-xl active:scale-[0.98] motion-reduce:transition-none">Request reset link <ArrowRight className="size-4" /></Button>
    </form>
    <Link to="/login" className="mt-7 flex items-center justify-center gap-2 text-sm font-medium text-primary hover:underline"><ArrowLeft className="size-4" /> Back to login</Link>
    <div className="mt-7 border-t border-border pt-6 text-center"><Link to="/dashboard" className="text-sm text-primary hover:underline">Explore demo</Link><p className="mt-2 text-xs text-muted-foreground">No account required</p></div>
  </AuthLayout>
}
