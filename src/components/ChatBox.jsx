import React, { useRef, useEffect, useState, useCallback } from 'react'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'
import SourcesList from './SourcesList'

const QUICK_PROMPTS = [
  { label: "Calm my mind", text: "How can I calm my mind before sleep?", icon: "🌙" },
  { label: "Morning routine", text: "Help me plan a gentle morning routine.", icon: "☀️" },
  { label: "I'm overwhelmed", text: "I'm feeling really overwhelmed right now.", icon: "🫧" },
  { label: "AI news", text: "What's new in AI today?", icon: "✦" },
]

const SendIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
)

const MicIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
    <line x1="12" y1="19" x2="12" y2="23"/>
    <line x1="8" y1="23" x2="16" y2="23"/>
  </svg>
)

const ClearIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
  </svg>
)

export default function ChatBox({
  messages,
  isLoading,
  error,
  onSend,
  sources,
  dark,
  onClear,
}) {
  const [input, setInput] = useState('')
  const [charCount, setCharCount] = useState(0)
  const [isFocused, setIsFocused] = useState(false)
  const [showScrollBtn, setShowScrollBtn] = useState(false)
  const [justSent, setJustSent] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const scrollContainerRef = useRef(null)
  const MAX_CHARS = 1000

  // Auto-scroll on new messages
  useEffect(() => {
    if (justSent || isLoading) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
      setJustSent(false)
    }
  }, [messages, isLoading])

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Show scroll-to-bottom button when scrolled up
  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current
    if (!el) return
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    setShowScrollBtn(distFromBottom > 200)
  }, [])

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSend = () => {
    const text = input.trim()
    if (!text || isLoading || text.length > MAX_CHARS) return
    setInput('')
    setCharCount(0)
    setJustSent(true)
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
    }
    onSend(text)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = (e) => {
    const val = e.target.value
    if (val.length <= MAX_CHARS) {
      setInput(val)
      setCharCount(val.length)
    }
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px'
  }

  const isOverLimit = charCount > MAX_CHARS * 0.9
  const isEmpty = !input.trim()

  // Theme tokens
  const t = {
    bg: dark ? '#0f1117' : '#F7F5F0',
    surface: dark ? '#1a1d27' : '#ffffff',
    surfaceAlt: dark ? '#1e2130' : '#f4f3ef',
    border: dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,31,54,0.08)',
    borderFocus: dark ? 'rgba(134,178,155,0.5)' : 'rgba(26,31,54,0.25)',
    text: dark ? '#e8eaf2' : '#1a1f36',
    textMuted: dark ? '#6b7a99' : '#9aa0b8',
    textSecondary: dark ? '#9aa3bf' : '#6b7280',
    accent: '#4a7c6b',
    accentLight: dark ? 'rgba(74,124,107,0.15)' : 'rgba(74,124,107,0.08)',
    accentBorder: 'rgba(74,124,107,0.3)',
    ring: dark ? 'rgba(74,124,107,0.2)' : 'rgba(74,124,107,0.15)',
    errorBg: dark ? 'rgba(220,80,80,0.1)' : '#fff1f1',
    errorBorder: dark ? 'rgba(220,80,80,0.3)' : '#fecaca',
    errorText: dark ? '#f87171' : '#b91c1c',
    scrollBtn: dark ? '#2a2f42' : '#ffffff',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: t.bg, fontFamily: "'DM Sans', sans-serif", position: 'relative' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display:ital@1&display=swap');
        .chat-scroll::-webkit-scrollbar { width: 4px; }
        .chat-scroll::-webkit-scrollbar-track { background: transparent; }
        .chat-scroll::-webkit-scrollbar-thumb { background: rgba(120,120,140,0.2); border-radius: 4px; }
        .chat-scroll::-webkit-scrollbar-thumb:hover { background: rgba(120,120,140,0.35); }
        @keyframes fadeSlideUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        @keyframes ripple { 0% { transform:scale(0.95); opacity:0.6; } 100% { transform:scale(1.6); opacity:0; } }
        .quick-chip { transition: all 0.2s ease; }
        .quick-chip:hover { transform: translateY(-2px); }
        .send-btn { transition: all 0.2s ease; }
        .send-btn:not(:disabled):hover { transform: scale(1.05); }
        .send-btn:not(:disabled):active { transform: scale(0.96); }
        .scroll-btn { transition: all 0.2s ease; }
        .scroll-btn:hover { transform: translateY(-2px); }
        .input-area { transition: border-color 0.2s ease, box-shadow 0.2s ease; }
        .clear-btn { transition: all 0.2s ease; opacity: 0.5; }
        .clear-btn:hover { opacity: 1; }
        .online-dot { animation: pulse 2.5s ease-in-out infinite; }
      `}</style>

      {/* ── Top bar ─────────────────────────────────────────────── */}
      <div style={{
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: `1px solid ${t.border}`,
        background: t.surface,
        backdropFilter: 'blur(12px)',
        gap: 12,
        flexShrink: 0,
      }}>
        {/* Sathi status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: '#1a1f36',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </div>
            <span className="online-dot" style={{
              position: 'absolute', bottom: 1, right: 1,
              width: 8, height: 8, borderRadius: '50%',
              background: '#4CAF82',
              border: `2px solid ${t.surface}`,
            }} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: t.text, lineHeight: 1.2 }}>Sathi</div>
            <div style={{ fontSize: 11, color: '#4CAF82', fontWeight: 500 }}>Here with you</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {onClear && messages.length > 1 && (
            <button
              className="clear-btn"
              onClick={onClear}
              title="Clear conversation"
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                background: 'none', border: `1px solid ${t.border}`,
                borderRadius: 8, padding: '5px 10px',
                cursor: 'pointer', color: t.textMuted, fontSize: 12,
              }}
            >
              <ClearIcon /> Clear
            </button>
          )}
        </div>
      </div>

      {/* ── Error banner ─────────────────────────────────────────── */}
      {error && (
        <div style={{
          margin: '8px 16px 0',
          padding: '8px 14px',
          background: t.errorBg,
          border: `1px solid ${t.errorBorder}`,
          borderRadius: 10,
          fontSize: 12,
          color: t.errorText,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          animation: 'fadeSlideUp 0.3s ease',
          flexShrink: 0,
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {error}
        </div>
      )}

      {/* ── Messages ─────────────────────────────────────────────── */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="chat-scroll"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px 20px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        {/* Empty state */}
        {messages.length <= 1 && !isLoading && (
          <div style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            padding: '40px 20px', textAlign: 'center',
            animation: 'fadeIn 0.6s ease',
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: dark ? 'rgba(74,124,107,0.15)' : 'rgba(74,124,107,0.1)',
              border: `1.5px solid ${t.accentBorder}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 16,
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </div>
            <p style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 22, color: t.text,
              fontStyle: 'italic', marginBottom: 8, lineHeight: 1.3,
            }}>
              "A safe space for heavy days."
            </p>
            <p style={{ fontSize: 13, color: t.textMuted, maxWidth: 300, lineHeight: 1.6 }}>
              Sathi is here — no judgment, no rush. Say whatever is on your mind.
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={msg.id}
            style={{ animation: `fadeSlideUp 0.35s ease ${Math.min(i * 0.03, 0.15)}s both` }}
          >
            <MessageBubble message={msg} />
          </div>
        ))}

        {isLoading && (
          <div style={{ animation: 'fadeSlideUp 0.3s ease' }}>
            <TypingIndicator />
          </div>
        )}
        <div ref={bottomRef} style={{ height: 1 }} />
      </div>

      {/* ── Sources ──────────────────────────────────────────────── */}
      {sources && sources.length > 0 && (
        <div style={{ padding: '0 20px 8px', animation: 'fadeSlideUp 0.3s ease', flexShrink: 0 }}>
          <SourcesList sources={sources} />
        </div>
      )}

      {/* ── Quick prompts ─────────────────────────────────────────── */}
      {messages.length <= 1 && (
        <div style={{
          padding: '4px 20px 12px',
          display: 'flex', flexWrap: 'wrap', gap: 8,
          flexShrink: 0,
          animation: 'fadeSlideUp 0.5s ease 0.2s both',
        }}>
          {QUICK_PROMPTS.map(p => (
            <button
              key={p.text}
              className="quick-chip"
              onClick={() => onSend(p.text)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: 12, fontWeight: 500,
                padding: '7px 13px',
                background: t.surface,
                border: `1px solid ${t.border}`,
                borderRadius: 50,
                color: t.textSecondary,
                cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif",
                boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
              }}
            >
              <span style={{ fontSize: 13 }}>{p.icon}</span>
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* ── Scroll to bottom btn ──────────────────────────────────── */}
      {showScrollBtn && (
        <button
          className="scroll-btn"
          onClick={scrollToBottom}
          style={{
            position: 'absolute',
            bottom: 110,
            right: 24,
            width: 36, height: 36,
            borderRadius: '50%',
            background: t.scrollBtn,
            border: `1px solid ${t.border}`,
            boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
            color: t.textSecondary,
            animation: 'fadeIn 0.2s ease',
            zIndex: 10,
          }}
          title="Scroll to latest"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
      )}

      {/* ── Input area ────────────────────────────────────────────── */}
      <div style={{
        padding: '8px 16px 16px',
        background: `linear-gradient(to top, ${t.bg} 85%, transparent)`,
        flexShrink: 0,
      }}>
        <div
          className="input-area"
          style={{
            display: 'flex', flexDirection: 'column',
            background: t.surface,
            border: `1.5px solid ${isFocused ? t.borderFocus : t.border}`,
            borderRadius: 18,
            boxShadow: isFocused
              ? `0 0 0 4px ${t.ring}, 0 4px 16px rgba(0,0,0,0.06)`
              : '0 2px 8px rgba(0,0,0,0.05)',
            overflow: 'hidden',
          }}
        >
          {/* Textarea row */}
          <div style={{ display: 'flex', alignItems: 'flex-end', padding: '12px 14px 8px', gap: 10 }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onInput={handleInput}
              onKeyDown={handleKey}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Share what's on your mind…"
              disabled={isLoading}
              rows={1}
              style={{
                flex: 1,
                fontSize: 14,
                lineHeight: 1.6,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                resize: 'none',
                color: t.text,
                fontFamily: "'DM Sans', sans-serif",
                minHeight: 38,
                maxHeight: 160,
                overflowY: 'auto',
                caretColor: t.accent,
              }}
            />
          </div>

          {/* Bottom action row */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '6px 12px 10px',
            borderTop: `1px solid ${t.border}`,
          }}>
            {/* Left: mic + char count */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                title="Voice input (coming soon)"
                style={{
                  width: 30, height: 30, borderRadius: '50%',
                  background: 'none',
                  border: `1px solid ${t.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'default',
                  color: t.textMuted,
                  opacity: 0.5,
                }}
              >
                <MicIcon />
              </button>

              {charCount > 0 && (
                <span style={{
                  fontSize: 11,
                  color: isOverLimit ? '#e05555' : t.textMuted,
                  fontVariantNumeric: 'tabular-nums',
                  transition: 'color 0.2s',
                }}>
                  {charCount}/{MAX_CHARS}
                </span>
              )}
            </div>

            {/* Right: hint + send */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 11, color: t.textMuted }}>
                ⏎ send · ⇧⏎ newline
              </span>
              <button
                className="send-btn"
                onClick={handleSend}
                disabled={isEmpty || isLoading || charCount > MAX_CHARS}
                title="Send message"
                style={{
                  width: 34, height: 34,
                  borderRadius: '50%',
                  background: isEmpty || isLoading ? (dark ? '#2a2f42' : '#e8e9ef') : '#1a1f36',
                  border: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: isEmpty || isLoading ? 'default' : 'pointer',
                  color: isEmpty || isLoading ? t.textMuted : '#ffffff',
                  flexShrink: 0,
                }}
              >
                {isLoading ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25"/>
                    <path d="M12 2a10 10 0 0 1 10 10" style={{ animation: 'spin 0.8s linear infinite' }}/>
                  </svg>
                ) : (
                  <SendIcon />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Privacy note */}
        <p style={{
          textAlign: 'center', fontSize: 11,
          color: t.textMuted, marginTop: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
        }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          End-to-end encrypted · Not a substitute for professional care
        </p>
      </div>
    </div>
  )
}
