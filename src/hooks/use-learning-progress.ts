import { useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from '@/lib/supabase'

type Conversation = { id: string; created_at: string }
type Session = { id: string; started_at: string; duration_seconds: number | null }
type Lesson = { id: string; lesson_id: string; completed_at: string | null }
type Profile = { display_name: string | null; daily_target: string | number | null }

export type LearningProgress = {
  profile: Profile | null
  conversations: Conversation[]
  sessions: Session[]
  lessonsCompleted: number
  week: { day: string; date: string; minutes: number }[]
  weekMinutes: number
  todayMinutes: number
  streak: number
}

type ProgressState = { status: 'loading' | 'ready' | 'error'; data: LearningProgress | null; error: string | null }

function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// PostgREST typically limits responses to 1,000 rows. Page so totals remain accurate.
async function fetchRows<T>(table: string, columns: string, userId: string): Promise<T[]> {
  const rows: T[] = []
  const pageSize = 1000
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from(table).select(columns).eq('user_id', userId)
      .order('id', { ascending: true }).range(offset, offset + pageSize - 1)
    if (error) throw error
    const page = (data ?? []) as unknown as T[]
    rows.push(...page)
    if (page.length < pageSize) return rows
  }
}

function summarize(profile: Profile | null, conversations: Conversation[], lessons: Lesson[], sessions: Session[]): LearningProgress {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  const byDay = new Map<string, number>()
  for (const session of sessions) {
    const date = new Date(session.started_at)
    if (Number.isNaN(date.getTime())) continue
    const seconds = Number(session.duration_seconds)
    if (!Number.isFinite(seconds) || seconds <= 0) continue
    const key = dayKey(date)
    byDay.set(key, (byDay.get(key) ?? 0) + seconds)
  }
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    return { day: date.toLocaleDateString(undefined, { weekday: 'short' }), date: dayKey(date), minutes: Math.round((byDay.get(dayKey(date)) ?? 0) / 60) }
  })
  const cursor = new Date(today)
  if (!byDay.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (byDay.has(dayKey(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1) }
  return {
    profile, conversations: [...conversations].sort ( (a, b) => b.created_at.localeCompare(a.created_at)), sessions,
    lessonsCompleted: new Set(lessons.filter(item => item.completed_at).map(item => item.lesson_id)).size,
    week, weekMinutes: Math.round(week.reduce((total, day) => total + (byDay.get(day.date) ?? 0), 0) / 60),
    todayMinutes: Math.round((byDay.get(dayKey(today)) ?? 0) / 60), streak,
  }
}

export function useLearningProgress(): ProgressState {
  const [state, setState] = useState<ProgressState>({ status: 'loading', data: null, error: null })
  useEffect(() => {
    let active = true
    let revision = 0
    async function load() {
      const current = ++revision
      setState({ status: 'loading', data: null, error: null })
      try {
        if (!supabaseConfigured) throw new Error('Supabase is not configured.')
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError) throw authError
        if (!user) throw new Error('Sign in to view your progress.')
        const [profileResult, conversations, lessons, sessions] = await Promise.all([
          supabase.from('profiles').select('display_name,daily_target').eq('id', user.id).maybeSingle(),
          fetchRows<Conversation>('conversations', 'id,created_at', user.id),
          fetchRows<Lesson>('lesson_progress', 'id,lesson_id,completed_at', user.id),
          fetchRows<Session>('practice_sessions', 'id,started_at,duration_seconds', user.id),
        ])
        if (profileResult.error) throw profileResult.error
        if (active && current === revision) setState({ status: 'ready', data: summarize(profileResult.data, conversations, lessons, sessions), error: null })
      } catch (error) {
        if (active && current === revision) setState({ status: 'error', data: null, error: error instanceof Error ? error.message : 'Unable to load progress.' })
      }
    }
    void load()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') queueMicrotask(() => { if (active) void load() })
    })
    return () => { active = false; revision++; subscription.unsubscribe() }
  }, [])
  return state
}
