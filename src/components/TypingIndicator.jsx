import React from 'react'

export default function TypingIndicator() {
  return (
    <div className="flex justify-start mb-4 animate-fade-in">
      <div className="w-8 h-8 rounded-full bg-sage-500 flex items-center justify-center text-white text-xs font-bold mr-2 mt-1 flex-shrink-0">
        M
      </div>
      <div className="bg-white border border-sage-100 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm flex items-center gap-1">
        <span className="w-2 h-2 bg-sage-400 rounded-full animate-bounce [animation-delay:0ms]" />
        <span className="w-2 h-2 bg-sage-400 rounded-full animate-bounce [animation-delay:150ms]" />
        <span className="w-2 h-2 bg-sage-400 rounded-full animate-bounce [animation-delay:300ms]" />
      </div>
    </div>
  )
}
