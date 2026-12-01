import { useState, type FormEvent } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, CircleUserRound } from 'lucide-react'
import { AuthField, AuthLayout, AuthNotice } from '@/components/auth-layout'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/login')({
  head: () => ({ meta: [{ title: 'Log in · SpeakMate AI' }, { name: 'description', content: 'Preview the SpeakMate AI login experience or explore the English learning demo without an account.' }] }),
  component: Login,
})

function Login() {
  const [submitted, setSubmitted] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }
  return <AuthLayout title="Good to see you again." description="Your next confident conversation is one small step away.">
    <Button disabled variant="outline" className="h-11 w-full rounded-xl"><CircleUserRound className="size-4" /> Continue with Google · Not connected</Button>
    <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or continue with email<span className="h-px flex-1 bg-border" /></div>
    <form onSubmit={submit} className="space-y-5">
      <AuthField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" />
      <AuthField id="password" label="Password" type="password" minLength={8} autoComplete="current-password" placeholder="At least 8 characters" />
      <div className="text-right"><Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link></div>
      {submitted && <AuthNotice>Authentication is not connected. You have not been signed in. You can explore the demo without an account below.</AuthNotice>}
      <Button type="submit" className="h-11 w-full rounded-xl active:scale-[0.98] motion-reduce:transition-none">Log in <ArrowRight className="size-4" /></Button>
    </form>
    <p className="mt-6 text-center text-sm text-muted-foreground">New here? <Link to="/signup" className="font-medium text-primary hover:underline">Create an account</Link></p>
    <div className="mt-7 border-t border-border pt-6 text-center"><Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">Explore demo <ArrowRight className="size-4" /></Link><p className="mt-2 text-xs text-muted-foreground">No sign-in required</p></div>
  </AuthLayout>
}
