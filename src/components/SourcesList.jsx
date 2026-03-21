import React from 'react'

export default function SourcesList({ sources = [] }) {
  if (!sources.length) return null
  return (
    <div className="mt-3 bg-white border border-sage-100 rounded-2xl p-3 shadow-sm">
      <p className="text-xs font-semibold text-sage-700 mb-2">Sources</p>
      <ul className="space-y-2 text-xs">
        {sources.map((s, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="text-sage-500 font-semibold">[{idx + 1}]</span>
            <a
              href={s.link}
              target="_blank"
              rel="noreferrer"
              className="text-sage-800 hover:underline"
            >
              {s.title || s.link}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
