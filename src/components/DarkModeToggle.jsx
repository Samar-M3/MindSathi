import React from 'react'

export default function DarkModeToggle({ enabled, onToggle }) {
  return (
    <button
      aria-label="Toggle dark mode"
      onClick={onToggle}
      className={`w-10 h-6 flex items-center rounded-full transition-colors ${enabled ? 'bg-slate-700' : 'bg-sage-200'}`}
    >
      <span
        className={`h-5 w-5 bg-white rounded-full shadow transform transition ${enabled ? 'translate-x-4' : 'translate-x-1'}`}
      />
    </button>
  )
}
