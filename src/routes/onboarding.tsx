import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, ArrowRight, Check, Clock3, Flag, Languages, Layers, ShieldCheck } from 'lucide-react'
import { AuthLayout, AuthNotice } from '@/components/auth-layout'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/onboarding')({
  head: () => ({ meta: [{ title: 'Your learning preferences · SpeakMate AI' }, { name: 'description', content: 'Choose your English learning preferences.' }] }),
  component: Onboarding,
})

const steps = [
  { title: 'Feel at home with your language.', description: 'Choose the language you would like support in.', label: 'Support language', icon: Languages, options: ['Hindi', 'Marathi'], hints: ['हिन्दी', 'मराठी'] },
  { title: 'Start right where you are.', description: 'There is no wrong answer. Pick what feels closest.', label: 'English level', icon: Layers, options: ['Beginner', 'Elementary', 'Intermediate', 'Advanced'], hints: ['I am just getting started', 'I know a few everyday phrases', 'I can talk, but sometimes get stuck', 'I want to sound more natural'] },
  { title: 'What are you working toward?', description: 'Give your practice a purpose that matters to you.', label: 'Learning goal', icon: Flag, options: ['Job Interview', 'Daily Conversation', 'Workplace', 'Travel', 'Confidence'], hints: ['Make a memorable first impression', 'Find your words in everyday moments', 'Speak up in meetings and at work', 'Explore the world with ease', 'Feel more like yourself in English'] },
  { title: 'Small habits. Real possibility.', description: 'Choose a daily target that fits your life.', label: 'Daily target', icon: Clock3, options: ['5 min', '10 min', '15 min'], hints: ['A gentle start', 'A little momentum', 'Make room to grow'] },
]

function Onboarding() {
  const navigate = useNavigate()
  const [userId, setUserId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState(['', '', '', ''])
  useEffect(() => {
    let active = true
    supabase.auth.getUser().then(async ({ data, error: authError }) => {
      if (!active) return
      if (authError || !data.user) { void navigate({ to: '/login' }); return }
      const { data: profile, error: profileError } = await supabase.from('profiles').select('native_language, english_level, learning_goal, daily_target').eq('id', data.user.id).maybeSingle()
      if (!active) return
      if (profileError) { setError(profileError.message); return }
      if (profile) setAnswers(current => [profile.native_language || '', profile.english_level || '', profile.learning_goal || '', profile.daily_target || ''].map((saved, index) => current[index] || saved))
      setUserId(data.user.id)
    }).catch(() => { if (active) setError('Unable to check your session. Please try again.') })
    return () => { active = false }
  }, [navigate])
  async function save() {
    if (!userId || saving || answers.some(answer => !answer)) return
    setSaving(true)
    setError('')
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user || user.id !== userId) throw authError || new Error('Please sign in again.')
      const { error: saveError } = await supabase.from('profiles').upsert({ id: user.id, display_name: user.user_metadata.full_name || null, native_language: answers[0], english_level: answers[1], learning_goal: answers[2], daily_target: answers[3], onboarding_completed: true, updated_at: new Date().toISOString() })
      if (saveError) throw saveError
      await navigate({ to: '/dashboard' })
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save preferences. Please try again.') }
    finally { setSaving(false) }
  }
  const complete = step === steps.length
  const current = steps[Math.min(step, steps.length - 1)]
  const Icon = current.icon
  function select(value: string) { setAnswers(previous => previous.map((answer, index) => index === step ? value : answer)) }
  return <AuthLayout title={complete ? 'A little direction for your journey.' : current.title} description={complete ? 'Here is the practice plan you explored. Your next step is simply to try.' : current.description}>
    <div className="mb-6 rounded-xl border border-border bg-secondary/50 px-4 py-3 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mr-2 inline size-4 text-primary" />Your choices are saved when you complete onboarding.</div>
    <nav aria-label="Onboarding progress" className="mb-7">
      <div className="mb-3 flex items-center justify-between text-xs"><span className="font-medium text-primary">{complete ? 'Preview complete' : `Step ${step + 1} of 4`}</span><span className="text-muted-foreground">{complete ? 'Your summary' : current.label}</span></div>
      <ol className="flex gap-2">{steps.map((item, index) => <li key={item.label} aria-current={!complete && index === step ? 'step' : undefined} className={`h-1.5 flex-1 rounded-full ${index <= step ? 'bg-primary' : 'bg-secondary'}`}><span className="sr-only">{item.label}{index < step ? ', completed' : ''}</span></li>)}</ol>
    </nav>
    {complete ? <div className="space-y-5">
      <div className="rounded-2xl border border-primary/15 bg-card p-5 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Check className="size-5" /></span><h2 className="font-semibold">Your preview preferences</h2></div><dl className="divide-y divide-border">{steps.map((item, index) => <div key={item.label} className="flex items-center justify-between gap-4 py-3 text-sm"><dt className="text-muted-foreground">{item.label}</dt><dd className="text-right font-medium">{answers[index]}</dd></div>)}</dl></div>
      <AuthNotice>{error || 'Save your preferences to continue. Dashboard activity remains illustrative sample content.'}</AuthNotice>
      <Button disabled={!userId || saving} onClick={() => void save()} className="h-11 w-full rounded-xl">{saving ? 'Saving…' : 'Save and open dashboard'} <ArrowRight className="size-4" /></Button>
      <Button variant="ghost" className="w-full rounded-xl" onClick={() => setStep(3)}><ArrowLeft className="size-4" /> Back to daily target</Button>
    </div> : <div>
      <div className="mb-4 flex items-center gap-2 text-sm font-medium"><Icon className="size-4 text-primary" />{current.label}</div>
      <fieldset className="space-y-3"><legend className="sr-only">{current.label}</legend>{current.options.map((option, index) => <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors motion-reduce:transition-none ${answers[step] === option ? 'border-primary bg-primary/5 shadow-sm' : 'border-border bg-card hover:border-primary/40 hover:bg-secondary/40'}`}>
        <input type="radio" name={`step-${step}`} value={option} checked={answers[step] === option} onChange={() => select(option)} className="size-4 shrink-0 accent-primary" /><span className="flex-1"><span className="block text-sm font-medium">{option}</span><span className="mt-0.5 block text-xs text-muted-foreground">{current.hints[index]}</span></span>{answers[step] === option && <Check aria-hidden="true" className="size-4 text-primary" />}
      </label>)}</fieldset>
      <div className="mt-7 flex items-center gap-3"><Button variant="outline" disabled={step === 0} onClick={() => setStep(value => value - 1)} className="h-11 rounded-xl"><ArrowLeft className="size-4" /> Back</Button><Button disabled={!answers[step]} onClick={() => setStep(value => value + 1)} className="h-11 flex-1 rounded-xl active:scale-[0.98] motion-reduce:transition-none">{step === 3 ? 'View summary' : 'Continue'} <ArrowRight className="size-4" /></Button></div>
      {error && <AuthNotice>{error}</AuthNotice>}
    </div>}
  </AuthLayout>
}
