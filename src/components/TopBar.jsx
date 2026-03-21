import React from 'react'

const MenuIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6"  x2="21" y2="6"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
)

const ShieldIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
)

const HeartIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
)

export default function TopBar({
  title,
  online = false,
  onMenuOpen,
  onEndSession,
  summaryLoading = false,
  canEndSession = true,
  darkEnabled = false,
}) {
  const dark = darkEnabled
  const endDisabled = summaryLoading || !canEndSession

  const t = {
    bg:         dark ? '#12151e'                   : '#ffffff',
    border:     dark ? 'rgba(255,255,255,0.06)'    : 'rgba(26,31,54,0.07)',
    text:       dark ? '#e8eaf2'                   : '#1a1f36',
    textMuted:  dark ? '#5a637d'                   : '#9aa0b8',
    textSec:    dark ? '#8892aa'                   : '#6b7280',
    pillBg:     dark ? 'rgba(74,124,107,0.12)'     : 'rgba(74,124,107,0.07)',
    pillBorder: dark ? 'rgba(74,124,107,0.3)'      : 'rgba(74,124,107,0.18)',
    pillText:   dark ? '#6ec49a'                   : '#3a6358',
    menuBg:     dark ? 'rgba(255,255,255,0.05)'    : 'rgba(26,31,54,0.04)',
    menuHover:  dark ? 'rgba(255,255,255,0.08)'    : 'rgba(26,31,54,0.07)',
  }

  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 20px',
      background: t.bg,
      borderBottom: `1px solid ${t.border}`,
      position: 'sticky',
      top: 0,
      zIndex: 20,
      gap: 12,
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <style>{`
        @keyframes onlinePulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(74,207,130,0.4); }
          50%      { box-shadow: 0 0 0 4px rgba(74,207,130,0); }
        }
        .topbar-menu-btn {
          transition: background 0.15s ease;
        }
        .topbar-menu-btn:hover {
          background: ${t.menuHover} !important;
        }
      `}</style>

      {/* Left — hamburger (mobile) + identity */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        {/* Mobile menu button */}
        {onMenuOpen && (
          <button
            className="topbar-menu-btn"
            onClick={onMenuOpen}
            title="Open sidebar"
            style={{
              display: 'none', // shown via media query override below
              width: 34, height: 34,
              borderRadius: 10,
              background: t.menuBg,
              border: `1px solid ${t.border}`,
              alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              color: t.textSec,
              flexShrink: 0,
            }}
            // Use inline style override hack since we can't use Tailwind here
            ref={el => {
              if (el) {
                const mq = window.matchMedia('(max-width: 1023px)')
                const apply = () => el.style.display = mq.matches ? 'flex' : 'none'
                apply()
                mq.addEventListener('change', apply)
              }
            }}
          >
            <MenuIcon />
          </button>
        )}

        {/* Sathi avatar + title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div style={{
            width: 36, height: 36,
            borderRadius: 12,
            background: '#1a1f36',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <HeartIcon />
          </div>

          <div style={{ minWidth: 0 }}>
            <h1 style={{
              fontSize: 15,
              fontWeight: 600,
              color: t.text,
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              fontFamily: "'DM Sans', sans-serif",
              letterSpacing: '-0.2px',
            }}>
              {title || 'MindSathi'}
            </h1>
            <p style={{
              fontSize: 11,
              color: t.textMuted,
              lineHeight: 1.2,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}>
              <ShieldIcon />
              End-to-end encrypted
            </p>
          </div>
        </div>
      </div>

      {/* Right — online pill + dark toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        {online && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: t.pillBg,
            border: `1px solid ${t.pillBorder}`,
            borderRadius: 50,
            padding: '5px 12px',
            fontSize: 12,
            fontWeight: 500,
            color: t.pillText,
          }}>
            <span style={{
              width: 7, height: 7,
              borderRadius: '50%',
              background: '#4CCF82',
              display: 'inline-block',
              animation: 'onlinePulse 2.5s ease-in-out infinite',
            }} />
            Sathi is here
          </div>
        )}

        {onEndSession && (
          <button
            onClick={onEndSession}
            disabled={endDisabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 50,
              background: 'none',
              border: `1px solid ${dark ? 'rgba(255,255,255,0.1)' : 'rgba(26,31,54,0.12)'}`,
              color: dark ? '#8892aa' : '#6b7280',
              fontSize: 12,
              fontWeight: 500,
              cursor: endDisabled ? 'not-allowed' : (summaryLoading ? 'wait' : 'pointer'),
              fontFamily: "'DM Sans', sans-serif",
              transition: 'all 0.2s ease',
              opacity: endDisabled ? 0.6 : 1,
            }}
            title={!canEndSession ? 'Share at least 4 messages to end the session' : undefined}
          >
            {summaryLoading ? 'Summarizing...' : '✦ End session'}
          </button>
        )}

      </div>
    </header>
  )
}
