import React from 'react'

export default function SidebarChatList({ chats = [], activeId, onSelect }) {
  return (
    <div className="flex-1 overflow-y-auto space-y-1 pr-1">
      {chats.map(chat => (
        <button
          key={chat.id}
          onClick={() => onSelect(chat.id)}
          className={`w-full text-left px-3 py-2 rounded-2xl text-sm transition-all ${
            chat.id === activeId
              ? 'bg-sage-100 text-sage-800 border border-sage-200 shadow-sm'
              : 'text-gray-600 hover:bg-sage-50'
          }`}
        >
          {chat.title || 'Untitled chat'}
        </button>
      ))}
      {!chats.length && (
        <p className="text-xs text-gray-400">No chats yet</p>
      )}
    </div>
  )
}
