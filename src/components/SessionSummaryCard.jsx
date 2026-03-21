import React, { useEffect, useState } from 'react'

// Mood emoji mapping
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

const Pill = ({ text, color, border, bg }) => (
  <span style={{
    display: 'inline-flex',
    alignItems: 'center',
    padding: '6px 12px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    color,
    background: bg,
    border: `1px solid ${border}`,
    marginRight: 8,
    marginBottom: 8,
    fontFamily: "'DM Sans', sans-serif",
  }}>
    {text}
  </span>
)

export default function SessionSummaryCard({ summary, onClose, dark }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 10)
    return () => clearTimeout(timer)
  }, [])

  const data = summary || {}
  const moodKey = (data.dominantMood || 'neutral').toLowerCase()
  const moodEmoji = MOOD_EMOJI[moodKey] || '🫂'
  const moodLabel = moodKey.charAt(0).toUpperCase() + moodKey.slice(1)

  const hasThemes = Array.isArray(data.themes) && data.themes.length > 0
  const hasCoping = Array.isArray(data.copingStrategies) && data.copingStrategies.length > 0
  const hasBreakthrough = !!data.breakthrough

  const t = {
    overlay: 'rgba(0,0,0,0.5)',
    cardBg: dark ? '#12151e' : '#ffffff',
    cardBorder: dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,31,54,0.08)',
    text: dark ? '#e8eaf2' : '#1a1f36',
    textMuted: dark ? '#6b7280' : '#6b7280',
    accent: '#4a7c6b',
    accentLight: dark ? 'rgba(74,124,107,0.2)' : 'rgba(74,124,107,0.1)',
    accentBorder: dark ? 'rgba(74,124,107,0.35)' : 'rgba(74,124,107,0.2)',
    breakthroughBg: dark ? 'rgba(255,193,94,0.08)' : 'rgba(255,193,94,0.14)',
    breakthroughBorder: dark ? 'rgba(255,193,94,0.4)' : 'rgba(255,193,94,0.45)',
    takeawayBg: dark ? '#0f1118' : '#f7f5ef',
    shadow: dark ? '0 16px 40px rgba(0,0,0,0.5)' : '0 18px 50px rgba(26,31,54,0.16)',
  }

  return (
    <div
      className="no-print"
      style={{
        position: 'fixed',
        inset: 0,
        background: t.overlay,
        backdropFilter: 'blur(8px)',
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=DM+Serif+Display:ital@0;1&display=swap');
        @media print {
          body * { visibility: hidden !important; }
          #ms-session-summary, #ms-session-summary * { visibility: visible !important; }
          #ms-session-summary {
            position: fixed; top: 0; left: 0;
            width: 100%; padding: 40px;
            background: white; color: black;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      <div
        id="ms-session-summary"
        style={{
          width: 'min(720px, 95vw)',
          background: t.cardBg,
          border: `1px solid ${t.cardBorder}`,
          borderRadius: 20,
          boxShadow: t.shadow,
          padding: '22px 24px 26px',
          color: t.text,
          fontFamily: "'DM Sans', sans-serif",
          transform: visible ? 'translateY(0)' : 'translateY(24px)',
          opacity: visible ? 1 : 0,
          transition: 'all 0.35s ease',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: t.textMuted, fontSize: 12, fontWeight: 600 }}>
            <span role="img" aria-label="sparkle">✦</span> Session complete
          </div>
          <button
            className="no-print"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: t.textMuted,
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 600,
            }}
            aria-label="Close summary"
          >
            ×
          </button>
        </div>

        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 48, height: 48,
            borderRadius: 14,
            background: t.accentLight,
            border: `1px solid ${t.accentBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
          }}>
            {moodEmoji}
          </div>
          <div>
            <p style={{
              fontSize: 12,
              color: t.textMuted,
              marginBottom: 4,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}>
              {moodLabel} mood
            </p>
            <h2 style={{
              fontSize: 26,
              lineHeight: 1.2,
              fontFamily: "'DM Serif Display', serif",
              letterSpacing: '-0.2px',
            }}>
              {data.title || 'Your session'}
            </h2>
          </div>
        </div>

        <p style={{ marginTop: 14, fontSize: 15, lineHeight: 1.6, color: t.text }}>
          {data.summary || 'You had a meaningful conversation with Sathi today.'}
        </p>

        {hasThemes && (
          <div style={{ marginTop: 18 }}>
            <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: t.textMuted, marginBottom: 8 }}>
              Themes
            </p>
            <div>
              {data.themes.map((theme, idx) => (
                <Pill
                  key={`${theme}-${idx}`}
                  text={theme}
                  color={t.accent}
                  border={t.accentBorder}
                  bg={t.accentLight}
                />
              ))}
            </div>
          </div>
        )}

        {hasCoping && (
          <div style={{ marginTop: 16 }}>
            <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: t.textMuted, marginBottom: 8 }}>
              Coping strategies
            </p>
            <div>
              {data.copingStrategies.map((item, idx) => (
                <Pill
                  key={`${item}-${idx}`}
                  text={item}
                  color={t.accent}
                  border={t.accentBorder}
                  bg={t.accentLight}
                />
              ))}
            </div>
          </div>
        )}

        {hasBreakthrough && (
          <div style={{
            marginTop: 18,
            padding: 14,
            borderRadius: 14,
            background: t.breakthroughBg,
            borderLeft: `4px solid ${t.breakthroughBorder}`,
            color: t.text,
          }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: t.textMuted, marginBottom: 6 }}>
              ✨ Breakthrough
            </p>
            <p style={{ fontSize: 14, lineHeight: 1.6 }}>
              {data.breakthrough}
            </p>
          </div>
        )}

        <div style={{
          marginTop: 20,
          padding: '16px 18px',
          borderRadius: 14,
          background: t.takeawayBg,
          border: `1px solid ${t.cardBorder}`,
          textAlign: 'center',
          fontFamily: "'DM Serif Display', serif",
          fontSize: 18,
          fontStyle: 'italic',
          color: t.text,
          lineHeight: 1.5,
        }}>
          " {data.gentleTakeaway || 'Every conversation is a step forward.'} "
        </div>

        <div className="no-print" style={{ marginTop: 22, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            onClick={() => window.print()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              borderRadius: 10,
              border: `1px solid ${t.cardBorder}`,
              background: t.cardBg,
              color: t.text,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            🖨 Save as PDF
          </button>
          <button
            onClick={onClose}
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              border: 'none',
              background: t.accent,
              color: '#fff',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 13,
              boxShadow: '0 10px 25px rgba(74,124,107,0.35)',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
