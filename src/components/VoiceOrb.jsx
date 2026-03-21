import React, { useEffect, useRef } from 'react'

// ── Animated waveform bars ────────────────────────────────────────────────────
function WaveForm({ active, color = '#4a7c6b', barCount = 5 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 20 }}>
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          style={{
            width: 3,
            borderRadius: 2,
            background: color,
            height: active ? undefined : 4,
            animation: active ? `wave ${0.8 + i * 0.1}s ease-in-out infinite alternate` : 'none',
            animationDelay: `${i * 0.1}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes wave {
          from { height: 4px;  opacity: 0.5; }
          to   { height: 18px; opacity: 1;   }
        }
      `}</style>
    </div>
  )
}

// ── Ripple ring around the orb while active ───────────────────────────────────
function RippleRing({ color }) {
  return (
    <>
      <style>{`
        @keyframes rippleOut {
          0%   { transform: scale(1);   opacity: 0.5; }
          100% { transform: scale(1.8); opacity: 0;   }
        }
        .ripple-ring {
          position: absolute; inset: 0;
          border-radius: 50%;
          border: 2px solid ${color};
          animation: rippleOut 1.6s ease-out infinite;
        }
        .ripple-ring-2 {
          animation-delay: 0.6s !important;
        }
      `}</style>
      <div className="ripple-ring" />
      <div className="ripple-ring ripple-ring-2" />
    </>
  )
}

// ── Main VoiceOrb ─────────────────────────────────────────────────────────────
export default function VoiceOrb({
  isListening,
  isSpeaking,
  isSupported,
  interim,
  onToggle,
  onStopSpeaking,
  dark,
}) {
  const t = {
    bg:          dark ? '#12151e'              : '#F7F5F0',
    orbIdle:     dark ? '#1e2233'              : '#ffffff',
    orbActive:   '#1a1f36',
    orbSpeaking: '#4a7c6b',
    border:      dark ? 'rgba(255,255,255,0.08)' : 'rgba(26,31,54,0.1)',
    text:        dark ? '#e8eaf2'              : '#1a1f36',
    textMuted:   dark ? '#5a637d'              : '#9aa0b8',
    accent:      '#4a7c6b',
  }

  const isActive = isListening || isSpeaking

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: 28,
      padding: '48px 32px',
      fontFamily: "'DM Sans', sans-serif",
      background: t.bg,
      minHeight: 320,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@1&family=DM+Sans:wght@400;500&display=swap');
        @keyframes orbBreath {
          0%,100% { transform: scale(1); }
          50%      { transform: scale(1.04); }
        }
        @keyframes fadeUp { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        .orb-btn { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .orb-btn:hover { transform: scale(1.04); }
        .orb-btn:active { transform: scale(0.97); }
        .stop-btn { transition: all 0.18s ease; }
        .stop-btn:hover { opacity: 0.8; transform: translateY(-1px); }
      `}</style>

      {/* Status label */}
      <div style={{ textAlign: 'center', animation: 'fadeUp 0.4s ease both' }}>
        <p style={{
          fontFamily: "'DM Serif Display', serif",
          fontStyle: 'italic',
          fontSize: 20,
          color: t.text,
          marginBottom: 6,
          lineHeight: 1.3,
        }}>
          {isSpeaking
            ? 'Sathi is speaking…'
            : isListening
              ? 'Listening…'
              : 'Talk to Sathi'}
        </p>
        <p style={{ fontSize: 12, color: t.textMuted }}>
          {isSpeaking
            ? 'Tap the orb to interrupt'
            : isListening
              ? 'Speak naturally — Sathi is here'
              : 'Tap the orb to start a voice session'}
        </p>
      </div>

      {/* Orb */}
      <div style={{ position: 'relative', width: 120, height: 120 }}>
        {isActive && <RippleRing color={isSpeaking ? t.accent : '#1a1f36'} />}
        <button
          className="orb-btn"
          onClick={isSpeaking ? onStopSpeaking : onToggle}
          disabled={!isSupported}
          style={{
            position: 'relative', zIndex: 1,
            width: 120, height: 120,
            borderRadius: '50%',
            background: isSpeaking ? t.orbSpeaking : isListening ? t.orbActive : t.orbIdle,
            border: `2px solid ${isActive ? 'transparent' : t.border}`,
            cursor: isSupported ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: isActive
              ? isSpeaking
                ? '0 8px 32px rgba(74,124,107,0.4)'
                : '0 8px 32px rgba(26,31,54,0.35)'
              : '0 4px 16px rgba(26,31,54,0.1)',
            animation: isSpeaking ? 'orbBreath 1.8s ease-in-out infinite' : 'none',
          }}
        >
          {/* Icon inside orb */}
          {isSpeaking ? (
            // Sound waves = Sathi speaking
            <WaveForm active={true} color="#fff" barCount={5} />
          ) : isListening ? (
            // Mic = user speaking
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8"  y1="23" x2="16" y2="23"/>
            </svg>
          ) : (
            // Idle heart
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={dark ? '#e8eaf2' : '#1a1f36'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          )}
        </button>
      </div>

      {/* Live transcript */}
      <div style={{
        minHeight: 40, maxWidth: 360, textAlign: 'center',
        animation: 'fadeUp 0.3s ease both',
      }}>
        {interim ? (
          <p style={{
            fontSize: 14, color: t.text, lineHeight: 1.6,
            fontStyle: 'italic', opacity: 0.8,
          }}>
            "{interim}"
          </p>
        ) : isListening ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <WaveForm active={true} color={t.accent} barCount={7} />
          </div>
        ) : null}
      </div>

      {/* Not supported warning */}
      {!isSupported && (
        <p style={{
          fontSize: 12, color: '#e05555', textAlign: 'center',
          background: '#fff1f1', border: '1px solid #fecaca',
          borderRadius: 10, padding: '8px 16px', maxWidth: 300,
        }}>
          Voice input isn't supported in this browser. Try Chrome or Edge.
        </p>
      )}
    </div>
  )
}