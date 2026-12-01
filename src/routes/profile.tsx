import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Check, Globe2, Pencil, UserRound } from 'lucide-react'
import { WorkspaceLayout } from '@/components/workspace-layout'
import { Panel, WorkspaceHeading } from '@/components/workspace-shared'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export const Route = createFileRoute('/profile')({
  head: () => ({ meta: [{ title: 'Your profile · SpeakMate AI' }, { name: 'description', content: 'Preview changes to an illustrative learner profile. All edits are local and are not saved.' }] }),
  component: Profile,
})
function Profile() {
  const [name, setName] = useState('Aarav')
  const [email, setEmail] = useState('aarav@example.com')
  const [language, setLanguage] = useState('Hindi')
  const [level, setLevel] = useState('A2 · Elementary')
  const [goal, setGoal] = useState('Feel confident in everyday conversations')
  const [preview, setPreview] = useState(false)
  const fieldClass = 'mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring'
  return <WorkspaceLayout title="My profile"><WorkspaceHeading eyebrow="Your learning, your way" title="A little about you." description="Shape a learning experience that feels like yours." />
    <div className="grid items-start gap-5 lg:grid-cols-[280px_1fr]"><Panel title="Sample learner"><div className="py-5 text-center"><span className="mx-auto grid size-24 place-items-center rounded-full border-4 border-primary/10 bg-primary/7 text-3xl font-semibold text-primary">{name.trim().slice(0, 2).toUpperCase() || 'AA'}</span><h2 className="mt-4 text-xl font-semibold">{name || 'Your name'}</h2><p className="mt-1 text-xs text-muted-foreground">{level}</p><span className="mt-4 inline-flex rounded-full bg-primary/8 px-3 py-1 text-[10px] font-medium text-primary">Sample profile</span></div><div className="space-y-3 border-t border-border pt-4 text-xs text-muted-foreground"><p className="flex items-center gap-2"><Globe2 className="size-4" />{language} speaker</p><p className="flex items-center gap-2"><UserRound className="size-4" />Learning English</p></div></Panel>
    <form onSubmit={(event) => { event.preventDefault(); setPreview(true) }} onChange={() => setPreview(false)} className="space-y-5"><Panel title="Personal details" caption="Example information — use non-sensitive details in this prototype" action={<Pencil className="size-4 text-primary" />}><div className="grid gap-5 sm:grid-cols-2"><div><Label htmlFor="learner-name">Display name</Label><Input className="mt-2 h-11 rounded-xl" id="learner-name" value={name} maxLength={60} required onChange={(event) => setName(event.target.value)} /></div><div><Label htmlFor="learner-email">Email address</Label><Input className="mt-2 h-11 rounded-xl" id="learner-email" type="email" value={email} required onChange={(event) => setEmail(event.target.value)} /><p className="mt-2 text-[10px] text-muted-foreground">Example only · no email will be sent</p></div></div></Panel>
    <Panel title="Your learning preferences" caption="Make this preview feel a little more like you"><div className="grid gap-5 sm:grid-cols-2"><div><Label htmlFor="native-language">Native language</Label><select id="native-language" className={fieldClass} value={language} onChange={(event) => setLanguage(event.target.value)}>{['Hindi', 'Spanish', 'Portuguese', 'Arabic', 'Mandarin', 'Other'].map((item) => <option key={item}>{item}</option>)}</select></div><div><Label htmlFor="learning-level">English level</Label><select id="learning-level" className={fieldClass} value={level} onChange={(event) => setLevel(event.target.value)}>{['A1 · Beginner', 'A2 · Elementary', 'B1 · Intermediate', 'B2 · Upper intermediate', 'C1 · Advanced'].map((item) => <option key={item}>{item}</option>)}</select></div><div className="sm:col-span-2"><Label htmlFor="learning-goal">What would you like to achieve?</Label><select id="learning-goal" className={fieldClass} value={goal} onChange={(event) => setGoal(event.target.value)}>{['Feel confident in everyday conversations', 'Prepare for job interviews', 'Communicate better at work', 'Travel with confidence'].map((item) => <option key={item}>{item}</option>)}</select></div></div></Panel>
    <div className="flex flex-wrap items-center justify-between gap-4"><p className="max-w-sm text-xs leading-relaxed text-muted-foreground">Local page-session only. Nothing is saved to an account, and changes reset when you leave or reload.</p><Button type="submit" className="h-11 rounded-xl">Preview changes</Button></div>{preview && <div role="status" className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm"><Check className="size-4 shrink-0 text-primary" />Preview updated for {name}. These changes are not saved.</div>}</form></div>
  </WorkspaceLayout>
}
