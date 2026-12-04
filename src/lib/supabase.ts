import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Keep public pages renderable during static builds and when configuration is absent.
// Requests fail explicitly instead of accidentally talking to a real project.
const validUrl = (() => {
  try { return !!url && ['https:', 'http:'].includes(new URL(url).protocol) } catch { return false }
})()
export const supabaseConfigured = validUrl && !!key

export const supabase = createClient(supabaseConfigured ? url : 'https://unconfigured.invalid', supabaseConfigured ? key : 'unconfigured', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  ...(!supabaseConfigured ? { global: { fetch: async () => { throw new Error('Supabase URL and publishable key must be configured.') } } } : {}),
})

// Remember a recovery event across a reload in this tab, without storing tokens.
export const recoveryKey = 'supabase-password-recovery-user'
if (typeof window !== 'undefined') {
  supabase.auth.onAuthStateChange((event, session) => {
    try {
      if (event === 'PASSWORD_RECOVERY' && session?.user.id) sessionStorage.setItem(recoveryKey, session.user.id)
      if (event === 'SIGNED_OUT') sessionStorage.removeItem(recoveryKey)
    } catch { /* Storage can be disabled; recovery still works in memory. */ }
  })
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
