import React, { useState } from 'react'
import { auth, provider } from '../firebase/config'
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const doEmailLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      window.location.href = '/chat'
    } catch (err) {
      setError(err.message || 'Unable to login')
    } finally {
      setLoading(false)
    }
  }

  const doGoogle = async () => {
    setError('')
    setLoading(true)
    try {
      await signInWithPopup(auth, provider)
      window.location.href = '/chat'
    } catch (err) {
      setError(err.message || 'Google sign-in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F3EE] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-black/5 p-6 space-y-5">
        <div className="text-center space-y-1">
          <p className="font-['DM_Serif_Display'] text-2xl lowercase text-[#1a1f36]">mindsathi</p>
          <h1 className="text-xl font-semibold text-[#1a1f36]">Welcome back</h1>
          <p className="text-sm text-[#6b7280]">Log in to continue your chat with Sathi.</p>
        </div>

        <form className="space-y-3" onSubmit={doEmailLogin}>
          <div className="space-y-1">
            <label className="text-sm font-medium text-[#1a1f36]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:ring-2 focus:ring-[#1a1f36]"
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-[#1a1f36]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full rounded-xl border border-black/10 px-3 py-2 outline-none focus:ring-2 focus:ring-[#1a1f36]"
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1a1f36] text-white rounded-xl py-2.5 font-semibold shadow-sm hover:translate-y-[-1px] transition disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="flex items-center gap-2 text-sm text-[#6b7280]">
          <span className="flex-1 h-px bg-black/10" />
          or
          <span className="flex-1 h-px bg-black/10" />
        </div>

        <button
          onClick={doGoogle}
          disabled={loading}
          className="w-full border border-black/10 rounded-xl py-2.5 font-semibold text-[#1a1f36] bg-white hover:translate-y-[-1px] transition disabled:opacity-60"
        >
          Continue with Google
        </button>

        <p className="text-sm text-center text-[#6b7280]">
          No account? <a className="font-semibold text-[#1a1f36]" href="/signup">Create one</a>
        </p>
      </div>
    </div>
  )
}
