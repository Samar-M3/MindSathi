import React, { useState, useEffect, useRef, useCallback } from 'react'

// -- Breathing patterns -------------------------------------------------------
const PATTERNS = {
  box: {
    name: 'Box Breathing',
    description: 'Equal parts - great for focus',
    phases: [
      { label: 'Breathe in', duration: 4, scale: 1.5, color: '#4a7c6b' },
      { label: 'Hold', duration: 4, scale: 1.5, color: '#1a1f36' },
      { label: 'Breathe out', duration: 4, scale: 1.0, color: '#5b8fa8' },
      { label: 'Hold', duration: 4, scale: 1.0, color: '#1a1f36' },
    ],
    rounds: 4,
  },
  calm: {
    name: 'Calm Breath',
    description: 'Longer exhale - reduces anxiety fast',
    phases: [
      { label: 'Breathe in', duration: 4, scale: 1.5, color: '#4a7c6b' },
      { label: 'Hold', duration: 2, scale: 1.5, color: '#1a1f36' },
      { label: 'Breathe out', duration: 6, scale: 1.0, color: '#5b8fa8' },
      { label: 'Hold', duration: 2, scale: 1.0, color: '#1a1f36' },
    ],
    rounds: 5,
  },
  '478': {
    name: '4-7-8 Technique',
    description: 'Deep relaxation - helps with sleep',
    phases: [
      { label: 'Breathe in', duration: 4, scale: 1.5, color: '#4a7c6b' },
      { label: 'Hold', duration: 7, scale: 1.5, color: '#1a1f36' },
      { label: 'Breathe out', duration: 8, scale: 1.0, color: '#5b8fa8' },
    ],
    rounds: 3,
  },
}

// -- Web Audio API tones ------------------------------------------------------
// No external files. Generate tones procedurally.
function playTone(frequency, duration = 0.5, volume = 0.06) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.value = frequency
    gain.gain.setValueAtTime(volume, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration)
    setTimeout(() => ctx.close(), (duration + 0.1) * 1000)
  } catch (e) {
    // Audio not available - fail silently
  }
}

// Inhale: 528 Hz (uplifting), Exhale: 396 Hz (releasing), Complete: 432 Hz (resolved)

// -- Circular progress ring (SVG) --------------------------------------------
// Props: progress (0-1), size, strokeWidth, color
function ProgressRing({ progress, size = 160, strokeWidth = 3, color = '#4a7c6b' }) {
  const radius = (size - strokeWidth * 2) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - progress * circumference

  return (
    <svg
      width={size}
      height={size}
      style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }}
    >
      {/* Track */}
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none"
        stroke="rgba(120,120,140,0.1)"
        strokeWidth={strokeWidth}
      />
      {/* Progress */}
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease' }}
      />
    </svg>
  )
}

