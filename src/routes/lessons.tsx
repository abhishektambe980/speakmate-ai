import { createFileRoute } from '@tanstack/react-router'
import { BookOpen } from 'lucide-react'
import { WorkspaceLayout } from '@/components/workspace-layout'
import { SampleTag, WorkspaceHeading } from '@/components/workspace-shared'
import { WorkspaceLessons } from '@/components/workspace-lessons'

export const Route = createFileRoute('/lessons')({
  head: () => ({ meta: [{ title: 'Lessons · SpeakMate AI' }, { name: 'description', content: 'Explore static English lessons for everyday conversations, work, travel, and interviews. Completion figures are sample data.' }] }),
  component: Lessons,
})
function Lessons() {
  return <WorkspaceLayout title="Lessons"><WorkspaceHeading eyebrow="Good conversations start here" title="A little learning. A lot of possibility." description="Bite-sized lessons for the moments that matter to you." action={<SampleTag />} /><div className="flex items-center gap-4 rounded-2xl border border-primary/15 bg-primary/5 p-5"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-card text-primary"><BookOpen className="size-5" /></span><div><p className="text-sm font-semibold">Your words, out in the world.</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Explore practical phrases and a small exercise in every lesson. Progress shown below is illustrative, not tracked.</p></div></div><WorkspaceLessons /></WorkspaceLayout>
}
