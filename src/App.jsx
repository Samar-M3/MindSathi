import React, { useState, useEffect, useMemo } from 'react'
import ChatBox from './components/ChatBox'
import Sidebar from './components/Sidebar'
import SidebarChatList from './components/SidebarChatList'
import TopBar from './components/TopBar'
import SessionSummaryCard from './components/SessionSummaryCard'
import DailyCheckIn from './components/DailyCheckIn'
import DarkModeToggle from './components/DarkModeToggle'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import { useChat } from './hooks/useChat'
import { fetchHistory } from './services/api'
import { auth, provider } from './firebase/config'
import { signInWithPopup, signOut } from 'firebase/auth'

// ── Icons ────────────────────────────────────────────────────────────────────
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)

const GoogleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
)

const SignOutIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
)

const HeartIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
)

// ── Router ───────────────────────────────────────────────────────────────────
function useRoute() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const handler = () => setPath(window.location.pathname)
    window.addEventListener('popstate', handler)
    return () => window.removeEventListener('popstate', handler)
  }, [])
  return path
}

// ── ChatShell ────────────────────────────────────────────────────────────────
function ChatShell() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')
  const [sidebarOpen, setSidebarOpen] = useState(false) // mobile sidebar
  const [chatId, setChatId] = useState(() => localStorage.getItem('activeChat') || 'default')
  const [chatList, setChatList] = useState(() => {
    try {
      const saved = localStorage.getItem('chatList')
      return saved ? JSON.parse(saved) : [{ id: 'default', title: 'New chat' }]
    } catch { return [{ id: 'default', title: 'New chat' }] }
  })
  const [summaryData, setSummaryData] = useState(null)
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [showCheckIn, setShowCheckIn] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)

  const apiBase = import.meta.env.VITE_API_URL || ''

  const { messages, sources, isLoading, error, sendUserMessage, clearChat, isAnon } = useChat(
    user?.uid || 'anonymous',
    chatId
  )

  // Auth listener
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(u => {
      setUser(u)
      setAuthLoading(false)
    })
    return () => unsub()
  }, [])

  // Dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  // Persist active chat
  useEffect(() => {
    localStorage.setItem('activeChat', chatId)
  }, [chatId])

  // Persist chat list
  useEffect(() => {
    localStorage.setItem('chatList', JSON.stringify(chatList))
  }, [chatList])

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    const lastCheckIn = localStorage.getItem('lastCheckIn')
    if (lastCheckIn !== today) {
      setShowCheckIn(true)
    }
  }, [])

  useEffect(() => {
    const loadHistory = async () => {
      if (isAnon) return
      setHistoryLoading(true)
      try {
        const uid = user?.uid || 'anonymous'
        const data = await fetchHistory(uid)
        if (data?.chats?.length) {
          setChatList(data.chats.map(c => ({ id: c.id, title: c.title || 'Chat' })))
          if (!chatId || !data.chats.find(c => c.id === chatId)) {
            setChatId(data.chats[0].id)
          }
        }
      } catch (err) {
        console.error('History list load failed', err)
      } finally {
        setHistoryLoading(false)
      }
    }
    loadHistory()
  }, [user, isAnon])

  const handleSignIn = async () => {
    try { await signInWithPopup(auth, provider) }
    catch (err) { console.error(err) }
  }

  const handleSignOut = async () => {
    await signOut(auth)
  }

  const handleNewChat = () => {
    const id = `chat-${Date.now()}`
    const title = `Chat ${chatList.length + 1}`
    setChatList(prev => [{ id, title }, ...prev])
    setChatId(id)
    clearChat()
    setSidebarOpen(false)
  }

  const handleSelectChat = (id) => {
    setChatId(id)
    setSidebarOpen(false)
  }

  const handleDeleteChat = (id) => {
    setChatList(prev => prev.filter(c => c.id !== id))
    if (chatId === id) {
      const remaining = chatList.filter(c => c.id !== id)
      if (remaining.length > 0) setChatId(remaining[0].id)
      else handleNewChat()
    }
  }

  const handleEndSession = async () => {
    if (!messages || messages.length < 4 || summaryLoading) return
    setSummaryLoading(true)
    try {
      const res = await fetch(`${apiBase}/api/session/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: user?.uid || 'anonymous',
          messages,
          sessionId: chatId,
        }),
      })
      const data = await res.json()
      setSummaryData(data)
    } catch (e) {
      console.error('Summary failed:', e)
    } finally {
      setSummaryLoading(false)
    }
  }

  const activeChatTitle = useMemo(() => {
    return chatList.find(c => c.id === chatId)?.title || 'MindSathi'
  }, [chatList, chatId])

  const canSummarize = (messages?.length || 0) >= 4

  // Token colors
  const t = {
    pageBg:      dark ? '#0a0d14'          : '#F0EDE8',
    panelBg:     dark ? '#12151e'          : '#ffffff',
    sidebarBg:   dark ? '#0f1219'          : '#faf9f6',
    border:      dark ? 'rgba(255,255,255,0.06)' : 'rgba(26,31,54,0.07)',
    text:        dark ? '#e8eaf2'          : '#1a1f36',
    textMuted:   dark ? '#5a637d'          : '#9aa0b8',
    textSec:     dark ? '#8892aa'          : '#6b7280',
    accent:      '#4a7c6b',
    accentDark:  '#3a6358',
    accentLight: dark ? 'rgba(74,124,107,0.18)' : 'rgba(74,124,107,0.1)',
    accentBorder:dark ? 'rgba(74,124,107,0.35)' : 'rgba(74,124,107,0.2)',
    chipBg:      dark ? '#1a1d2a'          : '#f4f3ef',
    chipHover:   dark ? '#1e2233'          : '#eceae4',
    activeChat:  dark ? 'rgba(74,124,107,0.15)' : 'rgba(74,124,107,0.08)',
    danger:      dark ? '#f87171'          : '#e05555',
    userBadgeBg: dark ? 'rgba(74,124,107,0.12)' : 'rgba(74,124,107,0.07)',
  }

  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display:ital@0;1&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'DM Sans', sans-serif; }
    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(120,120,140,0.18); border-radius: 3px; }
    @keyframes fadeIn { from{opacity:0} to{opacity:1} }
    @keyframes slideInLeft { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
    @keyframes slideInRight { from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:translateX(0)} }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
    .nav-btn { transition: all 0.18s ease; }
    .nav-btn:hover { background: ${t.chipHover} !important; }
    .chat-item { transition: all 0.18s ease; cursor: pointer; }
    .chat-item:hover { background: ${t.chipHover} !important; }
    .new-chat-btn:hover { background: ${t.accentDark} !important; transform: translateY(-1px); }
    .new-chat-btn { transition: all 0.2s ease; }
    .sign-btn:hover { opacity: 0.88; transform: translateY(-1px); }
    .sign-btn { transition: all 0.2s ease; }
    .mobile-overlay { display: none; }
    @media (max-width: 1023px) {
      .left-sidebar { 
        position: fixed !important; left: 0; top: 0; height: 100vh; z-index: 100;
        transform: translateX(-100%); transition: transform 0.3s ease;
        width: 280px !important;
      }
      .left-sidebar.open { transform: translateX(0); }
      .mobile-overlay { display: block; }
      .right-panel { display: none !important; }
    }
  `

  if (authLoading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: t.pageBg }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#1a1f36', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HeartIcon style={{ color: '#fff' }} />
          </div>
          <p style={{ fontSize: 13, color: t.textMuted, fontFamily: "'DM Sans', sans-serif" }}>Loading MindSathi…</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', height: '100vh', background: t.pageBg, fontFamily: "'DM Sans', sans-serif", overflow: 'hidden' }}>
      <style>{styles}</style>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 99, backdropFilter: 'blur(2px)' }}
        />
      )}

      <div style={{
        maxWidth: 1400,
        margin: '0 auto',
        height: '100vh',
        display: 'grid',
        gridTemplateColumns: '268px 1fr 300px',
        gap: 12,
        padding: 12,
      }}>

        {/* ── LEFT SIDEBAR ──────────────────────────────────────── */}
        <aside
          className={`left-sidebar ${sidebarOpen ? 'open' : ''}`}
          style={{
            background: t.sidebarBg,
            border: `1px solid ${t.border}`,
            borderRadius: 20,
            display: 'flex',
            flexDirection: 'column',
            padding: '18px 14px',
            gap: 12,
            overflow: 'hidden',
            animation: 'slideInLeft 0.4s ease both',
          }}
        >
          {/* Brand */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px', marginBottom: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 12,
                background: '#1a1f36',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff',
              }}>
                <HeartIcon />
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: t.text, fontFamily: "'DM Serif Display', serif" }}>mindsathi</p>
                <p style={{ fontSize: 11, color: t.textMuted }}>Your calm companion</p>
              </div>
            </div>
            <DarkModeToggle enabled={dark} onToggle={() => setDark(!dark)} />
          </div>

          {/* New chat */}
          <button
            className="new-chat-btn"
            onClick={handleNewChat}
            style={{
              width: '100%',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              background: t.accent,
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              padding: '11px 16px',
              fontSize: 13, fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
              boxShadow: '0 4px 12px rgba(74,124,107,0.3)',
            }}
          >
            <PlusIcon /> New conversation
          </button>

          {/* Divider */}
          <div style={{ height: 1, background: t.border, margin: '0 4px' }} />

          {/* Chat history label */}
          <p style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', color: t.textMuted, textTransform: 'uppercase', padding: '0 6px' }}>
            Recent
          </p>

          {/* Chat list */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {historyLoading && (
              <p style={{ fontSize: 12, color: t.textMuted, textAlign: 'center', padding: '8px 0' }}>Loading history…</p>
            )}
            {chatList.length === 0 ? (
              <p style={{ fontSize: 12, color: t.textMuted, textAlign: 'center', padding: '20px 0' }}>No conversations yet</p>
            ) : (
              chatList.map(chat => (
                <div
                  key={chat.id}
                  className="chat-item"
                  onClick={() => handleSelectChat(chat.id)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '9px 10px',
                    borderRadius: 10,
                    background: chatId === chat.id ? t.activeChat : 'transparent',
                    border: chatId === chat.id ? `1px solid ${t.accentBorder}` : '1px solid transparent',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={chatId === chat.id ? t.accent : t.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    <span style={{
                      fontSize: 13, fontWeight: chatId === chat.id ? 500 : 400,
                      color: chatId === chat.id ? t.text : t.textSec,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {chat.title}
                    </span>
                  </div>
                  {chatList.length > 1 && (
                    <button
                      onClick={e => { e.stopPropagation(); handleDeleteChat(chat.id) }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.textMuted, padding: 2, borderRadius: 4, flexShrink: 0, opacity: 0.6, transition: 'opacity 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                      onMouseLeave={e => e.currentTarget.style.opacity = '0.6'}
                      title="Delete chat"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: t.border, margin: '0 4px' }} />

          {/* Auth section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {user ? (
              <>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  background: t.userBadgeBg,
                  border: `1px solid ${t.accentBorder}`,
                  borderRadius: 12,
                  padding: '10px 12px',
                }}>
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: t.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
                      {(user.displayName || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 12, fontWeight: 500, color: t.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {user.displayName || 'You'}
                    </p>
                    <p style={{ fontSize: 10, color: t.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {user.email}
                    </p>
                  </div>
                </div>
                <button
                  className="sign-btn"
                  onClick={handleSignOut}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    width: '100%', padding: '9px 14px',
                    background: 'none', border: `1px solid ${t.border}`,
                    borderRadius: 10, cursor: 'pointer',
                    color: t.textSec, fontSize: 12, fontWeight: 500,
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  <SignOutIcon /> Sign out
                </button>
              </>
            ) : (
              <button
                className="sign-btn"
                onClick={handleSignIn}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  width: '100%', padding: '11px 16px',
                  background: '#fff', border: `1px solid ${t.border}`,
                  borderRadius: 12, cursor: 'pointer',
                  color: '#3c4043', fontSize: 13, fontWeight: 500,
                  fontFamily: "'DM Sans', sans-serif",
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                }}
              >
                <GoogleIcon /> Continue with Google
              </button>
            )}
          </div>
        </aside>

        {/* ── MAIN CHAT ─────────────────────────────────────────── */}
        <section style={{
          background: t.panelBg,
          border: `1px solid ${t.border}`,
          borderRadius: 20,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'fadeIn 0.35s ease both',
          boxShadow: dark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(26,31,54,0.08)',
        }}>
          <TopBar
            title={activeChatTitle}
            online
            onMenuOpen={() => setSidebarOpen(true)}
            onEndSession={handleEndSession}
            summaryLoading={summaryLoading}
            canEndSession={canSummarize}
            darkEnabled={dark}
          />
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <ChatBox
              messages={messages}
              isLoading={isLoading}
              error={error}
              onSend={(text) => sendUserMessage(text, { searchEnabled: true })}
              onClear={clearChat}
              sources={sources}
              dark={dark}
            />
          </div>
        </section>

        {/* ── RIGHT PANEL ───────────────────────────────────────── */}
        <aside
          className="right-panel"
          style={{
            background: t.sidebarBg,
            border: `1px solid ${t.border}`,
            borderRadius: 20,
            overflow: 'hidden',
            animation: 'slideInRight 0.4s ease both',
          }}
        >
          <Sidebar moodProps={{}} dark={dark} />
        </aside>
      </div>

      {summaryData && (
        <SessionSummaryCard
          summary={summaryData}
          onClose={() => setSummaryData(null)}
          dark={dark}
        />
      )}

      {showCheckIn && (
        <DailyCheckIn
          dark={dark}
          onComplete={() => {
            setShowCheckIn(false)
          }}
        />
      )}
    </div>
  )
}

// ── App router ───────────────────────────────────────────────────────────────
export default function App() {
  const path = useRoute()
  if (path.startsWith('/chat'))   return <ChatShell />
  if (path.startsWith('/login'))  return <Login />
  if (path.startsWith('/signup')) return <Signup />
  return <Landing />
}
