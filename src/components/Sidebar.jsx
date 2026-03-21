import React, { useState } from 'react'
import MoodTracker from './MoodTracker'
import InsightChart from './InsightChart'
import EmergencyHelp from './EmergencyHelp'
import { useAmbientSound } from '../hooks/useAmbientSound'

const TABS = [
  { id: 'mood', label: 'Log Mood', icon: '🌤️' },
  { id: 'insights', label: 'Insights', icon: '📊' },
  { id: 'help', label: 'Help', icon: '🆘' },
]

export default function Sidebar({ moodProps = {}, dark = false }) {
  const [tab, setTab] = useState('mood')
  const {
    logMoodEntry = () => {},
    isLogging = false,
    lastLogged = null,
    chartData = [],
    insights = [],
  } = moodProps
  const { currentSound, setSound, volume, setVolume } = useAmbientSound()

  return (
    <div className="flex flex-col h-full bg-white/90 backdrop-blur rounded-3xl border border-sage-100 shadow-2xl shadow-sage-100/70 overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-3 border-b border-sage-100">
        <h2 className="font-display text-lg text-sage-800">Wellness Center</h2>
        <p className="text-xs text-gray-500 mt-1">Track, reflect, and get support</p>
      </div>

      {/* Tabs */}
      <div className="px-4 py-3">
        <div className="grid grid-cols-3 gap-2 bg-sage-50 border border-sage-100 rounded-2xl p-1">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center justify-center gap-1.5 text-xs font-semibold rounded-xl py-2 transition-all ${
                tab === t.id
                  ? 'bg-white text-sage-800 shadow-sm'
                  : 'text-gray-500 hover:text-sage-700'
              }`}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto px-4 pb-5 space-y-4">
        {tab === 'mood' && (
          <>
            <MoodTracker
              onLog={logMoodEntry}
              isLogging={isLogging}
              lastLogged={lastLogged}
            />

            <div style={{ marginTop: 16, background: dark ? '#0f1219' : '#f8f7f4', borderRadius: 18, padding: 14, border: `1px solid ${dark ? 'rgba(255,255,255,0.06)' : '#e5e7eb'}` }}>
              <p style={{
                fontSize: 10, fontWeight: 600, letterSpacing: '0.1em',
                color: dark ? '#5a637d' : '#9aa0b8',
                textTransform: 'uppercase', marginBottom: 10,
              }}>
                Ambient Sound
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                {[
                  { key: 'rain',       emoji: '🌧', label: 'Rain' },
                  { key: 'forest',     emoji: '🌿', label: 'Forest' },
                  { key: 'whitenoise', emoji: '〰',  label: 'White noise' },
                  { key: null,         emoji: '✕',  label: 'Off' },
                ].map(s => (
                  <button
                    key={s.key || 'off'}
                    onClick={() => setSound(s.key)}
                    style={{
                      padding: '8px 6px',
                      borderRadius: 10,
                      border: `1px solid ${currentSound === s.key
                        ? 'rgba(74,124,107,0.4)'
                        : dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,31,54,0.08)'}`,
                      background: currentSound === s.key
                        ? (dark ? 'rgba(74,124,107,0.15)' : 'rgba(74,124,107,0.08)')
                        : (dark ? '#1e2233' : '#f4f3ef'),
                      color: currentSound === s.key
                        ? '#4a7c6b'
                        : (dark ? '#8892aa' : '#6b7280'),
                      fontSize: 12, fontWeight: 500,
                      cursor: 'pointer',
                      fontFamily: "'DM Sans', sans-serif",
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', gap: 4,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span style={{ fontSize: 16 }}>{s.emoji}</span>
                    {s.label}
                  </button>
                ))}
              </div>

              {currentSound && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: dark ? '#5a637d' : '#9aa0b8' }}>Vol</span>
                  <input
                    type="range" min="0" max="1" step="0.05"
                    value={volume}
                    onChange={e => setVolume(parseFloat(e.target.value))}
                    style={{ flex: 1, accentColor: '#4a7c6b' }}
                  />
                </div>
              )}
            </div>
          </>
        )}
        {tab === 'insights' && (
          <div className="bg-white border border-sage-100 rounded-2xl shadow-md p-4">
            <InsightChart
              chartData={chartData}
              insights={insights}
            />
          </div>
        )}
        {tab === 'help' && (
          <div className="space-y-3">
            <div className="bg-sage-50 rounded-2xl p-4 text-sm text-sage-800 border border-sage-100">
              <p className="font-semibold mb-1">⚠️ Reminder</p>
              <p className="text-gray-600 leading-relaxed">
                MindSathi is an AI companion and is <strong>not a substitute</strong> for professional mental health care.
                If you're in crisis, please reach out to a qualified mental health professional or call a helpline.
              </p>
            </div>
            <div className="bg-white border border-sage-100 rounded-2xl shadow-md p-3">
              <EmergencyHelp />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
