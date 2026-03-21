import React, { useState, useEffect } from 'react'

// ── Breathing Exercise ──────────────────────────────────────────────
function BreathingExercise() {
  const [phase, setPhase] = useState('ready') // ready | inhale | hold | exhale | done
  const [count, setCount] = useState(0)
  const [round, setRound] = useState(0)
  const ROUNDS = 3

  const phases = [
    { name: 'inhale', label: 'Breathe In', duration: 4, color: 'bg-mist-200' },
    { name: 'hold', label: 'Hold', duration: 4, color: 'bg-sand-200' },
    { name: 'exhale', label: 'Breathe Out', duration: 6, color: 'bg-sage-200' },
  ]

  const [phaseIndex, setPhaseIndex] = useState(0)

  useEffect(() => {
    if (phase === 'ready' || phase === 'done') return
    if (count <= 0) {
      const next = (phaseIndex + 1) % phases.length
      if (next === 0) {
        const nextRound = round + 1
        if (nextRound >= ROUNDS) {
          setPhase('done')
          return
        }
        setRound(nextRound)
      }
      setPhaseIndex(next)
      setCount(phases[next].duration)
      return
    }
    const t = setTimeout(() => setCount(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, count, phaseIndex, round])

  const start = () => {
    setPhase('running')
    setPhaseIndex(0)
    setCount(phases[0].duration)
    setRound(0)
  }

  const currentPhase = phases[phaseIndex]

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      {phase === 'ready' && (
        <>
          <p className="text-sm text-gray-600 text-center">Box breathing helps calm your nervous system. 3 rounds of 4-4-6 breathing.</p>
          <button onClick={start} className="px-6 py-2 bg-sage-500 text-white rounded-full text-sm font-medium hover:bg-sage-600 transition-colors">
            Begin Exercise
          </button>
        </>
      )}
      {phase === 'running' && (
        <>
          <div className={`w-28 h-28 rounded-full ${currentPhase.color} flex items-center justify-center breathing-circle shadow-md transition-all`}>
            <span className="text-3xl font-light text-gray-700">{count}</span>
          </div>
          <p className="text-base font-medium text-gray-700">{currentPhase.label}</p>
          <p className="text-xs text-gray-400">Round {round + 1} of {ROUNDS}</p>
        </>
      )}
      {phase === 'done' && (
        <div className="text-center">
          <p className="text-2xl mb-2">🌿</p>
          <p className="text-sm font-medium text-sage-700">Well done. Take a moment to notice how you feel.</p>
          <button onClick={() => setPhase('ready')} className="mt-3 text-xs text-sage-500 underline">Do it again</button>
        </div>
      )}
    </div>
  )
}

// ── Journaling Prompts ──────────────────────────────────────────────
const JOURNAL_PROMPTS = [
  "What is one thing making you feel overwhelmed right now?",
  "Write about a moment today when you felt at peace.",
  "What would you tell a friend going through the same thing?",
  "List three things, however small, that you're grateful for today.",
  "What do you need most right now?",
]

function JournalingTask() {
  const [prompt] = useState(() => JOURNAL_PROMPTS[Math.floor(Math.random() * JOURNAL_PROMPTS.length)])
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)

  const save = () => {
    if (text.trim()) setSaved(true)
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-gray-500 italic">"{prompt}"</p>
      {!saved ? (
        <>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Write freely — this is just for you..."
            className="w-full text-sm border border-sage-200 rounded-xl p-3 resize-none focus:outline-none focus:ring-2 focus:ring-sage-300 bg-sage-50 text-gray-700 placeholder-gray-400"
            rows={4}
          />
          <button
            onClick={save}
            disabled={!text.trim()}
            className="self-end px-4 py-1.5 bg-sage-500 text-white text-sm rounded-full disabled:opacity-40 hover:bg-sage-600 transition-colors"
          >
            Save Entry
          </button>
        </>
      ) : (
        <div className="text-center py-2">
          <p className="text-2xl mb-1">📝</p>
          <p className="text-sm text-sage-700 font-medium">Your feelings are valid. Thank you for writing.</p>
        </div>
      )}
    </div>
  )
}

// ── Talk to a Friend ────────────────────────────────────────────────
function TalkToFriend() {
  const tips = [
    "Send a simple text: 'Hey, I've been thinking of you.'",
    "Schedule a 15-minute call with someone you trust.",
    "Visit a community space or a familiar face.",
    "Share one honest feeling with someone safe.",
  ]
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-gray-600">Connection heals. Here are small, easy steps:</p>
      <ul className="space-y-2">
        {tips.map((tip, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
            <span className="text-sage-500 mt-0.5">•</span>
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── Main SuggestionCard ─────────────────────────────────────────────
const SUGGESTION_META = {
  breathing: {
    icon: '🌬️',
    title: 'Breathing Exercise',
    subtitle: 'A quick calm for an anxious mind',
    color: 'from-mist-50 to-blue-50 border-mist-200',
  },
  journaling: {
    icon: '📓',
    title: 'Guided Journaling',
    subtitle: 'Put your thoughts into words',
    color: 'from-sand-50 to-amber-50 border-sand-200',
  },
  talk_to_friend: {
    icon: '🤝',
    title: 'Reach Out',
    subtitle: 'You don\'t have to carry this alone',
    color: 'from-sage-50 to-green-50 border-sage-200',
  },
}

export default function SuggestionCard({ suggestion }) {
  const [expanded, setExpanded] = useState(false)
  if (!suggestion || suggestion === 'none') return null

  const meta = SUGGESTION_META[suggestion]
  if (!meta) return null

  return (
    <div className={`rounded-2xl border bg-gradient-to-br ${meta.color} p-4 animate-slide-up`}>
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{meta.icon}</span>
          <div className="text-left">
            <p className="text-sm font-semibold text-gray-800">{meta.title}</p>
            <p className="text-xs text-gray-500">{meta.subtitle}</p>
          </div>
        </div>
        <span className="text-gray-400 text-sm">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-white/60">
          {suggestion === 'breathing' && <BreathingExercise />}
          {suggestion === 'journaling' && <JournalingTask />}
          {suggestion === 'talk_to_friend' && <TalkToFriend />}
        </div>
      )}
    </div>
  )
}
