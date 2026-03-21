import { useState, useCallback, useEffect } from 'react'
import { db } from '../firebase/config'
import {
  doc,
  getDoc,
  setDoc,
  Timestamp,
} from 'firebase/firestore'

const MOOD_VALENCE = {
  happy: 0.9, grateful: 0.8, calm: 0.6, neutral: 0.0,
  anxious: -0.4, sad: -0.6, stressed: -0.5,
  angry: -0.7, grief: -0.8, crisis: -1.0
}
export { MOOD_VALENCE }

export async function logMood(uid, mood, confidence, sessionId = 'default') {
  try {
    const isAnonMode = typeof window !== 'undefined' && sessionStorage.getItem('anonMode') === 'true'
    if (uid === 'anonymous' || isAnonMode) return

    const today = new Date()
    const dateKey = today.toISOString().split('T')[0]
    const ref = doc(db, 'users', uid, 'moodLogs', dateKey)

    const snap = await getDoc(ref)
    const existing = snap.exists() ? (snap.data().entries || []) : []

    const entry = {
      timestamp: Timestamp.now(),
      mood,
      confidence,
      sessionId,
    }

    const updatedEntries = [...existing, entry]
    const avgValence = updatedEntries.reduce((s, e) => s + (MOOD_VALENCE[e.mood] ?? 0), 0) / (updatedEntries.length || 1)

    const freq = {}
    updatedEntries.forEach(e => { freq[e.mood] = (freq[e.mood] || 0) + 1 })
    const dominantMood = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] || mood

    await setDoc(ref, {
      date: dateKey,
      entries: updatedEntries,
      dominantMood,
      averageValence: avgValence,
    }, { merge: true })
  } catch (e) {
    console.warn('Could not log mood:', e.message)
  }
}

export async function getMoodHistory(uid, days = 7) {
  if (uid === 'anonymous') return []

  const dates = Array.from({ length: days }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - i)
    return d.toISOString().split('T')[0]
  })

  const results = await Promise.all(dates.map(async (date) => {
    const ref = doc(db, 'users', uid, 'moodLogs', date)
    const snap = await getDoc(ref)
    if (!snap.exists()) {
      return { date, dominantMood: null, averageValence: null, entries: [] }
    }
    return snap.data()
  }))

  return results.reverse() // oldest to newest
}

export function getMoodInsight(history) {
  const valid = (history || []).filter(d => d.averageValence !== null && d.averageValence !== undefined)
  if (valid.length < 3) return null
  const mid = Math.floor(valid.length / 2)
  const past = valid.slice(0, mid)
  const recent = valid.slice(mid)
  const avg = (arr) => arr.reduce((s, d) => s + (d.averageValence ?? 0), 0) / (arr.length || 1)
  const delta = avg(recent) - avg(past)
  if (delta > 0.2) return "Your mood has been lifting lately. What's been helping?"
  if (delta < -0.2) return "Things have felt heavier this week. Want to talk about it?"
  return "Your mood has been fairly steady this week."
}

export function useMood(userId = 'anonymous') {
  const [moodHistory, setMoodHistory] = useState([])
  const [isLogging, setIsLogging] = useState(false)
  const [lastLogged, setLastLogged] = useState(null)

  const fetchMoods = useCallback(async () => {
    if (userId === 'anonymous') return
    try {
      const data = await getMoodHistory(userId, 7)
      setMoodHistory(data || [])
    } catch (e) {
      console.warn('Could not fetch mood history:', e.message)
    }
  }, [userId])

  useEffect(() => {
    fetchMoods()
  }, [fetchMoods])

  const logMoodEntry = useCallback(async (mood, label, note = '') => {
    setIsLogging(true)
    try {
      await logMood(userId, mood, 0.7, 'manual')
      setLastLogged({ mood, label, timestamp: new Date().toISOString() })
      await fetchMoods()
    } catch (e) {
      console.warn('Could not log mood:', e.message)
    } finally {
      setIsLogging(false)
    }
  }, [userId, fetchMoods])

  return {
    moodHistory,
    isLogging,
    lastLogged,
    logMoodEntry,
    refreshMoods: fetchMoods,
  }
}
