import { useState, useEffect, useRef, useCallback } from 'react'

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition || null

// Pick the best available voice for Sathi
function pickSathiVoice() {
  const voices = window.speechSynthesis.getVoices()
  // Priority: warm female English voices
  const preferred = [
    'Samantha', 'Karen', 'Moira', 'Tessa',  // macOS/iOS
    'Microsoft Zira', 'Microsoft Jenny',      // Windows
    'Google UK English Female',               // Chrome
    'Google US English',
  ]
  for (const name of preferred) {
    const match = voices.find(v => v.name.includes(name))
    if (match) return match
  }
  // Fallback: any English female voice
  return (
    voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('female')) ||
    voices.find(v => v.lang.startsWith('en')) ||
    voices[0] ||
    null
  )
}

export function useVoice({ onTranscript, onSpeakStart, onSpeakEnd }) {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isSupported] = useState(!!SpeechRecognition)
  const [interim, setInterim] = useState('')         // live partial transcript
  const [error, setError] = useState(null)

  const recognitionRef = useRef(null)
  const shouldRestartRef = useRef(false)

  // ── Speech Recognition setup ──────────────────────────────────────────────
  useEffect(() => {
    if (!SpeechRecognition) return

    const rec = new SpeechRecognition()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-US'
    rec.maxAlternatives = 1

    rec.onresult = (e) => {
      let interimText = ''
      let finalText = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) finalText += t
        else interimText += t
      }
      setInterim(interimText)
      if (finalText.trim()) {
        setInterim('')
        onTranscript?.(finalText.trim())
      }
    }

    rec.onerror = (e) => {
      if (e.error === 'no-speech') return   // silent — user just paused
      if (e.error === 'aborted') return     // we stopped it intentionally
      setError(`Voice error: ${e.error}`)
      setIsListening(false)
    }

    rec.onend = () => {
      if (shouldRestartRef.current) {
        // Auto-restart for continuous listening
        try { rec.start() } catch {}
      } else {
        setIsListening(false)
        setInterim('')
      }
    }

    recognitionRef.current = rec
    return () => {
      shouldRestartRef.current = false
      try { rec.stop() } catch {}
    }
  }, [onTranscript])

  const startListening = useCallback(() => {
    if (!recognitionRef.current || isListening) return
    setError(null)
    shouldRestartRef.current = true
    setIsListening(true)
    try { recognitionRef.current.start() } catch {}
  }, [isListening])

  const stopListening = useCallback(() => {
    shouldRestartRef.current = false
    setIsListening(false)
    setInterim('')
    try { recognitionRef.current?.stop() } catch {}
  }, [])

  const toggleListening = useCallback(() => {
    isListening ? stopListening() : startListening()
  }, [isListening, startListening, stopListening])

  // ── Speech Synthesis ──────────────────────────────────────────────────────
  const speak = useCallback((text) => {
    if (!text || !window.speechSynthesis) return

    // Stop any current speech
    window.speechSynthesis.cancel()

    // Strip markdown symbols before speaking
    const clean = text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/\n+/g, ' ')
      .trim()

    const utter = new SpeechSynthesisUtterance(clean)
    utter.rate  = 0.92   // slightly slower — warm, unhurried
    utter.pitch = 1.05   // slightly warmer
    utter.volume = 1

    // Assign voice (may need to wait for voices to load)
    const assignVoice = () => {
      const voice = pickSathiVoice()
      if (voice) utter.voice = voice
    }

    if (window.speechSynthesis.getVoices().length) {
      assignVoice()
    } else {
      window.speechSynthesis.onvoiceschanged = assignVoice
    }

    utter.onstart = () => {
      setIsSpeaking(true)
      onSpeakStart?.()
      // Pause mic while Sathi speaks to avoid feedback
      stopListening()
    }

    utter.onend = () => {
      setIsSpeaking(false)
      onSpeakEnd?.()
    }

    utter.onerror = () => {
      setIsSpeaking(false)
    }

    // Chrome bug: synthesis can silently hang — watchdog
    window.speechSynthesis.speak(utter)
    const watchdog = setTimeout(() => {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel()
        setIsSpeaking(false)
      }
    }, 30000)
    utter.onend = () => {
      clearTimeout(watchdog)
      setIsSpeaking(false)
      onSpeakEnd?.()
    }
  }, [stopListening, onSpeakStart, onSpeakEnd])

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }, [])

  return {
    isListening,
    isSpeaking,
    isSupported,
    interim,          // partial live transcript to show in UI
    error,
    startListening,
    stopListening,
    toggleListening,
    speak,
    stopSpeaking,
  }
}