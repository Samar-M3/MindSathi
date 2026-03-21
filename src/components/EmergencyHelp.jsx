import React, { useState } from 'react'

const HELPLINES = [
  { name: 'iCall (India)', number: '9152987821', available: 'Mon–Sat, 8AM–10PM', flag: '🇮🇳' },
  { name: 'Vandrevala Foundation', number: '1860-2662-345', available: '24/7', flag: '🇮🇳' },
  { name: 'AASRA', number: '9820466627', available: '24/7', flag: '🇮🇳' },
  { name: 'Crisis Text Line', number: 'Text HOME to 741741', available: '24/7', flag: '🌍' },
]

export default function EmergencyHelp({ alwaysExpanded = false, helplines = [] }) {
  const [expanded, setExpanded] = useState(alwaysExpanded)
  const lines = helplines.length ? helplines : HELPLINES

  return (
    <div className={`rounded-2xl border ${alwaysExpanded ? 'border-red-200 bg-red-50' : 'border-orange-200 bg-orange-50'}`}>
      <button
        onClick={() => !alwaysExpanded && setExpanded(e => !e)}
        className="w-full flex items-center justify-between gap-3 p-4"
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">🆘</span>
          <div className="text-left">
            <p className={`text-sm font-semibold ${alwaysExpanded ? 'text-red-800' : 'text-orange-800'}`}>
              {alwaysExpanded ? 'Immediate Help Available' : 'Emergency Helplines'}
            </p>
            {!alwaysExpanded && (
              <p className="text-xs text-orange-600">24/7 crisis support resources</p>
            )}
          </div>
        </div>
        {!alwaysExpanded && (
          <span className="text-orange-400 text-sm">{expanded ? '▲' : '▼'}</span>
        )}
      </button>

      {(expanded || alwaysExpanded) && (
        <div className="px-4 pb-4 space-y-2 animate-fade-in">
          {alwaysExpanded && (
            <p className="text-xs text-red-700 mb-3 bg-red-100 rounded-lg p-2">
              You don't have to face this alone. Trained counselors are ready to listen.
            </p>
          )}
          {lines.map((h, i) => (
            <div key={i} className="bg-white rounded-xl px-3 py-2.5 border border-orange-100 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-gray-800">{h.flag} {h.name}</p>
                <p className="text-xs text-gray-500">{h.available}</p>
              </div>
              <a
                href={h.number.startsWith('http') ? h.number : `tel:${h.number.replace(/\D/g, '')}`}
                target={h.number.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                className="text-xs font-medium text-orange-700 bg-orange-50 border border-orange-200 px-2 py-1 rounded-lg hover:bg-orange-100 transition-colors"
              >
                {h.number}
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
