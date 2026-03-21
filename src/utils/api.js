const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export async function sendMessage(message, history = []) {
  const res = await fetch(`${BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  })
  if (!res.ok) throw new Error(`Server error: ${res.status}`)
  return res.json()
}

export async function logMood(mood, label, note = '', userId = 'anonymous') {
  const res = await fetch(`${BASE_URL}/api/mood`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mood, label, note, user_id: userId }),
  })
  if (!res.ok) throw new Error(`Server error: ${res.status}`)
  return res.json()
}

export async function getMoods(userId = 'anonymous') {
  const res = await fetch(`${BASE_URL}/api/mood/${userId}`)
  if (!res.ok) throw new Error(`Server error: ${res.status}`)
  return res.json()
}

export async function getHelplines() {
  const res = await fetch(`${BASE_URL}/api/helplines`)
  if (!res.ok) throw new Error(`Server error: ${res.status}`)
  return res.json()
}
