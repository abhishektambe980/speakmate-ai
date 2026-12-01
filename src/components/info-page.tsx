import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { MarketingHeader, MarketingFooter } from '@/components/marketing-chrome'

export function InfoPage({ title, intro, sections }: { title: string; intro: string; sections: { title: string; text: string }[] }) {
  return <><MarketingHeader /><main className="mx-auto min-h-[65vh] max-w-3xl px-6 py-16"><Link to="/" className="inline-flex items-center gap-2 text-sm text-primary hover:underline"><ArrowLeft className="size-4" /> Back to SpeakMate</Link><p className="eyebrow mt-10">SPEAKMATE AI · FRONTEND PREVIEW</p><h1 className="mt-3 font-serif text-4xl font-extrabold tracking-tight">{title}</h1><p className="mt-5 text-lg leading-8 text-muted-foreground">{intro}</p><div className="mt-10 space-y-8">{sections.map(section => <section key={section.title}><h2 className="text-xl font-semibold">{section.title}</h2><p className="mt-3 leading-7 text-muted-foreground">{section.text}</p></section>)}</div></main><MarketingFooter /></>
}
