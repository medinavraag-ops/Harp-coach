import { useCallback, useEffect, useId, useRef, useState } from 'react'

interface MetronomeProps {
  initialBpm?: number
  onBpmChange?: (bpm: number) => void
  compact?: boolean
  header?: boolean
  title?: string
}

function clampBpm(value: number): number {
  if (!Number.isFinite(value)) return 80
  return Math.min(240, Math.max(30, Math.round(value)))
}

export function Metronome({ initialBpm = 80, onBpmChange, compact = false, header = false, title = 'Métronome' }: MetronomeProps) {
  const [bpm, setBpm] = useState(() => clampBpm(initialBpm))
  const [beats, setBeats] = useState(4)
  const [playing, setPlaying] = useState(false)
  const [currentBeat, setCurrentBeat] = useState(-1)
  const [error, setError] = useState('')
  const tempoId = useId()
  const contextRef = useRef<AudioContext | null>(null)
  const timerRef = useRef<number | null>(null)
  const uiTimersRef = useRef<number[]>([])
  const nextNoteRef = useRef(0)
  const stepRef = useRef(0)
  const bpmRef = useRef(bpm)
  const beatsRef = useRef(beats)
  const playingRef = useRef(false)

  useEffect(() => { bpmRef.current = bpm }, [bpm])
  useEffect(() => { beatsRef.current = beats }, [beats])
  useEffect(() => { setBpm(clampBpm(initialBpm)) }, [initialBpm])

  const changeBpm = (value: number) => {
    const next = clampBpm(value)
    setBpm(next)
    onBpmChange?.(next)
  }

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current)
    timerRef.current = null
    uiTimersRef.current.forEach(timer => window.clearTimeout(timer))
    uiTimersRef.current = []
  }, [])

  const stop = useCallback(() => {
    playingRef.current = false
    clearTimers()
    setPlaying(false)
    setCurrentBeat(-1)
    if (contextRef.current?.state === 'running') void contextRef.current.suspend()
  }, [clearTimers])

  useEffect(() => () => {
    playingRef.current = false
    clearTimers()
    if (contextRef.current) void contextRef.current.close()
  }, [clearTimers])

  const click = (context: AudioContext, time: number, accent: boolean) => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.value = accent ? 1500 : 850
    oscillator.connect(gain)
    gain.connect(context.destination)
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.28, time + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055)
    oscillator.start(time)
    oscillator.stop(time + 0.06)
  }

  const start = async () => {
    if (playingRef.current) return
    setError('')
    try {
      if (!window.AudioContext) throw new Error('Le métronome audio n’est pas pris en charge par ce navigateur.')
      const context = contextRef.current ?? new window.AudioContext()
      contextRef.current = context
      await context.resume()
      nextNoteRef.current = context.currentTime + 0.06
      stepRef.current = 0
      playingRef.current = true
      setPlaying(true)

      const scheduler = () => {
        if (!playingRef.current || !contextRef.current) return
        while (nextNoteRef.current < context.currentTime + 0.12) {
          const beat = stepRef.current % beatsRef.current
          const time = nextNoteRef.current
          click(context, time, beat === 0)
          const delay = Math.max(0, (time - context.currentTime) * 1000)
          const uiTimer = window.setTimeout(() => {
            if (playingRef.current) setCurrentBeat(beat)
            uiTimersRef.current = uiTimersRef.current.filter(timer => timer !== uiTimer)
          }, delay)
          uiTimersRef.current.push(uiTimer)
          nextNoteRef.current += 60 / bpmRef.current
          stepRef.current += 1
        }
      }

      scheduler()
      timerRef.current = window.setInterval(scheduler, 25)
    } catch (reason) {
      stop()
      setError(reason instanceof Error ? reason.message : 'Impossible de démarrer le métronome.')
    }
  }

  const beatLights = (
    <div className="beat-lights" aria-label={playing ? `Temps ${currentBeat + 1} sur ${beats}` : 'Métronome arrêté'}>
      {Array.from({ length: beats }, (_, index) => (
        <span key={index} className={currentBeat === index ? 'beat-light active' : 'beat-light'} />
      ))}
    </div>
  )

  if (header) {
    return (
      <section className="header-metronome" aria-label={title} title={title}>
        <div className="header-metronome-controls">
          <button
            type="button"
            className={playing ? 'header-metronome-button header-metronome-play active' : 'header-metronome-button header-metronome-play'}
            aria-label={playing ? 'Arrêter le métronome' : 'Démarrer le métronome'}
            onClick={playing ? stop : start}
          >
            {playing ? '■' : '▶'}
          </button>
          <button type="button" className="header-metronome-button header-metronome-step" onClick={() => changeBpm(bpm - 5)} aria-label="Diminuer le tempo de 5 BPM">−5</button>
          <label className="header-metronome-tempo">
            <input
              key={bpm}
              type="number"
              min="30"
              max="240"
              step="1"
              defaultValue={bpm}
              aria-label={`Tempo en BPM pour ${title}`}
              onBlur={event => {
                const next = clampBpm(event.target.value === '' ? bpm : Number(event.target.value))
                event.currentTarget.value = String(next)
                changeBpm(next)
              }}
              onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }}
            />
            <span>BPM</span>
          </label>
          <button type="button" className="header-metronome-button header-metronome-step" onClick={() => changeBpm(bpm + 5)} aria-label="Augmenter le tempo de 5 BPM">+5</button>
          <select className="header-metronome-beats" value={beats} onChange={event => setBeats(Number(event.target.value))} disabled={playing} aria-label="Temps par mesure">
            {[2, 3, 4, 5, 6, 7].map(value => <option key={value} value={value}>{value} temps</option>)}
          </select>
          {beatLights}
        </div>
        {error && <p className="header-metronome-error" role="alert">{error}</p>}
      </section>
    )
  }

  if (compact) {
    return (
      <section className="tool-card metronome-card metronome-compact" aria-label={title}>
        <div className="compact-metronome-header"><strong>{title}</strong>{beatLights}</div>
        <div className="compact-metronome-controls">
          <button
            type="button"
            className={playing ? 'button stop compact-play' : 'button primary compact-play'}
            aria-label={playing ? 'Arrêter le métronome' : 'Démarrer le métronome'}
            onClick={playing ? stop : start}
          >
            {playing ? '■' : '▶'}
          </button>
          <button type="button" className="button secondary" onClick={() => changeBpm(bpm - 5)} aria-label="Diminuer le tempo de 5 BPM">−5</button>
          <div className="compact-tempo"><strong>{bpm}</strong><span>BPM</span></div>
          <button type="button" className="button secondary" onClick={() => changeBpm(bpm + 5)} aria-label="Augmenter le tempo de 5 BPM">+5</button>
          <select value={beats} onChange={event => setBeats(Number(event.target.value))} disabled={playing} aria-label="Temps par mesure">
            {[2, 3, 4, 5, 6, 7].map(value => <option key={value} value={value}>{value} temps</option>)}
          </select>
        </div>
        <input
          className="compact-metronome-range"
          aria-label={`Tempo en BPM pour ${title}`}
          type="range"
          min="30"
          max="240"
          step="1"
          value={bpm}
          onChange={event => changeBpm(Number(event.target.value))}
        />
        {error && <p className="form-error" role="alert">{error}</p>}
      </section>
    )
  }

  return (
    <section className="tool-card metronome-card">
      <div className="section-heading">
        <div><span className="eyebrow">Rythme</span><h3>{title}</h3></div>
        <span className="tool-icon" aria-hidden="true">♩</span>
      </div>
      {beatLights}
      <div className="tempo-display"><strong>{bpm}</strong><span>BPM</span></div>
      <label className="range-label" htmlFor={tempoId}>Tempo</label>
      <input id={tempoId} type="range" min="30" max="240" step="1" value={bpm} onChange={event => changeBpm(Number(event.target.value))} />
      <div className="metronome-controls">
        <button type="button" className="button secondary" onClick={() => changeBpm(bpm - 5)}>− 5</button>
        <button type="button" className={playing ? 'button stop' : 'button primary'} onClick={playing ? stop : start}>{playing ? 'Arrêter' : 'Démarrer'}</button>
        <button type="button" className="button secondary" onClick={() => changeBpm(bpm + 5)}>+ 5</button>
      </div>
      <label className="field compact-field">
        <span>Temps par mesure</span>
        <select value={beats} onChange={event => setBeats(Number(event.target.value))} disabled={playing}>
          {[2, 3, 4, 5, 6, 7].map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
    </section>
  )
}
