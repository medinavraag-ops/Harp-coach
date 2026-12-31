import { useCallback, useEffect, useRef, useState } from 'react'
import { recordingFilename } from '../lib/recordings'
import {
  classifyTiming,
  computeRms,
  createBeatSchedule,
  EnergyOnsetDetector,
  matchOnsetsToBeats,
  nearestBeatIndex,
  summarizeRhythm,
  type BeatSchedule,
  type RhythmHit,
  type RhythmSummary,
  type TimingJudgment
} from '../lib/rhythm'

type TrainerStatus = 'idle' | 'requesting' | 'count-in' | 'listening' | 'result'

interface RhythmTrainerProps {
  initialBpm?: number
  onBpmChange?: (bpm: number) => void
}

interface RecordedAudio {
  url: string
  filename: string
  size: number
}

const judgmentLabels: Record<TimingJudgment, string> = {
  early: 'En avance',
  'on-time': 'Dans le temps',
  late: 'En retard'
}

const tempoOptions = [50, 60, 70, 80, 90, 100, 120]

function formatDelta(deltaMs: number): string {
  const rounded = Math.round(deltaMs)
  return `${rounded > 0 ? '+' : ''}${rounded} ms`
}

function preferredRecordingMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return ''
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
    .find(type => MediaRecorder.isTypeSupported(type)) ?? ''
}

function scheduleClicks(context: AudioContext, schedule: BeatSchedule, beatsPerMeasure: number, recordingDestination?: MediaStreamAudioDestinationNode): void {
  const countIn = schedule.countInTimes.map(time => ({ time, countIn: true, accent: false }))
  const performance = schedule.performanceTimes.map((time, index) => ({
    time,
    countIn: false,
    accent: index % beatsPerMeasure === 0
  }))

  for (const click of [...countIn, ...performance]) {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.value = click.countIn ? 1200 : click.accent ? 1500 : 850
    oscillator.connect(gain)
    gain.connect(context.destination)
    if (recordingDestination) gain.connect(recordingDestination)
    gain.gain.setValueAtTime(0.0001, click.time)
    gain.gain.exponentialRampToValueAtTime(click.countIn ? 0.16 : 0.24, click.time + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, click.time + 0.055)
    oscillator.start(click.time)
    oscillator.stop(click.time + 0.06)
  }
}

export function RhythmResult({ summary, hits }: { summary: RhythmSummary; hits: RhythmHit[] }) {
  const appreciation = summary.onTimePercent >= 80
    ? 'Très régulière.'
    : summary.onTimePercent >= 50
      ? 'Bonne base, avec encore quelques écarts.'
      : 'Le tempo bouge encore ; reprends à un tempo plus lent.'
  const trend = summary.averageDeltaMs < -10
    ? 'Ta moyenne indique une légère avance.'
    : summary.averageDeltaMs > 10
      ? 'Ta moyenne indique un léger retard.'
      : 'Ta moyenne est bien centrée sur les clics.'

  return (
    <section className="rhythm-result" aria-live="polite">
      <div className="rhythm-score"><strong>{summary.onTimePercent}%</strong><span>des temps dans la tolérance</span></div>
      <p>{appreciation} {trend}</p>
      <dl className="rhythm-summary-grid">
        <div><dt>Notes associées</dt><dd>{summary.matchedBeats}/{summary.totalBeats}</dd></div>
        <div><dt>Dans le temps</dt><dd>{summary.onTime}</dd></div>
        <div><dt>En avance</dt><dd>{summary.early}</dd></div>
        <div><dt>En retard</dt><dd>{summary.late}</dd></div>
        <div><dt>Non détectées</dt><dd>{summary.missed}</dd></div>
        <div><dt>Écart absolu moyen</dt><dd>{Math.round(summary.averageAbsoluteDeltaMs)} ms</dd></div>
      </dl>
      <div className="rhythm-timeline" aria-label="Résultat pour chaque temps">
        {Array.from({ length: summary.totalBeats }, (_, beat) => {
          const hit = hits.find(item => item.beat === beat)
          const judgment = hit?.judgment ?? 'missed'
          const label = hit
            ? `Temps ${beat + 1} : ${judgmentLabels[hit.judgment]}, ${formatDelta(hit.deltaMs)}`
            : `Temps ${beat + 1} : aucune attaque associée`
          return <span key={beat} role="img" aria-label={label} title={label} className={`rhythm-beat ${judgment}`}>{beat + 1}</span>
        })}
      </div>
      <div className="rhythm-legend" aria-hidden="true">
        <span className="on-time">Dans le temps</span><span className="early">En avance</span><span className="late">En retard</span><span className="missed">Non détecté</span>
      </div>
      <details className="rhythm-details">
        <summary>Voir le détail des attaques détectées</summary>
        {hits.length > 0 ? (
          <ol>{hits.map(hit => (
            <li key={hit.beat}><span>Temps {hit.beat + 1}</span><strong className={hit.judgment}>{judgmentLabels[hit.judgment]}</strong><span>{formatDelta(hit.deltaMs)}</span></li>
          ))}</ol>
        ) : <p>Aucune attaque n’a été associée à un temps. Vérifie le micro et joue des notes plus détachées.</p>}
      </details>
    </section>
  )
}

