import { useCallback, useEffect, useRef, useState } from 'react'

export function Metronome() {
  const [bpm, setBpm] = useState(80)
  const [beats, setBeats] = useState(4)
  const [playing, setPlaying] = useState(false)
  const [currentBeat, setCurrentBeat] = useState(-1)
  const [error, setError] = useState('')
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

  return (
    <section className="tool-card metronome-card">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Rythme</span>
          <h3>Métronome</h3>
        </div>
        <span className="tool-icon" aria-hidden="true">♩</span>
      </div>
      <div className="beat-lights" aria-label={playing ? `Temps ${currentBeat + 1} sur ${beats}` : 'Métronome arrêté'}>
        {Array.from({ length: beats }, (_, index) => (
          <span key={index} className={currentBeat === index ? 'beat-light active' : 'beat-light'} />
        ))}
      </div>
      <div className="tempo-display">
        <strong>{bpm}</strong>
        <span>BPM</span>
      </div>
      <label className="range-label" htmlFor="tempo">Tempo</label>
      <input
        id="tempo"
        type="range"
        min="30"
        max="240"
        step="1"
        value={bpm}
        onChange={event => setBpm(Number(event.target.value))}
      />
      <div className="metronome-controls">
        <button type="button" className="button secondary" onClick={() => setBpm(value => Math.max(30, value - 5))}>− 5</button>
        <button type="button" className={playing ? 'button stop' : 'button primary'} onClick={playing ? stop : start}>
          {playing ? 'Arrêter' : 'Démarrer'}
        </button>
        <button type="button" className="button secondary" onClick={() => setBpm(value => Math.min(240, value + 5))}>+ 5</button>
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
