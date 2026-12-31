import { useCallback, useEffect, useRef, useState } from 'react'
import { detectPitch } from './pitch'

export function usePitchMonitor() {
  const [active, setActive] = useState(false)
  const [frequency, setFrequency] = useState<number | null>(null)
  const [sample, setSample] = useState(0)
  const [error, setError] = useState('')
  const streamRef = useRef<MediaStream | null>(null)
  const contextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const bufferRef = useRef<Float32Array<ArrayBuffer> | null>(null)
  const timerRef = useRef<number | null>(null)
  const activeRef = useRef(false)

  const stop = useCallback(() => {
    activeRef.current = false
    if (timerRef.current !== null) window.clearInterval(timerRef.current)
    timerRef.current = null
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    if (contextRef.current && contextRef.current.state !== 'closed') void contextRef.current.close()
    contextRef.current = null
    analyserRef.current = null
    bufferRef.current = null
    setActive(false)
    setFrequency(null)
  }, [])

  useEffect(() => () => stop(), [stop])

  const start = useCallback(async () => {
    if (activeRef.current) return
    setError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Ce navigateur ne donne pas accès au micro. Ouvre l’application en HTTPS dans un navigateur récent.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      })
      streamRef.current = stream
      if (!window.AudioContext) throw new Error('AudioContext unavailable')
      const context = new window.AudioContext()
      contextRef.current = context
      await context.resume()
      const source = context.createMediaStreamSource(stream)
      const analyser = context.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)
      analyserRef.current = analyser
      bufferRef.current = new Float32Array(analyser.fftSize)
      activeRef.current = true
      setActive(true)

      const update = () => {
        const currentAnalyser = analyserRef.current
        const buffer = bufferRef.current
        const currentContext = contextRef.current
        if (!activeRef.current || !currentAnalyser || !buffer || !currentContext) return
        currentAnalyser.getFloatTimeDomainData(buffer)
        setFrequency(detectPitch(buffer, currentContext.sampleRate))
        setSample(value => value + 1)
      }
      update()
      timerRef.current = window.setInterval(update, 120)
    } catch (reason) {
      stop()
      const name = reason instanceof Error ? reason.name : ''
      if (name === 'NotAllowedError') setError('Accès au micro refusé. Autorise-le dans les réglages du navigateur, puis réessaie.')
      else if (name === 'NotFoundError') setError('Aucun micro détecté sur cet appareil.')
      else setError('Impossible d’activer le micro. Vérifie qu’un micro est connecté et que l’application est ouverte en HTTPS.')
    }
  }, [stop])

  return { active, frequency, sample, error, start, stop }
}
