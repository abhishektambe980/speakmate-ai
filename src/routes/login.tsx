import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { supabase } from '@/lib/supabase'
import { getPostSignInDestination, signInWithGoogle } from '@/lib/google-auth'
import { ArrowRight, CircleUserRound } from 'lucide-react'
import { AuthField, AuthLayout, AuthNotice } from '@/components/auth-layout'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/login')({
  head: () => ({ meta: [{ title: 'Log in · SpeakMate AI' }, { name: 'description', content: 'Log in to continue your English learning journey with SpeakMate AI.' }] }),
  component: Login,
})

function Login() {
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.get('oauth') !== 'google') return
    let active = true
    const hash = new URLSearchParams(url.hash.slice(1))
    const callbackError = url.searchParams.get('error_description') || hash.get('error_description') || url.searchParams.get('error') || hash.get('error')
    async function finish() {
      try {
        await Promise.resolve()
        if (active) setBusy(true)
        if (callbackError) throw new Error(callbackError)
        const { data, error } = await supabase.auth.getSession()
        if (error) throw error
        if (!data.session?.user) throw new Error('Google sign-in did not return a session. Please try again.')
        const destination = await getPostSignInDestination(data.session.user.id)
        if (active) { window.history.replaceState(window.history.state, '', '/login'); await navigate({ to: destination, replace: true }) }
      } catch (error) {
        if (active) { window.history.replaceState(window.history.state, '', '/login'); setMessage(error instanceof Error ? error.message : 'Unable to complete Google sign-in. Please try again.') }
      } finally { if (active) setBusy(false) }
    }
    void finish()
    return () => { active = false }
  }, [navigate])
  async function googleSignIn() {
    if (submitting.current || busy) return
    submitting.current = true
    setBusy(true)
    setMessage('')
    try { await signInWithGoogle() }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to start Google sign-in. Please try again.'); submitting.current = false; setBusy(false) }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = new FormData(event.currentTarget)
    submitting.current = true
    setBusy(true)
    setMessage('')
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: String(form.get('email') ?? '').trim(),
        password: String(form.get('password') ?? ''),
      })
      if (error) throw error
      if (!data.user || !data.session) throw new Error('Sign-in did not return a session. Please try again.')
      await navigate({ to: await getPostSignInDestination(data.user.id) })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (error as { message?: string })?.message || 'Unable to log in. Please try again.')
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }
  return <AuthLayout title="Good to see you again." description="Your next confident conversation is one small step away.">
    <Button type="button" disabled={busy} onClick={() => void googleSignIn()} variant="outline" className="h-11 w-full rounded-xl"><CircleUserRound className="size-4" /> Continue with Google</Button>
    <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or continue with email<span className="h-px flex-1 bg-border" /></div>
    <form onSubmit={submit} className="space-y-5">
      <AuthField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" />
      <AuthField id="password" label="Password" type="password" minLength={8} autoComplete="current-password" placeholder="At least 8 characters" />
      <div className="text-right"><Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link></div>
      {message && <AuthNotice>{message}</AuthNotice>}
      <Button type="submit" disabled={busy} className="h-11 w-full rounded-xl active:scale-[0.98] motion-reduce:transition-none">{busy ? 'Logging in…' : 'Log in'} <ArrowRight className="size-4" /></Button>
    </form>
    <p className="mt-6 text-center text-sm text-muted-foreground">New here? <Link to="/signup" className="font-medium text-primary hover:underline">Create an account</Link></p>
  </AuthLayout>
}
