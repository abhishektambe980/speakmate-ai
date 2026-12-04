import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Check, LockKeyhole, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import { WorkspaceLayout } from '@/components/workspace-layout'
import { Panel, WorkspaceHeading } from '@/components/workspace-shared'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export const Route = createFileRoute('/settings')({
  head: () => ({ meta: [{ title: 'Settings · SpeakMate AI' }, { name: 'description', content: 'Preview local learning settings. Account management and notifications are not connected in this frontend prototype.' }] }),
  component: Settings,
})
function Settings() {
  const [goal, setGoal] = useState('15')
  const [preview, setPreview] = useState(false)
  return <WorkspaceLayout title="Settings"><WorkspaceHeading eyebrow="Make space for your own pace" title="The little things, your way." description="Adjust the prototype to explore your ideal learning routine." />
    <form onSubmit={(event) => { event.preventDefault(); setPreview(true) }} onChange={() => setPreview(false)} className="max-w-4xl space-y-5"><Panel title="Learning routine" caption="A goal that fits your day" action={<SlidersHorizontal className="size-5 text-primary" />}><Label htmlFor="daily-goal">Daily practice goal</Label><select id="daily-goal" value={goal} onChange={(event) => setGoal(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring sm:max-w-xs"><option value="5">5 minutes · A little moment</option><option value="10">10 minutes · A steady rhythm</option><option value="15">15 minutes · A daily habit</option><option value="30">30 minutes · A deeper dive</option></select><p className="mt-3 text-xs text-muted-foreground">This only updates the preview. Your sample dashboard metrics won't change.</p></Panel>
      <div className="flex flex-wrap items-center justify-between gap-4"><p className="max-w-md text-xs leading-relaxed text-muted-foreground">Local page-session only. Preferences are not saved or scheduled and reset when you leave or reload.</p><Button type="submit" className="h-11 rounded-xl">Preview changes</Button></div>{preview && <p role="status" className="flex items-center gap-2 rounded-xl border border-primary/15 bg-primary/5 p-4 text-sm"><Check className="size-4 text-primary" />Preview: {goal} minutes daily. No preferences have been saved.</p>}
    </form>
    <div className="max-w-4xl space-y-5"><Panel title="Privacy, by design" action={<ShieldCheck className="size-5 text-primary" />}><p className="text-sm leading-relaxed text-muted-foreground">Your onboarding choices are stored in your account. Conversations and scores in the workspace are illustrative examples.</p></Panel><Panel title="Account management" caption="These actions are not available here yet" action={<LockKeyhole className="size-5 text-muted-foreground" />}><div className="space-y-4">{[{ title: 'Change password', description: 'Use the password reset flow from the login page.' }, { title: 'Export account data', description: 'Account data export is not available yet.' }, { title: 'Delete account', description: 'Account deletion is not available here yet.' }].map((item) => <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 last:border-0 last:pb-0" key={item.title}><div><h3 className="text-sm font-medium">{item.title}</h3><p className="mt-1 text-xs text-muted-foreground">{item.description}</p></div><Button disabled variant="outline" size="sm">Not available</Button></div>)}</div></Panel></div>
  </WorkspaceLayout>
}
