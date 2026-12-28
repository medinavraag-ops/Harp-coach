import { useCallback, useEffect, useRef, useState } from 'react'
import { BEND_TARGETS, bendProgress, frequencyToNote, getBendStatus } from '../lib/harmonica'
import { detectPitch } from '../lib/pitch'

export function BendTrainer() {
  const [targetId, setTargetId] = useState('bd-4-1')
  const [active, setActive] = useState(false)
  const [frequency, setFrequency] = useState<number | null>(null)
  const [error, setError] = useState('')
  const streamRef = useRef<MediaStream | null>(null)
  const contextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const bufferRef = useRef<Float32Array<ArrayBuffer> | null>(null)
  const timerRef = useRef<number | null>(null)
  const activeRef = useRef(false)
  const target = BEND_TARGETS.find(item => item.id === targetId) ?? BEND_TARGETS[0]
  const status = getBendStatus(frequency, target)
  const progress = bendProgress(frequency, target)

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

  const start = async () => {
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
  }

  return (
    <section className="tool-card bend-trainer">
      <div className="section-heading"><div><span className="eyebrow">Accordeur & entraînement micro</span><h3>Viser les différents bends</h3></div><span className="tool-icon" aria-hidden="true">🎯</span></div>
      <p>Choisis une cible, joue d’abord la note naturelle, puis descends vers le bend sans forcer le souffle.</p>
      <div className="bend-target-grid">
        <label className="field">
          <span>Bend à travailler</span>
          <select value={targetId} onChange={event => setTargetId(event.target.value)}>
            <optgroup label="Bends aspirés">
              {BEND_TARGETS.filter(item => item.direction === 'bd').map(item => <option key={item.id} value={item.id}>Trou {item.hole} · bend {item.semitones} · {item.targetNote}</option>)}
            </optgroup>
            <optgroup label="Bends soufflés">
              {BEND_TARGETS.filter(item => item.direction === 'bb').map(item => <option key={item.id} value={item.id}>Trou {item.hole} · bend {item.semitones} · {item.targetNote}</option>)}
            </optgroup>
          </select>
        </label>
        <div className="target-note"><span>Objectif</span><strong>{target.targetNote}</strong><small>{target.baseNote} → {target.targetNote} · −{target.semitones} demi-ton{target.semitones > 1 ? 's' : ''}</small></div>
      </div>

      <div className={`bend-status ${status.kind}`}>
        <strong>{status.label}</strong>
        {frequency !== null && status.cents !== null && <span>Écart à la cible : {status.cents >= 0 ? '+' : ''}{Math.round(status.cents)} cents</span>}
      </div>
      <div className="pitch-display"><strong>{frequency === null ? '—' : frequencyToNote(frequency)}</strong><span>{frequency === null ? 'En attente d’une note' : `${frequency.toFixed(1)} Hz`}</span></div>
      <div className="bend-gauge" aria-hidden="true">
        <span className="gauge-natural-zone" />
        <span className="gauge-target-zone" />
        {frequency !== null && <span className="gauge-marker" style={{ left: `${progress}%` }} />}
      </div>
      <div className="gauge-labels"><span>{target.baseNote}<small>naturelle</small></span><span>{target.targetNote}<small>bend</small></span></div>
      <button type="button" className={active ? 'button stop bend-micro-button' : 'button primary bend-micro-button'} aria-pressed={active} onClick={active ? stop : start}>
        {active ? '■ Arrêter le micro' : '🎤 Activer le micro'}
      </button>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="bend-help">
        <ol className="steps-list">
          <li>Pense « Eee → Ooh → Eee » : la langue recule pour descendre, puis revient.</li>
          <li>Commence par le Draw 4, puis explore les trous 2 et 3 et les bends soufflés.</li>
          <li>Si la note ne descend pas, repositionne la langue au lieu d’aspirer ou de souffler plus fort.</li>
        </ol>
        <p className="info-note">Le micro mesure la hauteur et t’aide à viser la note. Il ne règle pas physiquement les languettes de l’harmonica. Une connexion HTTPS et ton autorisation sont nécessaires.</p>
      </div>
    </section>
  )
}
