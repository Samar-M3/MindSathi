import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
})

export async function sendChat(message, history = [], options = {}) {
  const { userId = 'anonymous', chatId = 'default', searchEnabled = true, lang = 'en' } = options
  const res = await client.post('/api/chat', {
    message,
    history,
    user_id: userId,
    uid: userId,
    chat_id: chatId,
    search_enabled: searchEnabled,
    lang,
  })
  return res.data
}

export async function runSearch(query) {
  const res = await client.post('/api/search', { query })
  return res.data.results
}

export async function fetchHistory(uid, chatId = null) {
  const params = new URLSearchParams({ uid })
  if (chatId) params.append('chat_id', chatId)
  const res = await client.get(`/api/history?${params.toString()}`)
  return res.data
}
