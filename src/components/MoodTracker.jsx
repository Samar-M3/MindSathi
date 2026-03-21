import React, { useEffect, useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { getMoodHistory, getMoodInsight } from '../hooks/useMood'

const MOOD_EMOJI = {
  happy: '😊',
  grateful: '🙏',
  calm: '😌',
  neutral: '😶',
  anxious: '😰',
  stressed: '😤',
  sad: '😔',
  angry: '😠',
  grief: '💙',
  crisis: '🆘',
}

const COLORS = (dark) => ({
  text: dark ? '#e8eaf2' : '#1a1f36',
  muted: dark ? '#5a637d' : '#9aa0b8',
  border: dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,31,54,0.08)',
  surface: dark ? '#12151e' : '#ffffff',
  accent: '#4a7c6b',
  accentFill: dark ? 'rgba(74,124,107,0.25)' : 'rgba(74,124,107,0.18)',
  redFill: dark ? 'rgba(224,85,85,0.25)' : 'rgba(224,85,85,0.16)',
  accentLight: dark ? 'rgba(74,124,107,0.18)' : 'rgba(74,124,107,0.12)',
})

function MoodTooltip({ active, payload, dark }) {
  if (!active || !payload || !payload.length) return null
  const c = COLORS(dark)
  const p = payload[0].payload
  if (!p.mood) return null
  return (
    <div style={{
      background: c.surface,
      border: `1px solid ${c.border}`,
      borderRadius: 12,
      padding: '8px 10px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
      color: c.text,
      fontSize: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
        <span>{p.emoji}</span>
        <span style={{ textTransform: 'capitalize' }}>{p.mood}</span>
      </div>
      {p.valence !== null && (
        <div style={{ color: c.muted, marginTop: 4 }}>Valence {p.valence.toFixed(2)}</div>
      )}
    </div>
  )
}

export default function MoodTracker({ userId = 'anonymous', dark = false }) {
  const c = COLORS(dark)
  const [history, setHistory] = useState([])
  const [insight, setInsight] = useState(null)
  const [graphLoading, setGraphLoading] = useState(true)

  useEffect(() => {
    if (userId === 'anonymous') {
      setGraphLoading(false)
      return
    }
    ;(async () => {
      const data = await getMoodHistory(userId, 7)
      setHistory(data || [])
      setInsight(getMoodInsight(data || []))
      setGraphLoading(false)
    })()
  }, [userId])

  const chartData = (history || []).map((h) => {
    const dateObj = h.date ? new Date(h.date) : new Date()
    const day = dateObj.toLocaleDateString(undefined, { weekday: 'short' })
    return {
      day,
      valence: h.averageValence,
      mood: h.dominantMood,
      emoji: h.dominantMood ? (MOOD_EMOJI[h.dominantMood] || '😶') : null,
    }
  })

  const today = history?.[history.length - 1]
  const todayMood = today?.dominantMood

  return (
    <div style={{
      background: c.surface,
      border: `1px solid ${c.border}`,
      borderRadius: 16,
      padding: 16,
    }}>
      <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: c.text }}>7-day mood</div>
          <div style={{ fontSize: 12, color: c.muted }}>Automatically detected after each message</div>
        </div>
      </div>

      <div style={{ width: '100%', height: 200 }}>
        {graphLoading ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: c.muted, fontSize: 12 }}>Loading…</p>
          </div>
        ) : (
          <ResponsiveContainer>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="valence" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={c.accent} stopOpacity={0.35}/>
                  <stop offset="95%" stopColor={c.redFill} stopOpacity={0.15}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fill: c.muted, fontSize: 10 }} axisLine={false} tickLine={false}/>
              <YAxis domain={[-1,1]} hide />
              <ReferenceLine y={0} stroke={c.border} strokeDasharray="3 3" />
              <Tooltip content={<MoodTooltip dark={dark} />} />
              <Area
                type="monotone"
                dataKey="valence"
                stroke={c.accent}
                fillOpacity={1}
                fill="url(#valence)"
                strokeWidth={2}
                connectNulls={false}
                dot={{ r: 3, strokeWidth: 0, fill: c.accent }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {todayMood && (
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 52, height: 52, borderRadius: '50%',
            background: c.accentLight,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 26,
          }}>
            {MOOD_EMOJI[todayMood] || '😶'}
          </div>
          <div>
            <div style={{ fontSize: 13, color: c.muted }}>Today's dominant mood</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: c.text, textTransform: 'capitalize' }}>
              {todayMood}
            </div>
          </div>
        </div>
      )}

      {insight && (
        <p style={{
          marginTop: 10,
          fontSize: 12,
          color: c.muted,
          fontStyle: 'italic',
          lineHeight: 1.5,
          textAlign: 'center',
        }}>
          {insight}
        </p>
      )}
    </div>
  )
}
