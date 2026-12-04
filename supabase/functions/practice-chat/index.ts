import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const topics = ['Daily Life', 'Job Interview', 'Workplace', 'Travel', 'General English']
const levels = ['Beginner', 'Elementary', 'Intermediate', 'Advanced']
const languages = ['Hindi', 'Marathi']
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function readInput(request: Request): Promise<unknown> {
  if (!request.body) throw new Error('Missing body')
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 8192) { await reader.cancel(); throw new Error('Body too large') }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405)
  const authorization = request.headers.get('Authorization') ?? ''
  if (!authorization.startsWith('Bearer ')) return reply({ error: 'Sign in to practice.' }, 401)
  const url = Deno.env.get('SUPABASE_URL')
  const anon = Deno.env.get('SUPABASE_ANON_KEY')
  const apiKey = Deno.env.get('GEMINI_API_KEY')
  if (!url || !anon || !apiKey) return reply({ error: 'Practice is not configured.' }, 503)
  const db = createClient(url, anon, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } })
  const { data: { user }, error: authError } = await db.auth.getUser(authorization.slice(7))
  if (authError || !user) return reply({ error: 'Sign in to practice.' }, 401)
  let input: { conversationId?: unknown; message?: unknown; topic?: unknown }
  try {
    const body = await readInput(request)
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid body')
    input = body as typeof input
  } catch { return reply({ error: 'Invalid request.' }, 400) }
  const text = typeof input.message === 'string' ? input.message.trim() : ''
  if (!text || text.length > 1500 || typeof input.conversationId !== 'string' || !uuid.test(input.conversationId) || typeof input.topic !== 'string' || !topics.includes(input.topic)) return reply({ error: 'Invalid conversation, topic or message.' }, 400)
  const { data: conversation, error: conversationError } = await db.from('conversations').select('id').eq('id', input.conversationId).eq('user_id', user.id).maybeSingle()
  if (conversationError) return reply({ error: 'Unable to load conversation.' }, 500)
  if (!conversation) return reply({ error: 'Conversation not found.' }, 404)
  const { data: profile, error: profileError } = await db.from('profiles').select('english_level,native_language').eq('id', user.id).maybeSingle()
  if (profileError) return reply({ error: 'Unable to load learning preferences.' }, 500)
  // Profiles are user-editable: only known values may become instructions.
  const level = levels.includes(profile?.english_level) ? profile.english_level : null
  const language = languages.includes(profile?.native_language) ? profile.native_language : null
  const { data: history, error: historyError } = await db.from('messages').select('role,content,created_at').eq('conversation_id', conversation.id).eq('user_id', user.id).order('created_at', { ascending: false }).limit(20)
  if (historyError) return reply({ error: 'Unable to load conversation history.' }, 500)
  const contents = (history ?? []).reverse().filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content.slice(0, 3000) }] }))
  contents.push({ role: 'user', parts: [{ text }] })
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, signal: AbortSignal.timeout(30000),
      body: JSON.stringify({ systemInstruction: { parts: [{ text: `You are a friendly English conversation tutor. Practice the topic ${input.topic}. ${level ? `Adapt to the learner's ${level} English level.` : 'Adapt to the learner’s demonstrated English level.'} ${language ? `The learner's support language is ${language}; use it briefly when helpful.` : ''} Respond naturally and concisely, gently correct major errors, and ask a relevant follow-up question. Never claim to assess pronunciation from text.` }] }, contents, generationConfig: { maxOutputTokens: 600 } }),
    })
    if (!response.ok) return reply({ error: 'The AI tutor is temporarily unavailable. Please try again.' }, 502)
    const result = await response.json()
    const parts = result?.candidates?.[0]?.content?.parts
    const answer = Array.isArray(parts) ? parts.map((part: { text?: unknown }) => typeof part?.text === 'string' ? part.text : '').join('').trim() : ''
    if (!answer || answer.length > 50000) return reply({ error: 'The AI tutor could not answer. Please try again.' }, 502)
    const { error: saveError } = await db.from('messages').insert([{ conversation_id: conversation.id, user_id: user.id, role: 'user', content: text }, { conversation_id: conversation.id, user_id: user.id, role: 'assistant', content: answer }])
    if (saveError) return reply({ error: 'Could not save the conversation. Please try again.' }, 500)
    return reply({ answer })
  } catch {
    return reply({ error: 'The AI tutor is temporarily unavailable. Please try again.' }, 502)
  }
})
