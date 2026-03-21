import { useState, useCallback, useRef, useEffect } from 'react'
import { sendChat, fetchHistory } from '../services/api'
import { logMood } from './useMood'

function detectLanguage(text) {
  if (!text || text.length < 3) return 'en'
  const devanagariCount = (text.match(/[\u0900-\u097F]/g) || []).length
  const ratio = devanagariCount / text.length
  return ratio > 0.25 ? 'ne' : 'en'
}

export function useChat(userId = 'anonymous', chatId = 'default') {
  const isAnon = typeof window !== 'undefined' && sessionStorage.getItem('anonMode') === 'true'
  const todayMood = typeof window !== 'undefined' ? localStorage.getItem('todayMood') : null

  const loadMessages = () => {
    // For signed-in users, defer to backend fetch; start empty.
    if (!isAnon) return []

    try {
      const stored = localStorage.getItem(`chatMessages:${chatId}`)
      if (stored) return JSON.parse(stored)
    } catch {}

    return [
      {
        id: 'welcome',
        role: 'assistant',
        content: "Namaste 🙏 I'm MindSathi. Tell me what's on your mind, or ask about the latest news—I can search the web when it helps.",
        timestamp: new Date().toISOString(),
      },
    ]
  }

  const [messages, setMessages] = useState(loadMessages)
  const [sources, setSources] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const historyRef = useRef([])

  // Load history for current chat from backend (non-anon)
  useEffect(() => {
    const loadHistory = async () => {
      if (isAnon) return
      try {
        const res = await fetchHistory(userId, chatId)
        if (res?.messages?.length) {
          setMessages(res.messages)
          historyRef.current = res.messages
        } else {
          setMessages(loadMessages())
          historyRef.current = []
        }
      } catch (e) {
        console.error('History load failed', e)
      }
    }
    loadHistory()
  }, [chatId, userId, isAnon])

  // Reload local messages when switching chats (anon only)
  useEffect(() => {
    if (!isAnon) return
    setMessages(loadMessages())
    historyRef.current = []
    setSources([])
    setError(null)
  }, [chatId, isAnon])

  // Persist messages locally per chat (works across refresh)
  useEffect(() => {
    if (!isAnon) return
    try {
      localStorage.setItem(`chatMessages:${chatId}`, JSON.stringify(messages))
    } catch {}
  }, [messages, chatId, isAnon])

  const sendUserMessage = useCallback(
    async (text, { searchEnabled = true } = {}) => {
      if (!text.trim() || isLoading) return

      const isFirstMessage = messages.filter(m => m.role === 'user').length === 0
      let queryToSend = text.trim()
      if (isFirstMessage && todayMood) {
        queryToSend = `[DAILY_MOOD:${todayMood}] ${queryToSend}`
      }

      const lang = detectLanguage(text)
      const uidToSend = isAnon ? 'anonymous' : (userId || 'anonymous')

      const userMsg = {
        id: Date.now().toString(),
        role: 'user',
        content: text.trim(),
        timestamp: new Date().toISOString(),
      }

      setMessages(prev => [...prev, userMsg])
      setIsLoading(true)
      setError(null)

      const history = historyRef.current.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
      }))

      try {
        const data = await sendChat(queryToSend, history, {
          userId: uidToSend,
          chatId,
          searchEnabled,
          lang,
        })

        const aiMsg = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.answer,
          timestamp: new Date().toISOString(),
        }

        setMessages(prev => [...prev, aiMsg])
        setSources(data.sources || [])
        historyRef.current = [...historyRef.current, userMsg, aiMsg]

        if (data.mood && uidToSend !== 'anonymous' && !isAnon) {
          logMood(uidToSend, data.mood, data.confidence ?? 0.5, chatId).catch(() => {})
        }
      } catch (err) {
        console.error(err)
        setError('Unable to reach MindSathi. Please try again.')
      } finally {
        setIsLoading(false)
      }
    },
    [isLoading, userId, chatId, messages, todayMood, isAnon]
  )

  const clearChat = useCallback(() => {
    const reset = [
      {
        id: 'welcome',
        role: 'assistant',
        content: "Namaste 🙏 I'm MindSathi. Tell me what's on your mind, or ask about the latest news—I can search the web when it helps.",
        timestamp: new Date().toISOString(),
      },
    ]
    setMessages(reset)
    historyRef.current = []
    setSources([])
    setError(null)
    try { localStorage.setItem(`chatMessages:${chatId}`, JSON.stringify(reset)) } catch {}
  }, [isAnon])

  useEffect(() => {
    const handleUnload = () => {
      const anonFlag = sessionStorage.getItem('anonMode') === 'true'
      if (!userId || userId === 'anonymous' || anonFlag) return
      if (!messages || messages.length < 3) return

      const conversation = messages.filter(m => m.role === 'user' || m.role === 'assistant')
      if (conversation.length < 3) return

      navigator.sendBeacon(
        '/api/memory/update',
        JSON.stringify({ uid: userId, messages: conversation })
      )
    }

    window.addEventListener('beforeunload', handleUnload)
    return () => {
      handleUnload()
      window.removeEventListener('beforeunload', handleUnload)
    }
  }, [messages, userId])

  return { messages, sources, isLoading, error, sendUserMessage, clearChat, isAnon }
}
