import React from 'react'

export default function SearchToggle({ enabled, onChange }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-gray-700 select-none cursor-pointer">
      <span className="font-medium text-sage-800">Web Search</span>
      <button
        type="button"
        onClick={() => onChange(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? 'bg-sage-500' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
            enabled ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
      </button>
      <span className="text-xs text-gray-500">{enabled ? 'ON' : 'OFF'}</span>
    </label>
  )
}
