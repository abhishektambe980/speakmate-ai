import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Bell, Check, LockKeyhole, ShieldCheck, SlidersHorizontal } from 'lucide-react'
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
  const [reminders, setReminders] = useState(true)
  const [tips, setTips] = useState(false)
  const [preview, setPreview] = useState(false)
  return <WorkspaceLayout title="Settings"><WorkspaceHeading eyebrow="Make space for your own pace" title="The little things, your way." description="Adjust the prototype to explore your ideal learning routine." />
    <form onSubmit={(event) => { event.preventDefault(); setPreview(true) }} onChange={() => setPreview(false)} className="max-w-4xl space-y-5"><Panel title="Learning routine" caption="A goal that fits your day" action={<SlidersHorizontal className="size-5 text-primary" />}><Label htmlFor="daily-goal">Daily practice goal</Label><select id="daily-goal" value={goal} onChange={(event) => setGoal(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring sm:max-w-xs"><option value="5">5 minutes · A little moment</option><option value="10">10 minutes · A steady rhythm</option><option value="15">15 minutes · A daily habit</option><option value="30">30 minutes · A deeper dive</option></select><p className="mt-3 text-xs text-muted-foreground">This only updates the preview. Your sample dashboard metrics won't change.</p></Panel>
      <Panel title="A gentle nudge" caption="Notification preference preview — no notifications are sent" action={<Bell className="size-5 text-primary" />}><div className="divide-y divide-border">{[{ id: 'reminders', label: 'Practice reminders', description: 'A little encouragement to make time for English.', checked: reminders, change: setReminders }, { id: 'tips', label: 'Learning tips', description: 'Ideas for bringing English into your everyday life.', checked: tips, change: setTips }].map((item) => <div className="flex items-center justify-between gap-6 py-4" key={item.id}><Label htmlFor={item.id} className="block cursor-pointer"><span className="block text-sm font-medium">{item.label}</span><span className="mt-1.5 block text-xs font-normal leading-relaxed text-muted-foreground">{item.description}</span></Label><input className="size-5 shrink-0 accent-primary" id={item.id} type="checkbox" checked={item.checked} onChange={(event) => item.change(event.target.checked)} /></div>)}</div></Panel>
      <div className="flex flex-wrap items-center justify-between gap-4"><p className="max-w-md text-xs leading-relaxed text-muted-foreground">Local page-session only. Preferences are not saved or scheduled and reset when you leave or reload.</p><Button type="submit" className="h-11 rounded-xl">Preview changes</Button></div>{preview && <p role="status" className="flex items-center gap-2 rounded-xl border border-primary/15 bg-primary/5 p-4 text-sm"><Check className="size-4 text-primary" />Preview: {goal} minutes daily. No preferences have been saved.</p>}
    </form>
    <div className="max-w-4xl space-y-5"><Panel title="Privacy, by design" action={<ShieldCheck className="size-5 text-primary" />}><p className="text-sm leading-relaxed text-muted-foreground">This workspace doesn't record your voice, send your drafts to AI, or store your profile edits. The conversations and scores you see are clearly labelled static examples.</p></Panel><Panel title="Account management" caption="Not connected in this prototype" action={<LockKeyhole className="size-5 text-muted-foreground" />}><div className="space-y-4">{[{ title: 'Change password', description: 'Authentication is not connected.' }, { title: 'Export account data', description: 'No account data is stored by this prototype.' }, { title: 'Delete account', description: 'There is no real account to delete.' }].map((item) => <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 last:border-0 last:pb-0" key={item.title}><div><h3 className="text-sm font-medium">{item.title}</h3><p className="mt-1 text-xs text-muted-foreground">{item.description}</p></div><Button disabled variant="outline" size="sm">Not connected</Button></div>)}</div></Panel></div>
  </WorkspaceLayout>
}
