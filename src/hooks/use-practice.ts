import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'

export type PracticeMessage = { id: string; role: 'user' | 'assistant'; content: string; created_at: string }
type Recognition = { lang: string; interimResults: boolean; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: ((event: { error: string }) => void) | null; onend: (() => void) | null; start: () => void; stop: () => void }
type RecognitionWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }

/** UI should disclose AI data sharing and browser speech processing before setting consent. */
export function usePractice(topic: string) {
  const [messages, setMessages] = useState<PracticeMessage[]>([])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [listening, setListening] = useState(false)
  const [voiceConsent, setVoiceConsent] = useState(false)
  const recognition = useRef<Recognition | null>(null)
  const current = useRef(0)
  const busy = useRef(false)
  const supported = typeof window !== 'undefined' && !!((window as RecognitionWindow).SpeechRecognition || (window as RecognitionWindow).webkitSpeechRecognition)
  const synthesisSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => {
    const generation = ++current.current
    const recognitionRef = recognition
    async function load() {
      await Promise.resolve()
      if (generation !== current.current) return
      setMessages([]); setConversationId(null); setError(null)
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (generation !== current.current) return
      if (authError || !user) { setError('Please sign in to practice, and ensure Supabase is configured.'); return }
      const { data, error: loadError } = await supabase.from('conversations').select('id').eq('user_id', user.id).eq('title', topic).order('created_at', { ascending: false }).limit(1).maybeSingle()
      if (generation !== current.current) return
      if (loadError) { setError('Could not load your conversation.'); return }
      if (!data) return
      const { data: rows, error: messageError } = await supabase.from('messages').select('id,role,content,created_at').eq('conversation_id', data.id).eq('user_id', user.id).order('created_at', { ascending: true })
      if (generation !== current.current) return
      if (messageError) { setError('Could not load your messages.'); return }
      setConversationId(data.id); setMessages((rows ?? []) as PracticeMessage[])
    }
    void load().catch(() => { if (generation === current.current) setError('Could not load your conversation.') })
    return () => { ++current.current; recognition.current?.stop(); window.speechSynthesis?.cancel() }
  }, [topic])

  const send = useCallback(async (text: string) => {
    const message = text.trim()
    if (!message || message.length > 1500 || busy.current) return false
    busy.current = true; setLoading(true); setError(null)
    const generation = current.current
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) throw new Error('Please sign in to practice.')
      let id = conversationId
      if (!id) {
        const { data, error: createError } = await supabase.from('conversations').insert({ user_id: user.id, title: topic }).select('id').single()
        if (createError || !data) throw new Error('Could not start a conversation.')
        id = data.id
        if (generation === current.current) setConversationId(id)
      }
      const { data, error: invokeError } = await supabase.functions.invoke('practice-chat', { body: { conversationId: id, topic, message } })
      if (invokeError || data?.error) throw new Error(data?.error || 'Could not reach the AI tutor. Please try again.')
      const { data: rows, error: loadError } = await supabase.from('messages').select('id,role,content,created_at').eq('conversation_id', id).eq('user_id', user.id).order('created_at', { ascending: true })
      if (loadError) throw new Error('Reply saved, but messages could not be reloaded.')
      if (generation === current.current) setMessages((rows ?? []) as PracticeMessage[])
      return true
    } catch (e) {
      if (generation === current.current) setError(e instanceof Error ? e.message : 'Practice is unavailable.')
      return false
    } finally { busy.current = false; if (generation === current.current) setLoading(false) }
  }, [conversationId, topic])

  const startListening = useCallback((onTranscript: (text: string) => void) => {
    if (!voiceConsent) { setError('Please consent to microphone and speech processing first.'); return }
    const Constructor = (window as RecognitionWindow).SpeechRecognition || (window as RecognitionWindow).webkitSpeechRecognition
    if (!Constructor) { setError('Speech recognition is unavailable in this browser. Please type instead.'); return }
    if (recognition.current) return
    const instance = new Constructor(); recognition.current = instance
    instance.lang = 'en-US'; instance.interimResults = false
    instance.onresult = (event) => onTranscript(Array.from(event.results).map((result) => result[0]?.transcript ?? '').join(' '))
    instance.onerror = (event) => setError(event.error === 'not-allowed' ? 'Microphone permission denied. You can type instead.' : 'Speech recognition failed. You can type instead.')
    instance.onend = () => { recognition.current = null; setListening(false) }
    try { instance.start(); setListening(true) } catch { recognition.current = null; setError('Could not start the microphone. You can type instead.') }
  }, [voiceConsent])
  const stopListening = useCallback(() => recognition.current?.stop(), [])
  const speak = useCallback((text: string) => {
    if (!synthesisSupported) { setError('Speech playback is unavailable in this browser.'); return }
    window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = 'en-US'; window.speechSynthesis.speak(utterance)
  }, [synthesisSupported])
  const consent = useCallback((value: boolean) => { setVoiceConsent(value); if (!value) recognition.current?.stop() }, [])
  return { messages, conversationId, loading, error, send, supported, synthesisSupported, voiceConsent, setVoiceConsent: consent, listening, startListening, stopListening, speak }
}
