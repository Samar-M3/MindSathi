import React, { useState } from 'react'
import BreathingOrb from './BreathingOrb'

// ── Emotion config ────────────────────────────────────────────────────────────
const EMOTIONS = {
  happy:   { icon: '✨', bg: '#fffbeb', border: '#fde68a', text: '#92400e', label: 'Joy detected' },
  sad:     { icon: '💙', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af', label: 'Sadness noted' },
  anxious: { icon: '🌊', bg: '#fff7ed', border: '#fed7aa', text: '#9a3412', label: 'Anxiety noted' },
  stressed:{ icon: '🌪️', bg: '#fef2f2', border: '#fecaca', text: '#991b1b', label: 'Stress detected' },
  neutral: { icon: '🌿', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534', label: 'Calm' },
  grief:   { icon: '🕊️', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6', label: 'Grief noted' },
  anger:   { icon: '🔥', bg: '#fff7ed', border: '#fdba74', text: '#9a3412', label: 'Frustration noted' },
}

// ── Simple markdown renderer ──────────────────────────────────────────────────
// Handles bold, italic, line breaks — no external dep needed
function renderContent(text) {
  if (!text) return null
  const lines = text.split('\n')
  return lines.map((line, i) => {
    // Bold: **text**
    const parts = line.split(/(\*\*[^*]+\*\*)/g)
    const rendered = parts.map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={j} style={{ fontWeight: 600 }}>{part.slice(2, -2)}</strong>
      }
      // Italic: *text*
      const italicParts = part.split(/(\*[^*]+\*)/g)
      return italicParts.map((ip, k) => {
        if (ip.startsWith('*') && ip.endsWith('*') && ip.length > 2) {
          return <em key={k}>{ip.slice(1, -1)}</em>
        }
        return ip
      })
    })
    return (
      <React.Fragment key={i}>
        {rendered}
        {i < lines.length - 1 && line === '' ? <br /> : i < lines.length - 1 ? <br /> : null}
      </React.Fragment>
    )
  })
}

