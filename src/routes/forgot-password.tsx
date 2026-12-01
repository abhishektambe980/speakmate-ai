import { useRef, useState, type FormEvent } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, ArrowRight, KeyRound } from 'lucide-react'
import { AuthField, AuthLayout, AuthNotice } from '@/components/auth-layout'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/forgot-password')({
  head: () => ({ meta: [{ title: 'Forgot password · SpeakMate AI' }, { name: 'description', content: 'Request a password reset link for your SpeakMate AI account.' }] }),
  component: ForgotPassword,
})

function ForgotPassword() {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = new FormData(event.currentTarget)
    submitting.current = true
    setBusy(true)
    setMessage('')
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(String(form.get('email') ?? '').trim(), {
        redirectTo: 'https://speakmate-ai-614nusvj.blinkpowered.com/reset-password',
      })
      if (error) throw error
      setMessage('If an account exists for this email, you will receive a password reset link. Please check your inbox and spam folder.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (error as { message?: string })?.message || 'Unable to request a reset link. Please try again.')
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }
  return <AuthLayout title="Let's find your way back." description="Forgotten passwords happen. Your learning journey can wait a moment.">
    <div className="mb-7 flex size-14 items-center justify-center rounded-2xl border border-primary/10 bg-primary/5 text-primary"><KeyRound className="size-6" /></div>
    <form onSubmit={submit} className="space-y-5">
      <AuthField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" />
      <p className="text-xs leading-5 text-muted-foreground">We'll email you a link to reset your password.</p>
      {message && <AuthNotice>{message}</AuthNotice>}
      <Button type="submit" disabled={busy} className="h-11 w-full rounded-xl active:scale-[0.98] motion-reduce:transition-none">{busy ? 'Requesting link…' : 'Request reset link'} <ArrowRight className="size-4" /></Button>
    </form>
    <Link to="/login" className="mt-7 flex items-center justify-center gap-2 text-sm font-medium text-primary hover:underline"><ArrowLeft className="size-4" /> Back to login</Link>
  </AuthLayout>
}