export function RhythmRecording({ audio, pending }: { audio: RecordedAudio | null; pending: boolean }) {
  if (pending) return <p className="rhythm-recording-pending" role="status">Préparation de l’enregistrement…</p>
  if (!audio) return null
  return (
    <section className="rhythm-recording">
      <div className="rhythm-recording-header"><h4>Enregistrement du test</h4><span>{Math.max(1, Math.round(audio.size / 1024))} Ko</span></div>
      <audio controls preload="metadata" src={audio.url}>Ton navigateur ne permet pas de réécouter cet enregistrement.</audio>
      <p className="rhythm-recording-note">Télécharge ce fichier si tu veux le conserver après rechargement.</p>
      <a className="button secondary" href={audio.url} download={audio.filename}>⬇ Télécharger</a>
    </section>
  )
}

export function RhythmTrainer({ initialBpm = 80, onBpmChange }: RhythmTrainerProps) {
  const [bpm, setBpm] = useState(initialBpm)
  const [beats, setBeats] = useState(4)
  const [measures, setMeasures] = useState(8)
  const [tolerance, setTolerance] = useState(50)
  const [status, setStatus] = useState<TrainerStatus>('idle')
  const [error, setError] = useState('')
  const [currentBeat, setCurrentBeat] = useState(0)
  const [detectedCount, setDetectedCount] = useState(0)
  const [lastHit, setLastHit] = useState<RhythmHit | null>(null)
  const [micLevel, setMicLevel] = useState(0)
  const [hits, setHits] = useState<RhythmHit[]>([])
  const [summary, setSummary] = useState<RhythmSummary | null>(null)
  const [monitorEnabled, setMonitorEnabled] = useState(false)
  const [monitorVolume, setMonitorVolume] = useState(0.6)
  const [recordTest, setRecordTest] = useState(false)
  const [recordingPending, setRecordingPending] = useState(false)
  const [recordedAudio, setRecordedAudio] = useState<RecordedAudio | null>(null)
  const contextRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const bufferRef = useRef<Float32Array<ArrayBuffer> | null>(null)
  const timerRef = useRef<number | null>(null)
  const scheduleRef = useRef<BeatSchedule | null>(null)
  const onsetsRef = useRef<number[]>([])
  const detectorRef = useRef(new EnergyOnsetDetector())
  const activeRef = useRef(false)
  const mountedRef = useRef(true)
  const monitorGainRef = useRef<GainNode | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordingDestinationRef = useRef<MediaStreamAudioDestinationNode | null>(null)
  const recordingInputRef = useRef<GainNode | null>(null)
  const discardRecordersRef = useRef(new WeakMap<MediaRecorder, boolean>())
  const recordedUrlRef = useRef<string | null>(null)
  const active = status === 'requesting' || status === 'count-in' || status === 'listening'
  const optionsLocked = active || recordingPending
  const currentMeasure = Math.min(measures, Math.floor(Math.max(0, currentBeat - 1) / beats) + 1)
  const tempoChoices = [...new Set([...tempoOptions, bpm])].sort((a, b) => a - b)

  const revokeRecordedAudio = useCallback(() => {
    if (recordedUrlRef.current) URL.revokeObjectURL(recordedUrlRef.current)
    recordedUrlRef.current = null
  }, [])

  const clearAudio = useCallback((preserveRecording = false) => {
    activeRef.current = false
    if (timerRef.current !== null) window.clearInterval(timerRef.current)
    timerRef.current = null
    const recorder = mediaRecorderRef.current
    if (recorder) {
      discardRecordersRef.current.set(recorder, !preserveRecording)
      if (recorder.state !== 'inactive') {
        recorder.stop()
        if (preserveRecording) return
      }
    }
    mediaRecorderRef.current = null
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    sourceRef.current?.disconnect()
    sourceRef.current = null
    analyserRef.current?.disconnect()
    analyserRef.current = null
    monitorGainRef.current?.disconnect()
    monitorGainRef.current = null
    recordingInputRef.current?.disconnect()
    recordingInputRef.current = null
    recordingDestinationRef.current?.disconnect()
    recordingDestinationRef.current = null
    bufferRef.current = null
    if (contextRef.current && contextRef.current.state !== 'closed') void contextRef.current.close().catch(() => undefined)
    contextRef.current = null
    scheduleRef.current = null
  }, [])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      clearAudio(false)
      revokeRecordedAudio()
    }
  }, [clearAudio, revokeRecordedAudio])
  useEffect(() => {
    if (!activeRef.current) setBpm(initialBpm)
  }, [initialBpm])
  useEffect(() => {
    const context = contextRef.current
    const gain = monitorGainRef.current
    if (context && gain) gain.gain.setTargetAtTime(monitorEnabled ? monitorVolume : 0, context.currentTime, 0.02)
  }, [monitorEnabled, monitorVolume])

  const cancelTest = () => {
    clearAudio(false)
    revokeRecordedAudio()
    setStatus('idle')
    setHits([])
    setSummary(null)
    setLastHit(null)
    setDetectedCount(0)
    setCurrentBeat(0)
    setMicLevel(0)
    setRecordingPending(false)
    setRecordedAudio(null)
  }

  const finishTest = (completed: boolean) => {
    const context = contextRef.current
    const schedule = scheduleRef.current
    if (!context || !schedule) return
    const performanceTimes = completed
      ? schedule.performanceTimes
      : schedule.performanceTimes.filter(time => time <= context.currentTime)
    const partialSchedule = { ...schedule, performanceTimes }
    const nextHits = matchOnsetsToBeats(onsetsRef.current, partialSchedule, tolerance)
    const nextSummary = summarizeRhythm(nextHits, performanceTimes.length)
    clearAudio(true)
    setHits(nextHits)
    setSummary(nextSummary)
    setStatus('result')
    setMicLevel(0)
    setCurrentBeat(performanceTimes.length)
  }

  const startTest = async () => {
    if (activeRef.current) return
    activeRef.current = true
    setStatus('requesting')
    setError('')
    setHits([])
    setSummary(null)
    setLastHit(null)
    setDetectedCount(0)
    setCurrentBeat(0)
    setMicLevel(0)
    setRecordingPending(false)
    setRecordedAudio(null)
    revokeRecordedAudio()
    onsetsRef.current = []
    detectorRef.current.reset()

    if (!navigator.mediaDevices?.getUserMedia) {
      activeRef.current = false
      setStatus('idle')
      setError('Ce navigateur ne donne pas accès au micro. Ouvre l’application en HTTPS dans un navigateur récent.')
      return
    }
    if (!window.AudioContext) {
      activeRef.current = false
      setStatus('idle')
      setError('L’analyse audio n’est pas prise en charge par ce navigateur.')
      return
    }
    if (recordTest && typeof MediaRecorder === 'undefined') {
      activeRef.current = false
      setStatus('idle')
      setRecordTest(false)
      setError('L’enregistrement audio n’est pas pris en charge par ce navigateur. Tu peux encore faire le test sans enregistrer.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      })
      if (!activeRef.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      streamRef.current = stream
      const context = new window.AudioContext()
      contextRef.current = context
      await context.resume()
      if (!activeRef.current) {
        clearAudio()
        return
      }

      const source = context.createMediaStreamSource(stream)
      const analyser = context.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0
      source.connect(analyser)
      sourceRef.current = source
      analyserRef.current = analyser
      bufferRef.current = new Float32Array(analyser.fftSize)

      const monitorGain = context.createGain()
      monitorGain.gain.value = monitorEnabled ? monitorVolume : 0
      source.connect(monitorGain)
      monitorGain.connect(context.destination)
      monitorGainRef.current = monitorGain

      let recordingDestination: MediaStreamAudioDestinationNode | undefined
      if (recordTest) {
        recordingDestination = context.createMediaStreamDestination()
        recordingDestinationRef.current = recordingDestination
        const recordingInput = context.createGain()
        source.connect(recordingInput)
        recordingInput.connect(recordingDestination)
        recordingInputRef.current = recordingInput
        const mimeType = preferredRecordingMimeType()
        const recorder = mimeType
          ? new MediaRecorder(recordingDestination.stream, { mimeType })
          : new MediaRecorder(recordingDestination.stream)
        const chunks: Blob[] = []
        const startedAt = new Date().toISOString()
        mediaRecorderRef.current = recorder
        recorder.ondataavailable = event => {
          if (event.data.size > 0) chunks.push(event.data)
        }
        recorder.onerror = () => {
          if (!mountedRef.current) return
          setRecordingPending(false)
          setError('L’enregistrement a été interrompu. Tu peux encore terminer le test de rythme.')
        }
        recorder.onstop = () => {
          const discard = discardRecordersRef.current.get(recorder) ?? false
          const blob = new Blob(chunks, { type: recorder.mimeType || mimeType || 'audio/webm' })
          if (!mountedRef.current) return
          setRecordingPending(false)
          if (discard) return
          if (blob.size === 0) {
            setError('Aucun son n’a été capté pendant le test. Vérifie le micro et réessaie.')
            clearAudio(true)
            return
          }
          revokeRecordedAudio()
          const url = URL.createObjectURL(blob)
          recordedUrlRef.current = url
          setRecordedAudio({
            url,
            filename: recordingFilename({ exerciseId: 'rhythm-test', createdAt: startedAt, mimeType: blob.type }),
            size: blob.size
          })
          clearAudio(true)
        }
        recorder.start(250)
        setRecordingPending(true)
      }

      const schedule = createBeatSchedule(context.currentTime + 0.35, bpm, beats, measures, 4)
      scheduleRef.current = schedule
      scheduleClicks(context, schedule, beats, recordingDestination)
      setStatus('count-in')

      let lastUiUpdate = -Infinity
      const update = () => {
        const currentContext = contextRef.current
        const currentAnalyser = analyserRef.current
        const buffer = bufferRef.current
        const currentSchedule = scheduleRef.current
        if (!activeRef.current || !currentContext || !currentAnalyser || !buffer || !currentSchedule) return
        const now = currentContext.currentTime
        currentAnalyser.getFloatTimeDomainData(buffer)
        const rms = computeRms(buffer)
        const onset = detectorRef.current.push(rms, now)
        const showUi = now - lastUiUpdate >= 0.1
        if (showUi) {
          lastUiUpdate = now
          setMicLevel(Math.min(100, Math.round(rms * 500)))
          if (now < currentSchedule.performanceStart) {
            const count = Math.max(1, Math.min(
              currentSchedule.countInTimes.length,
              Math.floor((now - currentSchedule.countInTimes[0]) / currentSchedule.interval) + 1
            ))
            setCurrentBeat(count)
            setStatus('count-in')
          } else {
            const beat = nearestBeatIndex(now, currentSchedule.performanceTimes)
            setCurrentBeat(Math.min(currentSchedule.performanceTimes.length, beat + 1))
            setStatus('listening')
          }
        }

        if (onset && now >= currentSchedule.performanceStart && now <= currentSchedule.endTime) {
          onsetsRef.current.push(now)
          setDetectedCount(onsetsRef.current.length)
          const beat = nearestBeatIndex(now, currentSchedule.performanceTimes)
          if (beat >= 0) {
            const referenceTime = currentSchedule.performanceTimes[beat]
            const deltaMs = (now - referenceTime) * 1000
            setLastHit({
              beat,
              onsetTime: now,
              referenceTime,
              deltaMs,
              judgment: classifyTiming(deltaMs, tolerance)
            })
          }
        }

        if (now >= currentSchedule.endTime) finishTest(true)
      }

      update()
      timerRef.current = window.setInterval(update, 20)
    } catch (reason) {
      const wasActive = activeRef.current
      clearAudio()
      if (!wasActive) return
      setStatus('idle')
      setRecordingPending(false)
      const name = reason instanceof Error ? reason.name : ''
      if (name === 'NotAllowedError') setError('Accès au micro refusé. Autorise-le dans les réglages du navigateur, puis réessaie.')
      else if (name === 'NotFoundError') setError('Aucun micro détecté sur cet appareil.')
      else setError('Impossible d’activer l’analyse. Vérifie le micro, le casque et la connexion HTTPS.')
    }
  }

  return (
    <section className="tool-card rhythm-trainer">
      <div className="section-heading"><div><span className="eyebrow">Analyse locale du micro</span><h3>Suis-je dans le temps ?</h3></div><span className="tool-icon" aria-hidden="true">⏱</span></div>
      <p>Joue <strong>une note bien détachée par clic</strong>. L’outil estime le début de chaque note et le compare au tempo. Arrête le métronome du bandeau pendant le test et utilise un casque pour éviter que les clics soient captés par le micro.</p>

      <div className="rhythm-settings">
        <label className="field"><span>Tempo du test</span><select value={bpm} disabled={optionsLocked} onChange={event => { const next = Number(event.target.value); setBpm(next); onBpmChange?.(next) }}>{tempoChoices.map(value => <option key={value} value={value}>{value} BPM</option>)}</select></label>
        <label className="field"><span>Temps par mesure</span><select value={beats} disabled={optionsLocked} onChange={event => setBeats(Number(event.target.value))}>{[2, 3, 4, 5, 6, 12].map(value => <option key={value} value={value}>{value}</option>)}</select></label>
        <label className="field"><span>Mesures</span><select value={measures} disabled={optionsLocked} onChange={event => setMeasures(Number(event.target.value))}>{[4, 8, 12].map(value => <option key={value} value={value}>{value}</option>)}</select></label>
        <label className="field"><span>Tolérance</span><select value={tolerance} disabled={optionsLocked} onChange={event => setTolerance(Number(event.target.value))}>{[40, 50, 75, 100].map(value => <option key={value} value={value}>± {value} ms</option>)}</select></label>
      </div>
      <p className="info-note">Pour le 6/8, choisis 6 temps ; pour le 12/8, choisis 12. Ici, le BPM correspond au nombre de clics par minute dans la subdivision choisie, pas nécessairement à la noire.</p>

      <div className="rhythm-audio-options">
        <label className="rhythm-check"><input type="checkbox" checked={monitorEnabled} disabled={optionsLocked} onChange={event => setMonitorEnabled(event.target.checked)} /><span>M’entendre dans le casque</span></label>
        <label className="field rhythm-volume"><span>Volume du retour</span><input type="range" min="0" max="1" step="0.05" value={monitorVolume} disabled={!monitorEnabled || optionsLocked} onChange={event => setMonitorVolume(Number(event.target.value))} /></label>
        <label className="rhythm-check"><input type="checkbox" checked={recordTest} disabled={optionsLocked} onChange={event => setRecordTest(event.target.checked)} /><span>Enregistrer le test avec les clics (facultatif)</span></label>
      </div>
      <p className="info-note rhythm-monitor-warning">Le retour micro est désactivé par défaut. Active-le uniquement avec un casque et un volume modéré pour éviter le larsen.</p>

      {status === 'idle' && !summary && (
        <button type="button" className="button primary rhythm-start" onClick={() => void startTest()}>● Démarrer le test de pulsation</button>
      )}

      {active && (
        <div className="rhythm-live">
          <div className="rhythm-live-header">
            <strong>{status === 'requesting' ? 'Autorisation du micro…' : status === 'count-in' ? `Compte d’entrée : ${currentBeat}/4` : `Mesure ${currentMeasure}/${measures} · temps ${currentBeat}`}</strong>
            <span>{detectedCount} attaque{detectedCount > 1 ? 's' : ''} détectée{detectedCount > 1 ? 's' : ''}</span>
          </div>
          <div className="rhythm-active-flags"><span>{monitorEnabled ? '🎧 Retour casque actif' : '🎧 Retour casque coupé'}</span>{recordingPending && <span>● Enregistrement du test</span>}</div>
          <label className="rhythm-mic-level"><span>Niveau du micro</span><progress max={100} value={micLevel} /></label>
          {lastHit && status === 'listening' && (
            <div className={`rhythm-last-hit ${lastHit.judgment}`} role="status">
              <strong>{judgmentLabels[lastHit.judgment]}</strong><span>{formatDelta(lastHit.deltaMs)} par rapport au temps {lastHit.beat + 1}</span>
            </div>
          )}
          <button type="button" className="button secondary" onClick={status === 'listening' ? () => finishTest(false) : cancelTest}>{status === 'listening' ? 'Terminer et voir le bilan' : 'Annuler'}</button>
        </div>
      )}

      {error && <p className="form-error" role="alert">{error}</p>}
      {summary && status === 'result' && (
        <>
          <RhythmResult summary={summary} hits={hits} />
          {recordTest && <RhythmRecording audio={recordedAudio} pending={recordingPending} />}
          <button type="button" className="button primary rhythm-start" disabled={recordingPending} onClick={cancelTest}>{recordingPending ? 'Préparation de l’enregistrement…' : 'Nouveau test'}</button>
        </>
      )}

      <p className="info-note">Prototype indicatif : la détection dépend du micro, de la pièce, de la latence de l’appareil et de la netteté des attaques. Garde cet onglet actif pendant le test. L’analyse et l’enregistrement facultatif restent sur cet appareil ; aucune donnée audio n’est envoyée sur internet.</p>
    </section>
  )
}
