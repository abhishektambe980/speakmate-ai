import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, KeyRound } from 'lucide-react'
import { recoveryKey, supabase } from '@/lib/supabase'
import { AuthField, AuthLayout, AuthNotice } from '@/components/auth-layout'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/reset-password')({
  head: () => ({ meta: [{ title: 'Reset password · SpeakMate AI' }, { name: 'description', content: 'Choose a new password for your SpeakMate AI account.' }] }),
  component: ResetPassword,
})

const expiredMessage = 'This password reset link is invalid or has expired. Please request a new link.'

function ResetPassword() {
  const navigate = useNavigate()
  const [checking, setChecking] = useState(true)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [complete, setComplete] = useState(false)
  const [message, setMessage] = useState('')
  const submitting = useRef(false)

  useEffect(() => {
    let active = true
    let revision = 0
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const query = new URLSearchParams(window.location.search)
    const linkError = hash.get('error_description') || query.get('error_description')
      || hash.get('error') || query.get('error')
    let recoveryUser: string | null = null
    try { recoveryUser = sessionStorage.getItem(recoveryKey) } catch { /* Storage may be unavailable. */ }
    function applySession(session: { expires_at?: number; user: { id: string } } | null) {
      if (!active) return
      const valid = !linkError && !!session && recoveryUser === session.user.id && (!session.expires_at || session.expires_at * 1000 > Date.now())
      setReady(valid)
      setChecking(false)
      setMessage(valid ? '' : linkError ? `${linkError} Please request a new reset link.` : expiredMessage)
    }
    // Supabase initializes the session from the recovery URL; do not parse or store tokens here.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'INITIAL_SESSION' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
        if (event === 'PASSWORD_RECOVERY') recoveryUser = session?.user.id ?? null
        if (event === 'SIGNED_OUT') recoveryUser = null
        if (!recoveryUser) { try { recoveryUser = sessionStorage.getItem(recoveryKey) } catch { /* Ignore unavailable storage. */ } }
        revision += 1
        applySession(session)
      }
    })
    const initialRevision = revision
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || revision !== initialRevision) return
      if (error) {
        setReady(false)
        setChecking(false)
        setMessage(`${error.message} Please request a new reset link.`)
      } else applySession(data.session)
    }).catch((error: unknown) => {
      if (!active || revision !== initialRevision) return
      setChecking(false)
      setReady(false)
      setMessage(error instanceof Error ? error.message : expiredMessage)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || checking || !ready || complete) return
    const form = event.currentTarget
    const data = new FormData(form)
    const password = String(data.get('password') ?? '')
    if (password.length < 8) { setMessage('Use at least 8 characters for your password.'); return }
    if (password !== data.get('confirm')) { setMessage('Your passwords do not match. Please check both fields.'); return }
    submitting.current = true
    setBusy(true)
    setMessage('')
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) throw sessionError
      if (!sessionData.session || (sessionData.session.expires_at && sessionData.session.expires_at * 1000 <= Date.now())) {
        setReady(false)
        throw new Error(expiredMessage)
      }
      const { error } = await supabase.auth.updateUser({ password })
      if (error) {
        if (error.status === 401 || error.status === 403 || error.code === 'session_not_found' || error.code === 'refresh_token_not_found') {
          setReady(false)
          throw new Error(`${error.message} Please request a new reset link.`)
        }
        throw error
      }
      form.reset()
      try { sessionStorage.removeItem(recoveryKey) } catch { /* Ignore unavailable storage. */ }
      setComplete(true)
      setMessage('Your password has been updated successfully.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (error as { message?: string })?.message || 'Unable to update your password. Please try again.')
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  return <AuthLayout title="A fresh start." description="Choose a new password and get back to your learning journey.">
    <div className="mb-7 flex size-14 items-center justify-center rounded-2xl border border-primary/10 bg-primary/5 text-primary"><KeyRound className="size-6" /></div>
    {checking ? <AuthNotice>Checking your password reset link…</AuthNotice> : complete ? <>
      <AuthNotice>{message}</AuthNotice>
      <Button onClick={() => void navigate({ to: '/login' })} className="mt-5 h-11 w-full rounded-xl">Back to login <ArrowRight className="size-4" /></Button>
    </> : ready ? <form onSubmit={submit} className="space-y-5">
      <AuthField id="password" label="New password" type="password" minLength={8} autoComplete="new-password" placeholder="At least 8 characters" />
      <AuthField id="confirm" label="Confirm password" type="password" minLength={8} autoComplete="new-password" placeholder="Repeat password" />
      {message && <AuthNotice>{message}</AuthNotice>}
      <Button type="submit" disabled={busy} className="h-11 w-full rounded-xl active:scale-[0.98] motion-reduce:transition-none">{busy ? 'Updating password…' : 'Update password'} <ArrowRight className="size-4" /></Button>
    </form> : <>
      <AuthNotice>{message || expiredMessage}</AuthNotice>
      <Link to="/forgot-password" className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-primary hover:underline">Request a new reset link <ArrowRight className="size-4" /></Link>
    </>}
    {!complete && <Link to="/login" className="mt-7 flex items-center justify-center gap-2 text-sm font-medium text-primary hover:underline"><ArrowLeft className="size-4" /> Back to login</Link>}
  </AuthLayout>
}
