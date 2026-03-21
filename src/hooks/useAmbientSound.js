import { useState, useRef, useCallback } from 'react'

export function useAmbientSound() {
  const [currentSound, setCurrentSoundState] = useState(null)
  const [volume, setVolumeState] = useState(0.4)
  const [isPlaying, setIsPlaying] = useState(false)
  const ctxRef = useRef(null)
  const nodesRef = useRef([])

  const stopAll = useCallback(() => {
    nodesRef.current.forEach(node => {
      if (!node) return
      if (node.intervalId) {
        clearInterval(node.intervalId)
        return
      }
      try { node.stop?.() } catch {}
      try { node.disconnect?.() } catch {}
    })
    nodesRef.current = []
    if (ctxRef.current) {
      try { ctxRef.current.close() } catch {}
      ctxRef.current = null
    }
    setIsPlaying(false)
  }, [])

  const createNoiseBuffer = (ctx) => {
    const bufferSize = ctx.sampleRate * 4
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
    return buffer
  }

  const playRain = useCallback((ctx, masterGain) => {
    const noiseBuffer = createNoiseBuffer(ctx)

    const noise1 = ctx.createBufferSource()
    noise1.buffer = noiseBuffer
    noise1.loop = true
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 400
    bp.Q.value = 0.6
    noise1.connect(bp).connect(masterGain)
    noise1.start()

    const noise2 = ctx.createBufferSource()
    noise2.buffer = noiseBuffer
    noise2.loop = true
    const shelf = ctx.createBiquadFilter()
    shelf.type = 'highshelf'
    shelf.frequency.value = 1000
    shelf.gain.value = -8
    noise2.connect(shelf).connect(masterGain)
    noise2.start()

    nodesRef.current.push(noise1, noise2)
  }, [])

  const playForest = useCallback((ctx, masterGain) => {
    const rumbleOsc = ctx.createOscillator()
    rumbleOsc.type = 'sine'
    rumbleOsc.frequency.value = 60
    const rumbleGain = ctx.createGain()
    rumbleGain.gain.value = 0.02
    rumbleOsc.connect(rumbleGain).connect(masterGain)
    rumbleOsc.start()

    const midOsc = ctx.createOscillator()
    midOsc.type = 'sine'
    midOsc.frequency.value = 90
    const midGain = ctx.createGain()
    midGain.gain.value = 0.015
    midOsc.connect(midGain).connect(masterGain)
    midOsc.start()

    // LFO for gentle swell
    const lfo = ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 0.15
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.006
    lfo.connect(lfoGain)
    lfoGain.connect(rumbleGain.gain)
    lfoGain.connect(midGain.gain)
    lfo.start()

    // Occasional chirps
    const chirpInterval = setInterval(() => {
      const chirpOsc = ctx.createOscillator()
      chirpOsc.type = 'sine'
      chirpOsc.frequency.value = 2400
      const chirpGain = ctx.createGain()
      chirpGain.gain.setValueAtTime(0.02, ctx.currentTime)
      chirpGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08)
      chirpOsc.connect(chirpGain).connect(masterGain)
      chirpOsc.start(ctx.currentTime)
      chirpOsc.stop(ctx.currentTime + 0.1)
    }, 3000 + Math.random() * 5000)

    nodesRef.current.push(rumbleOsc, midOsc, lfo, { intervalId: chirpInterval })
  }, [])

  const playWhiteNoise = useCallback((ctx, masterGain) => {
    const noiseBuffer = createNoiseBuffer(ctx)
    const noise = ctx.createBufferSource()
    noise.buffer = noiseBuffer
    noise.loop = true
    noise.connect(masterGain)
    noise.start()
    nodesRef.current.push(noise)
  }, [])

  const setSound = useCallback((soundKey) => {
    stopAll()

    if (!soundKey) {
      setCurrentSoundState(null)
      return
    }

    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    ctxRef.current = ctx

    const masterGain = ctx.createGain()
    masterGain.connect(ctx.destination)
    masterGain.gain.setValueAtTime(0, ctx.currentTime)
    masterGain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 2)

    if (soundKey === 'rain') playRain(ctx, masterGain)
    if (soundKey === 'forest') playForest(ctx, masterGain)
    if (soundKey === 'whitenoise') playWhiteNoise(ctx, masterGain)

    nodesRef.current.push({ gainNode: masterGain })
    setCurrentSoundState(soundKey)
    setIsPlaying(true)
  }, [volume, stopAll, playRain, playForest, playWhiteNoise])

  const setVolume = useCallback((newVolume) => {
    setVolumeState(newVolume)
    const master = nodesRef.current.find(n => n?.gainNode)
    if (master?.gainNode && ctxRef.current) {
      master.gainNode.gain.linearRampToValueAtTime(
        newVolume,
        ctxRef.current.currentTime + 0.1
      )
    }
  }, [])

  const toggle = useCallback(() => {
    if (isPlaying) {
      stopAll()
      setCurrentSoundState(null)
    }
  }, [isPlaying, stopAll])

  return { currentSound, setSound, volume, setVolume, isPlaying, toggle }
}
