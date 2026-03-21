import React, { useEffect, useState, useRef } from 'react'
import { auth } from '../firebase/config'

const features = [
  { title: 'Empathetic Active Listening', body: 'Trained to understand emotional nuance, validate your feelings, and offer a space where you are truly heard.' },
  { title: 'Grounding Techniques', body: 'When anxiety spikes, Sathi gently guides you through evidence-based breathing and grounding exercises.' },
  { title: 'Absolute Privacy', body: 'Your mind is a private place. Your conversations are locally processed or encrypted so only you have access.' },
]

function useInView(threshold = 0.15) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true) }, { threshold })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, inView]
}

function AnimateIn({ children, delay = 0, className = '' }) {
  const [ref, inView] = useInView()
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(20px)',
        transition: `opacity 0.6s ease ${delay}s, transform 0.6s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  )
}

export default function Landing() {
  const [scrolled, setScrolled] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => setIsLoggedIn(!!u))
    return () => unsub()
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleCTAClick = () => {
    if (isLoggedIn) {
      window.location.href = '/chat'
    } else {
      window.location.href = '/login'
    }
  }

  return (
    <div className="bg-[#F7F5F0] text-[#1a1f36] min-h-screen" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');
        .pill-btn { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .pill-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 22px rgba(26,31,54,0.15); }
        .feature-card { transition: transform 0.25s ease, box-shadow 0.25s ease; }
        .feature-card:hover { transform: translateY(-5px); box-shadow: 0 18px 40px rgba(26,31,54,0.12); }
      `}</style>

      {/* Banner */}
      <div className="bg-[#1a1f36] text-white text-sm px-4 py-2 flex items-center justify-center gap-2">
        🛡️ <span className="text-[#c9cfe8]">Your conversations are end-to-end encrypted and completely private.</span>
      </div>

      {/* Navbar */}
      <nav
        className="sticky top-0 z-20 px-6"
        style={{
          background: scrolled ? 'rgba(247,245,240,0.9)' : '#F7F5F0',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(26,31,54,0.07)' : '1px solid transparent',
          transition: 'background 0.3s, border-color 0.3s, backdrop-filter 0.3s',
        }}
      >
        <div className="max-w-6xl mx-auto h-16 flex items-center justify-between">
          <div className="font-['DM_Serif_Display'] text-xl lowercase">mindsathi</div>
          <div className="hidden md:flex items-center gap-7 text-sm text-[#6b7280]">
            <a href="#how" className="hover:text-[#1a1f36]">How it works</a>
            <a href="#science" className="hover:text-[#1a1f36]">The Science</a>
            <a href="#privacy" className="hover:text-[#1a1f36]">Privacy</a>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <button className="text-[#6b7280] font-semibold" onClick={handleCTAClick}>Sign in</button>
            <button
              className="pill-btn bg-[#1a1f36] text-white px-4 py-2 rounded-full font-semibold shadow-sm"
              onClick={handleCTAClick}
            >
              Talk to Sathi
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="max-w-6xl mx-auto px-4 py-16 md:py-24 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-black/10 bg-white shadow-sm animate-[float_4s_ease-in-out_infinite]">
          🤖✨ <span className="text-sm text-[#6b7280]">Available 24/7 for you</span>
        </div>
        <h1 className="font-['DM_Serif_Display'] text-[44px] md:text-[72px] leading-tight">
          A safe space for<br /><span className="text-[#6b7280]">heavy days.</span>
        </h1>
        <p className="max-w-3xl mx-auto text-lg text-[#6b7280]">
          MindSathi is your empathetic AI companion. Here to listen without judgment, help you untangle your thoughts,
          and find moments of calm when things feel overwhelming.
        </p>
        <button
          className="pill-btn bg-[#1a1f36] text-white px-6 py-3 rounded-full font-semibold shadow-md"
          onClick={handleCTAClick}
        >
          Start a conversation →
        </button>
      </header>

      {/* Features */}
      <section id="how" className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((f, i) => (
            <AnimateIn key={f.title} delay={i * 0.08}>
              <div className="feature-card bg-white rounded-2xl p-5 shadow-lg border border-black/5">
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-[#6b7280]">{f.body}</p>
              </div>
            </AnimateIn>
          ))}
        </div>
      </section>

      {/* Chat demo */}
      <section id="science" className="max-w-5xl mx-auto px-4 pb-16">
        <AnimateIn>
          <div className="bg-white rounded-3xl shadow-2xl border border-black/5 p-6 space-y-4">
            <div className="bg-[#eceff3] text-[#1a1f36] rounded-2xl p-4 w-full md:w-3/4 ml-auto shadow-sm">
              I just feel so exhausted today. Nothing specific happened, but the weight of everything is just a lot right now.
            </div>
            <div className="text-[11px] tracking-[0.12em] text-[#6b7280]">MINDSATHI</div>
            <div className="bg-white border border-black/5 rounded-2xl p-4 shadow-sm w-full md:w-4/5">
              I hear you perfectly. Sometimes the weight settles in without a clear reason, and that type of exhaustion is so valid.
              You don't have to fix it or figure it out right this second. Let's just sit with it together for a moment. I'm right here.
              <br /><br />
              Would you like to try a gentle breathing exercise, or would you prefer to just keep venting?
            </div>
            <div className="flex items-center gap-2 bg-[#f7f8fb] border border-black/5 rounded-xl px-3 py-2">
              ✏️
              <input
                type="text"
                placeholder="Type your thoughts..."
                className="flex-1 border-none outline-none bg-transparent text-sm"
              />
              <button className="bg-[#1a1f36] text-white rounded-lg px-3 py-2 text-sm" onClick={handleCTAClick}>Send</button>
            </div>
          </div>
        </AnimateIn>
      </section>

      {/* Closing */}
      <section className="max-w-5xl mx-auto px-4 pb-16 text-center">
        <h2 className="font-['DM_Serif_Display'] text-4xl md:text-5xl mb-3">You don't have to carry it alone.</h2>
        <p className="text-[#6b7280] max-w-2xl mx-auto mb-4">
          Whenever you are ready, MindSathi is here. No appointments, no waiting rooms. Just a quiet place to speak your mind.
        </p>
        <button
          className="pill-btn bg-[#1a1f36] text-white px-6 py-3 rounded-full font-semibold shadow-md"
          onClick={handleCTAClick}
        >
          Begin a session now
        </button>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/5 px-4 py-4 text-sm text-[#6b7280] flex flex-wrap gap-3 justify-between max-w-6xl mx-auto">
        <div>mindsathi © {new Date().getFullYear()}</div>
        <div className="flex gap-3">
          <a href="#privacy">Privacy Policy</a>
          <a href="#privacy">Terms</a>
        </div>
      </footer>
    </div>
  )
}
