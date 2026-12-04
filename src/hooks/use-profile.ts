import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type Profile = { id: string; display_name: string | null; native_language: string | null; english_level: string | null; learning_goal: string | null; daily_target: string | null }
type Changes = Partial<Pick<Profile, 'display_name' | 'native_language' | 'english_level' | 'learning_goal' | 'daily_target'>>

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true); setError(''); setProfile(null); setEmail(''); setSaved(false)
      try {
        const { data, error: authError } = await supabase.auth.getUser()
        if (authError) throw authError
        if (!data.user) throw new Error('Please sign in to manage your profile.')
        const { data: row, error: readError } = await supabase.from('profiles').select('id, display_name, native_language, english_level, learning_goal, daily_target').eq('id', data.user.id).maybeSingle()
        if (readError) throw readError
        if (!row) throw new Error('Your profile was not found. Please complete onboarding first.')
        if (active) { setProfile(row); setEmail(data.user.email || '') }
      } catch (err) { if (active) setError(err instanceof Error ? err.message : 'Unable to load your profile.') }
      finally { if (active) setLoading(false) }
    }
    void load()
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' || event === 'SIGNED_IN' || event === 'USER_UPDATED') setRevision(value => value + 1)
    })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [revision])

  const save = useCallback(async (changes: Changes) => {
    if (!profile || saving) return false
    setSaving(true); setSaved(false); setError('')
    try {
      const { data: auth, error: authError } = await supabase.auth.getUser()
      if (authError) throw authError
      if (!auth.user || auth.user.id !== profile.id) throw new Error('Your session changed. Please sign in again.')
      const { data, error: updateError } = await supabase.from('profiles').update({ ...changes, updated_at: new Date().toISOString() }).eq('id', auth.user.id).select('id, display_name, native_language, english_level, learning_goal, daily_target').maybeSingle()
      if (updateError) throw updateError
      if (!data) throw new Error('Your profile could not be updated. Please try again.')
      setProfile(data); setSaved(true); return true
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save your profile. Please try again.'); return false }
    finally { setSaving(false) }
  }, [profile, saving])
  return { profile, email, loading, saving, error, saved, save, clearSaved: () => setSaved(false), retry: () => setRevision(value => value + 1) }
}