// -- Main BreathingOrb component ---------------------------------------------
export default function BreathingOrb({ onComplete, dark }) {
  const [selectedPattern, setSelectedPattern] = useState('calm')
  const [started, setStarted] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0)
  const [currentRound, setCurrentRound] = useState(1)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [phaseProgress, setPhaseProgress] = useState(0)

  const timerRef = useRef(null)
  const pattern = PATTERNS[selectedPattern]

  // -- Timer logic -----------------------------------------------------------
  const startPhase = useCallback((phaseIndex, round) => {
    const phase = pattern.phases[phaseIndex]
    const duration = phase.duration
    setCurrentPhaseIndex(phaseIndex)
    setSecondsLeft(duration)
    setPhaseProgress(0)

    // Play tone on phase start
    if (phase.label === 'Breathe in') playTone(528, 0.5)
    else if (phase.label === 'Breathe out') playTone(396, 0.5)

    let elapsed = 0
    timerRef.current = setInterval(() => {
      elapsed += 0.1
      setSecondsLeft(Math.ceil(duration - elapsed))
      setPhaseProgress(Math.min(elapsed / duration, 1))

      if (elapsed >= duration) {
        clearInterval(timerRef.current)

        const nextPhaseIndex = (phaseIndex + 1) % pattern.phases.length
        const isLastPhase = phaseIndex === pattern.phases.length - 1

        if (isLastPhase) {
          if (round >= pattern.rounds) {
            playTone(432, 1.2, 0.08)
            setCompleted(true)
          } else {
            setCurrentRound(round + 1)
            startPhase(0, round + 1)
          }
        } else {
          startPhase(nextPhaseIndex, round)
        }
      }
    }, 100)
  }, [pattern])

  const handleStart = () => {
    setStarted(true)
    setCurrentRound(1)
    setCompleted(false)
    startPhase(0, 1)
  }

  const handleStop = () => {
    clearInterval(timerRef.current)
    setStarted(false)
    setCurrentPhaseIndex(0)
    setPhaseProgress(0)
  }

  useEffect(() => {
    return () => clearInterval(timerRef.current)
  }, [])

  const currentPhase = pattern.phases[currentPhaseIndex]

  // -- Color tokens ----------------------------------------------------------
  const t = {
    bg: dark ? '#1a1d2a' : '#ffffff',
    border: dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,31,54,0.08)',
    text: dark ? '#e8eaf2' : '#1a1f36',
    muted: dark ? '#5a637d' : '#9aa0b8',
    pillBg: dark ? '#1e2233' : '#f4f3ef',
    pillActive: dark ? 'rgba(74,124,107,0.2)' : 'rgba(74,124,107,0.1)',
    pillActiveBorder: 'rgba(74,124,107,0.4)',
  }

  const orbColor = started ? currentPhase.color : (dark ? '#1e2233' : '#f4f3ef')
  const orbScale = started ? currentPhase.scale : 1.0
  const phaseDuration = started ? currentPhase.duration : 4

  return (
    <div style={{
      background: t.bg,
      border: `1px solid ${t.border}`,
      borderRadius: 20,
      padding: '28px 24px',
      margin: '8px 0',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 20,
      fontFamily: "'DM Sans', sans-serif",
      maxWidth: 360,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@1&family=DM+Sans:wght@400;500&display=swap');
        @keyframes breatheIn  { from { transform: scale(1.0); } to { transform: scale(1.5); } }
        @keyframes breatheOut { from { transform: scale(1.5); } to { transform: scale(1.0); } }
        @keyframes holdLarge  { from { transform: scale(1.5); } to { transform: scale(1.5); } }
        @keyframes holdSmall  { from { transform: scale(1.0); } to { transform: scale(1.0); } }
        @keyframes orbFadeIn  { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .pattern-pill { transition: all 0.2s ease; cursor: pointer; }
        .pattern-pill:hover { opacity: 0.85; }
        .start-btn { transition: all 0.2s ease; }
        .start-btn:hover { transform: translateY(-1px); opacity: 0.9; }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: 'center' }}>
        <p style={{
          fontSize: 11, fontWeight: 600, letterSpacing: '0.12em',
          color: '#4a7c6b', textTransform: 'uppercase', marginBottom: 4,
        }}>
          Breathing Exercise
        </p>
        <p style={{
          fontFamily: "'DM Serif Display', serif",
          fontStyle: 'italic', fontSize: 18,
          color: t.text, lineHeight: 1.3,
        }}>
          {completed
            ? 'Well done.'
            : started
              ? currentPhase.label
              : 'Take a moment with me'}
        </p>
        {started && !completed && (
          <p style={{ fontSize: 12, color: t.muted, marginTop: 4 }}>
            Round {currentRound} of {pattern.rounds}
          </p>
        )}
      </div>

      {/* Orb */}
      {!completed && (
        <div style={{ position: 'relative', width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ProgressRing
            progress={started ? phaseProgress : 0}
            size={160}
            color={started ? currentPhase.color : 'transparent'}
          />
          <div style={{
            width: 110, height: 110, borderRadius: '50%',
            background: orbColor,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            transition: `transform ${phaseDuration}s ease-in-out, background 0.5s ease`,
            transform: `scale(${orbScale})`,
          }}>
            <span style={{ fontSize: 28, lineHeight: 1 }}>
              {started ? (secondsLeft > 0 ? secondsLeft : '') : '🌿'}
            </span>
          </div>
        </div>
      )}

      {/* Completed state */}
      {completed && (
        <div style={{ textAlign: 'center', animation: 'orbFadeIn 0.5s ease' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🌿</div>
          <p style={{
            fontFamily: "'DM Serif Display', serif",
            fontStyle: 'italic', fontSize: 16,
            color: t.text, marginBottom: 8,
          }}>
            Take a moment.
          </p>
          <p style={{ fontSize: 13, color: t.muted, lineHeight: 1.6 }}>
            Notice how your body feels right now.
          </p>
        </div>
      )}

      {/* Pattern selector (only before starting) */}
      {!started && !completed && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {Object.entries(PATTERNS).map(([key, p]) => (
            <button
              key={key}
              className="pattern-pill"
              onClick={() => setSelectedPattern(key)}
              style={{
                padding: '5px 12px',
                borderRadius: 50,
                border: `1px solid ${selectedPattern === key ? t.pillActiveBorder : t.border}`,
                background: selectedPattern === key ? t.pillActive : t.pillBg,
                color: selectedPattern === key ? '#4a7c6b' : t.muted,
                fontSize: 12, fontWeight: 500,
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      {/* Pattern description */}
      {!started && !completed && (
        <p style={{ fontSize: 12, color: t.muted, textAlign: 'center' }}>
          {pattern.description} - {pattern.rounds} rounds
        </p>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 10 }}>
        {!started && !completed && (
          <button
            className="start-btn"
            onClick={handleStart}
            style={{
              padding: '10px 28px',
              borderRadius: 50,
              background: '#1a1f36',
              color: '#fff',
              border: 'none',
              fontSize: 14, fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Begin
          </button>
        )}
        {started && !completed && (
          <button
            onClick={handleStop}
            style={{
              padding: '8px 20px',
              borderRadius: 50,
              background: 'none',
              color: t.muted,
              border: `1px solid ${t.border}`,
              fontSize: 13,
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Stop
          </button>
        )}
        {completed && onComplete && (
          <button
            className="start-btn"
            onClick={onComplete}
            style={{
              padding: '10px 28px',
              borderRadius: 50,
              background: '#4a7c6b',
              color: '#fff',
              border: 'none',
              fontSize: 14, fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Continue
          </button>
        )}
      </div>
    </div>
  )
}
