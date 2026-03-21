import React, { useEffect, useMemo, useState } from 'react'

const MOODS = [
  { key: 'good',       emoji: '😊', label: 'Good',       color: '#f59e0b' },
  { key: 'okay',       emoji: '😌', label: 'Okay',       color: '#4a7c6b' },
  { key: 'low',        emoji: '😔', label: 'Low',        color: '#5b8fa8' },
  { key: 'anxious',    emoji: '😰', label: 'Anxious',    color: '#8b7cf6' },
  { key: 'frustrated', emoji: '😤', label: 'Frustrated', color: '#e05555' },
]

function getGreeting() {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  if (hour >= 17 && hour < 21) return 'Good evening'
  return 'Hey'
}

export default function DailyCheckIn({ onComplete, dark }) {
  const [exiting, setExiting] = useState(false)

  const t = useMemo(() => ({
    overlay: 'rgba(0,0,0,0.35)',
    cardBg: dark ? '#131722' : '#ffffff',
    cardBorder: dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,31,54,0.08)',
    text: dark ? '#e8eaf2' : '#1a1f36',
    muted: dark ? '#6b7280' : '#6b7280',
  }), [dark])

  const handleSelect = (mood) => {
    const today = new Date().toISOString().split('T')[0]
    localStorage.setItem('lastCheckIn', today)
    localStorage.setItem('todayMood', mood.key)
    setExiting(true)
    setTimeout(() => {
      if (onComplete) onComplete(mood.key)
    }, 280)
  }

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: t.overlay,
      backdropFilter: 'blur(10px)',
      zIndex: 300,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div style={{
        width: 'min(420px, 95vw)',
        background: t.cardBg,
        border: `1px solid ${t.cardBorder}`,
        borderRadius: 24,
        padding: '26px 24px 22px',
        boxShadow: dark
          ? '0 18px 50px rgba(0,0,0,0.5)'
          : '0 22px 60px rgba(26,31,54,0.15)',
        animation: 'slideUp 0.35s ease',
        transition: 'opacity 0.3s ease, transform 0.3s ease',
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'translateY(-10px)' : 'translateY(0)',
        fontFamily: "'DM Sans', sans-serif",
        color: t.text,
        textAlign: 'center',
      }}>
        <p style={{
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: t.muted,
        }}>
          {getGreeting()} <span role="img" aria-label="leaf">🌿</span>
        </p>
        <h2 style={{
          marginTop: 6,
          fontSize: 22,
          lineHeight: 1.3,
          fontFamily: "'DM Serif Display', serif",
          letterSpacing: '-0.2px',
        }}>
          How are you feeling today?
        </h2>

        <div style={{
          marginTop: 20,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: 10,
        }}>
          {MOODS.map((mood) => (
            <button
              key={mood.key}
              onClick={() => handleSelect(mood)}
              style={{
                background: dark ? '#151927' : '#f8f7f4',
                border: `1px solid transparent`,
                borderRadius: 16,
                padding: '14px 12px',
                color: t.text,
                cursor: 'pointer',
                transition: 'transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease',
                boxShadow: '0 8px 18px rgba(0,0,0,0.05)',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = mood.color}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}
              onMouseDown={e => e.currentTarget.style.transform = 'scale(0.96)'}
              onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <div style={{ fontSize: 30, marginBottom: 8 }}>{mood.emoji}</div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{mood.label}</div>
            </button>
          ))}
        </div>

        <p style={{
          marginTop: 18,
          fontSize: 12,
          color: t.muted,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}>
          tap to continue
        </p>
      </div>
    </div>
  )
}
