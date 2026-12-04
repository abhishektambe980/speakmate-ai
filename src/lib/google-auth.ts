import { supabase } from '@/lib/supabase'

export async function signInWithGoogle() {
  const redirectTo = new URL('/login?oauth=google', window.location.origin).toString()
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })
  if (error) throw error
}

export async function getPostSignInDestination(userId: string): Promise<'/dashboard' | '/onboarding'> {
  const { data, error } = await supabase.from('profiles').select('onboarding_completed').eq('id', userId).maybeSingle()
  if (error) throw error
  return data?.onboarding_completed ? '/dashboard' : '/onboarding'
}
