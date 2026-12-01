import { useState, type FormEvent } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, CircleUserRound } from 'lucide-react'
import { AuthField, AuthLayout, AuthNotice } from '@/components/auth-layout'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export const Route = createFileRoute('/signup')({
  head: () => ({ meta: [{ title: 'Sign up · SpeakMate AI' }, { name: 'description', content: 'Preview signup for supportive English practice in Hindi and Marathi. No account is created in this frontend demo.' }] }),
  component: Signup,
})

function Signup() {
  const [message, setMessage] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!String(data.get('name')).trim()) { setMessage('Please enter your full name.'); return }
    if (data.get('password') !== data.get('confirm')) { setMessage('Your passwords do not match. Please check both fields.'); return }
    setMessage('Authentication is not connected. No account has been created and your details have not been saved. Try the onboarding preview below, without an account.')
  }
  return <AuthLayout title="A confident new beginning." description="Make room for a little English practice, and a lot more possibility.">
    <Button disabled variant="outline" className="h-11 w-full rounded-xl"><CircleUserRound className="size-4" /> Continue with Google · Not connected</Button>
    <div className="my-5 flex items-center gap-4 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or use your email<span className="h-px flex-1 bg-border" /></div>
    <form onSubmit={submit} onChange={() => setMessage('')} className="space-y-4">
      <AuthField id="name" label="Full name" autoComplete="name" placeholder="Your full name" />
      <AuthField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" />
      <div className="grid gap-4 sm:grid-cols-2"><AuthField id="password" label="Password" type="password" minLength={8} autoComplete="new-password" placeholder="8+ characters" /><AuthField id="confirm" label="Confirm password" type="password" minLength={8} autoComplete="new-password" placeholder="Repeat password" /></div>
      <div className="space-y-2"><Label htmlFor="language">Preferred support language</Label><select id="language" name="language" required defaultValue="" className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"><option value="" disabled>Choose your language</option><option value="Hindi">Hindi · हिन्दी</option><option value="Marathi">Marathi · मराठी</option></select></div>
      <label className="flex items-start gap-3 text-xs leading-5 text-muted-foreground"><input required name="terms" type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" /><span>I agree to the <Link to="/terms" className="font-medium text-primary hover:underline">Terms of Service</Link>.</span></label>
      {message && <AuthNotice>{message}</AuthNotice>}
      <Button type="submit" className="h-11 w-full rounded-xl active:scale-[0.98] motion-reduce:transition-none">Create account <ArrowRight className="size-4" /></Button>
    </form>
    <p className="mt-5 text-center text-sm text-muted-foreground">Already have an account? <Link to="/login" className="font-medium text-primary hover:underline">Log in</Link></p>
    <div className="mt-6 space-y-3 border-t border-border pt-5 text-center"><Link to="/onboarding" className="block text-sm font-medium text-primary hover:underline">Preview onboarding (no account required) →</Link><Link to="/dashboard" className="inline-block text-xs text-muted-foreground hover:text-primary hover:underline">Explore demo</Link></div>
  </AuthLayout>
}
