import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export type Lesson = {
  id: string
  title: string
  category: string
  difficulty: string
  description: string
  duration_minutes: number
  phrases: unknown
  examples: unknown
  exercise: string
}

type LessonRow = {
  id: string
  title: string
  description: string
  level: string | null
  content: unknown
}

function toLesson(row: LessonRow): Lesson {
  const content = row.content && typeof row.content === 'object' && !Array.isArray(row.content)
    ? row.content as Record<string, unknown> : {}
  return {
    id: row.id, title: row.title, description: row.description,
    difficulty: row.level || 'Beginner',
    category: typeof content.category === 'string' ? content.category : 'General',
    duration_minutes: typeof content.duration_minutes === 'number' && content.duration_minutes > 0 ? content.duration_minutes : 5,
    phrases: content.phrases ?? [], examples: content.examples ?? [],
    exercise: typeof content.exercise === 'string' ? content.exercise : '',
  }
}

export function useLessons() {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [progressLoading, setProgressLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progressError, setProgressError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const { data, error: fetchError } = await supabase.from('lessons').select('id,title,description,level,content').eq('published', true).order('sort_order').order('title')
        if (fetchError) throw fetchError
        if (active) { setLessons((data ?? []).map(toLesson)); setError(null) }
      } catch {
        if (active) setError('Lessons could not be loaded. Please try again.')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [version])

  useEffect(() => {
    let active = true
    let request = 0
    const loadProgress = async (id: string | null) => {
      const current = ++request
      setUserId(id)
      setCompleted(new Set())
      setProgressError(null)
      if (!id) { setProgressLoading(false); return }
      setProgressLoading(true)
      try {
        const { data, error: fetchError } = await supabase.from('lesson_progress').select('lesson_id').eq('user_id', id).eq('status', 'completed')
        if (fetchError) throw fetchError
        if (active && current === request) setCompleted(new Set((data ?? []).map(row => row.lesson_id)))
      } catch {
        if (active && current === request) setProgressError('Your lesson progress could not be loaded. Please try again.')
      } finally {
        if (active && current === request) setProgressLoading(false)
      }
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer Supabase queries until the auth callback has returned.
      setTimeout(() => { if (active) void loadProgress(session?.user.id ?? null) }, 0)
    })
    return () => { active = false; request++; subscription.unsubscribe() }
  }, [version])

  const complete = useCallback(async (lessonId: string) => {
    if (!userId || saving || completed.has(lessonId) || progressLoading || progressError) return false
    setSaving(true)
    setProgressError(null)
    try {
      const { error: insertError } = await supabase.from('lesson_progress').upsert({ user_id: userId, lesson_id: lessonId, status: 'completed', completed_at: new Date().toISOString(), updated_at: new Date().toISOString() }, { onConflict: 'user_id,lesson_id' })
      if (insertError) throw insertError
      const { data, error: fetchError } = await supabase.from('lesson_progress').select('lesson_id').eq('user_id', userId).eq('status', 'completed')
      if (fetchError) throw fetchError
      setCompleted(new Set((data ?? []).map(row => row.lesson_id)))
      return true
    } catch {
      setProgressError('Could not save your progress. Please try again.')
      return false
    } finally { setSaving(false) }
  }, [userId, saving, completed, progressLoading, progressError])

  return { lessons, completed, userId, loading, progressLoading, saving, error, progressError, complete, retry: () => { setLoading(true); setError(null); setVersion(v => v + 1) } }
}
