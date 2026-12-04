import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { supabase, supabaseConfigured } from '@/lib/supabase'
import { toast } from 'sonner'
import { BookOpen, ChartNoAxesCombined, ChevronRight, House, Info, MessageCircle, Mic, Settings, Target, UserRound } from 'lucide-react'
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from '@/components/ui/sidebar'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: House },
  { to: '/practice', label: 'Practice speaking', icon: Mic },
  { to: '/lessons', label: 'Lessons', icon: BookOpen },
  { to: '/progress', label: 'My progress', icon: ChartNoAxesCombined },
  { to: '/profile', label: 'My profile', icon: UserRound },
  { to: '/settings', label: 'Settings', icon: Settings },
] as const

function WorkspaceNavigation() {
  const pathname = useLocation({ select: (location) => location.pathname })
  const navigate = useNavigate()
  const { setOpenMobile } = useSidebar()
  async function logout() {
    const { error } = await supabase.auth.signOut()
    if (error) { toast.error(error.message); return }
    setOpenMobile(false)
    await navigate({ to: '/login' })
  }
  return <Sidebar className="border-r border-primary/10" collapsible="offcanvas">
    <SidebarHeader className="px-6 py-7">
      <Link to="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight"><span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground"><MessageCircle className="size-5" /></span>SpeakMate <span className="text-primary">AI</span></Link>
    </SidebarHeader>
    <SidebarContent className="flex-1 min-h-0 overflow-y-auto px-3">
      <SidebarGroup><SidebarGroupLabel className="mb-3 px-3 text-[10px] tracking-[0.15em]">YOUR LEARNING SPACE</SidebarGroupLabel>
        <SidebarMenu className="gap-2">{navigation.map(({ to, label, icon: Icon }) => <SidebarMenuItem key={to}><SidebarMenuButton asChild isActive={pathname === to} className="h-11 rounded-xl px-3 text-sm data-[active=true]:bg-primary/10 data-[active=true]:text-primary data-[active=true]:font-semibold"><Link to={to} onClick={() => setOpenMobile(false)}><Icon className="mr-1 size-[18px]" /><span>{label}</span>{pathname === to && <ChevronRight className="ml-auto size-4" />}</Link></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu>
      </SidebarGroup>
      <div className="mx-3 mt-10 rounded-2xl border border-primary/10 bg-primary/5 p-4"><Target className="mb-3 size-5 text-primary" /><p className="text-sm font-semibold">Small steps. Real confidence.</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">A little practice every day can make a big difference.</p></div>
    </SidebarContent>
    <SidebarFooter className="shrink-0 border-t border-primary/10 p-5"><Link to="/profile" onClick={() => setOpenMobile(false)} className="flex items-center gap-3 rounded-xl p-1 transition-colors hover:bg-accent"><span className="grid size-10 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">AA</span><span className="flex-1"><span className="block text-sm font-semibold">Aarav</span><span className="text-xs text-muted-foreground">Sample learner · A2</span></span><ChevronRight className="size-4 text-muted-foreground" /></Link><button type="button" onClick={() => void logout()} className="mt-2 rounded-lg px-2 py-2 text-left text-sm text-muted-foreground hover:bg-accent hover:text-foreground">Sign out</button></SidebarFooter>
  </Sidebar>
}

export function WorkspaceLayout({ title, children }: { title: string; children: ReactNode }) {
  const navigate = useNavigate()
  const [status, setStatus] = useState<'checking' | 'ready' | 'error'>('checking')
  useEffect(() => {
    let active = true
    let revision = 0
    async function check() {
      const current = ++revision
      setStatus('checking')
      try {
        if (!supabaseConfigured) throw new Error('Supabase is not configured.')
        const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Account check timed out.')), 10000))
        const { data: { session }, error: sessionError } = await Promise.race([supabase.auth.getSession(), timeout])
        if (!active || current !== revision) return
        if (sessionError) throw sessionError
        if (!session) { void navigate({ to: '/login' }); return }
        const { data: { user }, error } = await Promise.race([supabase.auth.getUser(), timeout])
        if (!active || current !== revision) return
        if (error) throw error
        if (!user) { void navigate({ to: '/login' }); return }
        const { data: profile, error: profileError } = await Promise.race([supabase.from('profiles').select('onboarding_completed').eq('id', user.id).maybeSingle(), timeout])
        if (!active || current !== revision) return
        if (profileError) throw profileError
        if (!profile?.onboarding_completed) { void navigate({ to: '/onboarding' }); return }
        setStatus('ready')
      } catch { if (active && current === revision) setStatus('error') }
    }
    void check()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' || event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        queueMicrotask(() => { if (active) void check() })
      }
    })
    return () => { active = false; revision++; subscription.unsubscribe() }
  }, [navigate])
  if (status !== 'ready') return <div role="status" className="p-8">{status === 'error' ? 'Unable to load your account. Please refresh and try again.' : 'Checking your account…'}</div>
  return <SidebarProvider><WorkspaceNavigation /><SidebarInset className="min-w-0 bg-muted/35">
    <header className="flex h-[76px] shrink-0 items-center justify-between gap-4 border-b border-primary/10 bg-card px-5 md:px-9"><div className="flex items-center gap-3"><SidebarTrigger className="md:hidden" /><span className="text-sm font-medium">{title}</span></div><div className="flex items-center gap-3"><span className="rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-[11px] font-semibold text-primary">PROTOTYPE</span><Link to="/profile" aria-label="View sample profile" className="grid size-9 place-items-center rounded-full bg-secondary text-xs font-bold">AA</Link></div></header>
    <main className="mx-auto w-full max-w-[1400px] space-y-7 p-5 md:p-9 lg:p-10">{children}<div className="flex items-start gap-2 rounded-xl border border-primary/10 bg-card p-3.5 text-xs leading-relaxed text-muted-foreground"><Info className="mt-0.5 size-4 shrink-0 text-primary" /><p><strong className="font-medium text-foreground">You're exploring a frontend prototype.</strong> All learner activity, scores, and conversations are illustrative sample data. AI is not connected. Edits and drafts only live in this page session.</p></div></main>
  </SidebarInset></SidebarProvider>
}