// ── Copy button ───────────────────────────────────────────────────────────────
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <button
      onClick={handleCopy}
      title="Copy message"
      style={{
        background: 'none', border: 'none', cursor: 'pointer',
        padding: '3px 6px', borderRadius: 6,
        color: copied ? '#4a7c6b' : '#9aa0b8',
        fontSize: 11, display: 'flex', alignItems: 'center', gap: 4,
        transition: 'color 0.2s',
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {copied ? (
        <>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Copied
        </>
      ) : (
        <>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          Copy
        </>
      )}
    </button>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function MessageBubble({ message, dark }) {
  const isUser = message.role === 'user'
  const isCrisis = message.isCrisis
  const emotion = EMOTIONS[message.emotion] || null
  const BREATHING_TOKEN = '[BREATHING_EXERCISE]'
  const rawContent = message.content || ''
  const hasBreathing = !isUser && rawContent.includes(BREATHING_TOKEN)
  const displayContent = hasBreathing
    ? rawContent.replace(BREATHING_TOKEN, '').trim()
    : rawContent

  const time = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString('en-NP', { hour: '2-digit', minute: '2-digit' })
    : ''

  // Color tokens
  const userBubbleBg    = dark ? '#2a3a50'              : '#1a1f36'
  const userBubbleText  = '#ffffff'
  const aiBubbleBg      = dark ? '#1a1d2a'              : '#ffffff'
  const aiBubbleBorder  = dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,31,54,0.08)'
  const aiTextColor     = dark ? '#dde1f0'              : '#2d3352'
  const timeColor       = dark ? '#4a5270'              : '#c4c8d8'
  const metaColor       = dark ? '#5a637d'              : '#b0b5c8'

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: isUser ? 'flex-end' : 'flex-start',
      padding: '3px 0',
      animation: 'msgIn 0.3s ease both',
    }}>
      <style>{`
        @keyframes msgIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes crisisIn {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .bubble-actions {
          opacity: 0;
          transition: opacity 0.15s ease;
        }
        .bubble-wrapper:hover .bubble-actions {
          opacity: 1;
        }
      `}</style>

      {/* ── Crisis banner ──────────────────────────────────────── */}
      {isCrisis && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 10,
          background: '#fff1f2',
          border: '1px solid #fecdd3',
          borderRadius: 12,
          padding: '10px 14px',
          marginBottom: 8,
          maxWidth: '88%',
          animation: 'crisisIn 0.3s ease both',
        }}>
          <span style={{ fontSize: 15, flexShrink: 0, marginTop: 1 }}>🚨</span>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#be123c', marginBottom: 2 }}>
              Crisis support activated
            </p>
            <p style={{ fontSize: 11, color: '#e11d48', lineHeight: 1.5 }}>
              Helpline numbers are shown in the message below. You are not alone.
            </p>
          </div>
        </div>
      )}

      {/* ── Bubble row ─────────────────────────────────────────── */}
      <div
        className="bubble-wrapper"
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 8,
          flexDirection: isUser ? 'row-reverse' : 'row',
          maxWidth: '84%',
        }}
      >
        {/* Avatar */}
        {!isUser && (
          <div style={{
            width: 30, height: 30,
            borderRadius: '50%',
            background: '#1a1f36',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
            marginBottom: 2,
          }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </div>
        )}

        {/* Bubble */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, minWidth: 0 }}>
          {/* Sender label */}
          {!isUser && (
            <span style={{
              fontSize: 10, fontWeight: 600, letterSpacing: '0.1em',
              color: metaColor, textTransform: 'uppercase',
              paddingLeft: 2,
            }}>
              Sathi
            </span>
          )}

          {/* The bubble itself */}
          <div style={{
            position: 'relative',
            padding: '12px 16px',
            borderRadius: isUser
              ? '18px 18px 4px 18px'
              : '4px 18px 18px 18px',
            background: isCrisis
              ? '#fff1f2'
              : isUser
                ? userBubbleBg
                : aiBubbleBg,
            border: isUser
              ? 'none'
              : isCrisis
                ? '1px solid #fecdd3'
                : `1px solid ${aiBubbleBorder}`,
            color: isCrisis
              ? '#9f1239'
              : isUser
                ? userBubbleText
            : aiTextColor,
            fontSize: 14.5,
            lineHeight: 1.7,
            boxShadow: isUser
              ? '0 4px 14px rgba(26,31,54,0.2)'
              : '0 2px 8px rgba(26,31,54,0.05)',
            wordBreak: 'break-word',
            fontFamily: "'DM Sans', sans-serif",
          }}>
            {renderContent(displayContent)}
          </div>

          {/* Footer row: emotion tag + time + copy */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isUser ? 'flex-end' : 'flex-start',
            gap: 8,
            paddingLeft: isUser ? 0 : 2,
            paddingRight: isUser ? 2 : 0,
            flexWrap: 'wrap',
          }}>
            {/* Emotion tag — AI messages only */}
            {!isUser && emotion && message.emotion !== 'neutral' && (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                background: emotion.bg,
                border: `1px solid ${emotion.border}`,
                borderRadius: 50,
                padding: '3px 10px',
                fontSize: 11, fontWeight: 500,
                color: emotion.text,
              }}>
                <span style={{ fontSize: 12 }}>{emotion.icon}</span>
                {emotion.label}
                {message.confidence && (
                  <span style={{ opacity: 0.65 }}>· {Math.round(message.confidence * 100)}%</span>
                )}
              </div>
            )}

            {/* Time */}
            <span style={{ fontSize: 11, color: timeColor }}>{time}</span>

            {/* Copy — AI messages only, appears on hover */}
            {!isUser && (
              <span className="bubble-actions">
                <CopyButton text={displayContent} />
              </span>
            )}

            {/* Read receipt for user messages */}
            {isUser && (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={timeColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            )}
          </div>
        </div>

        {/* User avatar */}
        {isUser && (
          <div style={{
            width: 30, height: 30,
            borderRadius: '50%',
            background: dark ? '#2a3a50' : '#e8eaf2',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
            marginBottom: 2,
            fontSize: 11, fontWeight: 600,
            color: dark ? '#8892aa' : '#6b7280',
          }}>
            You
          </div>
        )}
      </div>

      {hasBreathing && (
        <BreathingOrb
          dark={dark}
          onComplete={() => {}}
        />
      )}
    </div>
  )
}
