import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { BookOpen, CircleHelp, Lightbulb, MessageCircle, Mic, Send, Languages } from 'lucide-react'
import { WorkspaceLayout } from '@/components/workspace-layout'
import { Panel, WorkspaceHeading } from '@/components/workspace-shared'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export const Route = createFileRoute('/practice')({
  validateSearch: (search: Record<string, unknown>): { mode: 'voice' | 'text' } => ({ mode: search.mode === 'voice' ? 'voice' : 'text' }),
  head: () => ({ meta: [{ title: 'Practice · SpeakMate AI' }, { name: 'description', content: 'Explore English conversation topics and local text drafting. Voice and AI features are not connected.' }] }),
  component: Practice,
})
const topics = ['Daily Life', 'Job Interview', 'Workplace', 'Travel', 'General English']
const examples: Record<string, [string, string]> = {
  'Daily Life': ['What do you usually do after work?', 'I like to go for a walk and listen to music.'],
  'Job Interview': ['Could you tell me a little about yourself?', 'I am a designer, and I enjoy solving everyday problems.'],
  'Workplace': ['How is the new project coming along?', 'We are making good progress. I will share an update tomorrow.'],
  'Travel': ['Where would you like to travel next?', 'I would love to visit Japan and explore the local food.'],
  'General English': ['What is something you would like to learn?', 'I would like to feel more confident speaking English.'],
}
function Practice() {
  const initial = Route.useSearch()
  const [mode, setMode] = useState(initial.mode)
  const [topic, setTopic] = useState('Daily Life')
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<string[]>([])
  return <WorkspaceLayout title="Practice"><WorkspaceHeading eyebrow="A safe space to find your words" title="Let's talk about your world." description="Explore a conversation example, then try writing your own response." />
    <div className="flex flex-wrap items-center justify-between gap-4"><div className="inline-flex rounded-xl border border-primary/10 bg-card p-1">{(['text', 'voice'] as const).map((value) => <Button key={value} variant={mode === value ? 'default' : 'ghost'} className="rounded-lg" onClick={() => setMode(value)}>{value === 'text' ? <MessageCircle /> : <Mic />}{value === 'text' ? 'Text practice' : 'Voice practice'}</Button>)}</div><span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="size-1.5 rounded-full bg-primary/50" /> Preview only · AI not connected</span></div>
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_290px]"><div className="overflow-hidden rounded-2xl border border-primary/10 bg-card shadow-sm"><div className="border-b border-border p-5"><label htmlFor="practice-topic" className="mb-2 block text-xs font-medium text-muted-foreground">CHOOSE YOUR CONVERSATION</label><select id="practice-topic" value={topic} onChange={(event) => { setTopic(event.target.value); setMessages([]); setDraft('') }} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring sm:w-56">{topics.map((item) => <option key={item}>{item}</option>)}</select></div>
      <div className="space-y-6 p-5 sm:p-7"><p className="text-center text-[10px] uppercase tracking-widest text-muted-foreground">Static teaching example · not a live AI conversation</p><div className="flex max-w-[90%] gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Languages className="size-4" /></span><div><p className="mb-2 text-[11px] font-medium text-muted-foreground">Teacher · written example</p><p className="rounded-2xl rounded-tl-sm bg-secondary p-4 text-sm leading-relaxed">{examples[topic][0]}</p></div></div><div className="ml-auto max-w-[85%]"><p className="mb-2 text-right text-[11px] font-medium text-muted-foreground">Learner · written example</p><p className="rounded-2xl rounded-tr-sm bg-primary/8 p-4 text-sm leading-relaxed">{examples[topic][1]}</p></div>{messages.map((message, index) => <div key={index} className="ml-auto max-w-[85%]"><p className="mb-2 text-right text-[11px] text-muted-foreground">You · local draft, not sent</p><p className="break-words rounded-2xl rounded-tr-sm border border-primary/15 bg-primary/5 p-4 text-sm">{message}</p></div>)}
      {mode === 'voice' && <div className="rounded-xl border border-dashed border-primary/20 p-6 text-center"><span className="mx-auto mb-3 grid size-14 place-items-center rounded-full bg-primary/10 text-primary"><Mic className="size-6" /></span><h2 className="text-sm font-semibold">Your voice belongs here.</h2><p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">Microphone, recording, and speech feedback are coming later. No audio is recorded in this prototype.</p><Button disabled className="mt-4" variant="outline">Microphone not connected</Button></div>}</div>
      <form className="border-t border-border p-4" onSubmit={(event) => { event.preventDefault(); if (draft.trim()) { setMessages([...messages, draft.trim()]); setDraft('') } }}><label htmlFor="local-message" className="mb-2 block text-xs font-medium">Try a response of your own</label><div className="flex gap-2"><Input id="local-message" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write your local draft here…" maxLength={1500} className="h-11 rounded-xl" /><Button type="submit" disabled={!draft.trim()} className="h-11 rounded-xl"><Send /><span className="hidden sm:inline">Add draft</span></Button></div><p className="mt-2 text-[10px] text-muted-foreground" aria-live="polite">Local draft only. Not sent, evaluated, or saved. No AI reply will be generated.</p></form>
    </div><div className="space-y-5"><Panel title="A little conversation tip" action={<Lightbulb className="size-5 text-primary" />}><p className="text-sm leading-relaxed text-muted-foreground">Keep the conversation going by adding a detail and asking a question back.</p><blockquote className="mt-4 border-l-2 border-primary/30 pl-3 text-sm italic">“I enjoy cooking on weekends. What about you?”</blockquote></Panel><Panel title="Feedback & corrections" action={<BookOpen className="size-5 text-primary" />}><span className="rounded-md bg-secondary px-2 py-1 text-[10px] font-medium">COMING LATER</span><p className="mt-4 text-xs leading-relaxed text-muted-foreground">Grammar, pronunciation, and vocabulary feedback will appear here when AI is connected. Nothing you type is being assessed.</p></Panel><div className="flex gap-2 px-2 text-xs leading-relaxed text-muted-foreground"><CircleHelp className="size-4 shrink-0" />It's okay to pause. Confidence grows one sentence at a time.</div></div></div>
  </WorkspaceLayout>
}
