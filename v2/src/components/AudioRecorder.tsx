import { useCallback, useEffect, useRef, useState } from 'react'
import { deleteRecording, formatDuration, listRecordings, recordingFilename, saveRecording, type StoredRecording } from '../lib/recordings'

interface AudioRecorderProps {
  exerciseId: string
  exerciseTitle: string
  initialOpen?: boolean
  emptyMessage?: string
}

interface RecordingView extends StoredRecording {
  url: string
}

const MAX_DURATION_SECONDS = 600

function preferredMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return ''
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
    .find(type => MediaRecorder.isTypeSupported(type)) ?? ''
}

export function AudioRecorder({ exerciseId, exerciseTitle, initialOpen = false, emptyMessage = 'Aucune prise pour cet exercice.' }: AudioRecorderProps) {
  const [open, setOpen] = useState(initialOpen)
  const [recordings, setRecordings] = useState<RecordingView[]>([])
  const [recording, setRecording] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState('')
  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<number | null>(null)
  const startedAtRef = useRef(0)
  const mountedRef = useRef(true)
  const discardRef = useRef(false)
  const urlsRef = useRef<Set<string>>(new Set())
  const recordingsRef = useRef<RecordingView[]>([])
  recordingsRef.current = recordings

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current)
    timerRef.current = null
  }, [])

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
  }, [])

  const releaseUrl = useCallback((url: string) => {
    if (!urlsRef.current.has(url)) return
    URL.revokeObjectURL(url)
    urlsRef.current.delete(url)
  }, [])

  const makeUrl = useCallback((blob: Blob) => {
    const url = URL.createObjectURL(blob)
    urlsRef.current.add(url)
    return url
  }, [])

  useEffect(() => {
    mountedRef.current = true
    discardRef.current = false
    return () => {
      mountedRef.current = false
      discardRef.current = true
      clearTimer()
      if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop()
      stopStream()
      urlsRef.current.forEach(url => URL.revokeObjectURL(url))
      urlsRef.current.clear()
    }
  }, [clearTimer, stopStream])

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const stored = await listRecordings(exerciseId)
      if (!mountedRef.current) return
      recordingsRef.current.forEach(item => releaseUrl(item.url))
      const views = stored.map(item => ({ ...item, url: makeUrl(item.blob) }))
      recordingsRef.current = views
      setRecordings(views)
    } catch {
      if (mountedRef.current) setError('Impossible de charger les prises. Tu peux toujours enregistrer et télécharger une nouvelle prise.')
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [exerciseId, makeUrl, releaseUrl])

  useEffect(() => {
    if (open) void refresh()
  }, [open, refresh])

  const finalizeRecording = useCallback(async (recorder: MediaRecorder) => {
    clearTimer()
    stopStream()
    if (discardRef.current || !mountedRef.current) return
    const mimeType = recorder.mimeType || preferredMimeType() || 'audio/webm'
    const blob = new Blob(chunksRef.current, { type: mimeType })
    const duration = Math.max(0, (Date.now() - startedAtRef.current) / 1000)
    setElapsed(duration)
    if (blob.size === 0) {
      setError('Aucun son n’a été capté. Vérifie le micro et réessaie.')
      setSaving(false)
      setRecording(false)
      return
    }

    const stored: StoredRecording = {
      id: `rec-${crypto.randomUUID()}`,
      exerciseId,
      createdAt: new Date().toISOString(),
      duration,
      mimeType,
      blob
    }
    let saveError = ''
    try {
      await saveRecording(stored)
    } catch {
      saveError = 'La prise est prête, mais sa sauvegarde locale a échoué. Télécharge-la pour la conserver.'
    }
    if (!mountedRef.current) return
    const view = { ...stored, url: makeUrl(blob) }
    const views = [view, ...recordingsRef.current]
    recordingsRef.current = views
    setRecordings(views)
    setSaving(false)
    setRecording(false)
    recorderRef.current = null
    if (saveError) setError(saveError)
  }, [clearTimer, exerciseId, makeUrl, stopStream])

  const stopRecording = useCallback(() => {
    const recorder = recorderRef.current
    if (recorder && recorder.state !== 'inactive') {
      setRecording(false)
      setSaving(true)
      recorder.stop()
      return
    }
    clearTimer()
    stopStream()
    setRecording(false)
    setSaving(false)
  }, [clearTimer, stopStream])

  useEffect(() => {
    if (!recording) return
    const update = () => {
      const seconds = (Date.now() - startedAtRef.current) / 1000
      setElapsed(seconds)
      if (seconds >= MAX_DURATION_SECONDS) stopRecording()
    }
    update()
    timerRef.current = window.setInterval(update, 250)
    return clearTimer
  }, [recording, clearTimer, stopRecording])

  const startRecording = async () => {
    if (recording || saving) return
    setError('')
    setElapsed(0)
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Ce navigateur ne donne pas accès au micro. Ouvre l’application en HTTPS dans un navigateur récent.')
      return
    }
    if (typeof MediaRecorder === 'undefined') {
      setError('L’enregistrement audio n’est pas pris en charge par ce navigateur.')
      return
    }

    let stream: MediaStream | null = null
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      })
      if (!mountedRef.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      streamRef.current = stream
      const mimeType = preferredMimeType()
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
      recorderRef.current = recorder
      chunksRef.current = []
      discardRef.current = false
      recorder.ondataavailable = event => {
        if (event.data.size > 0) chunksRef.current.push(event.data)
      }
      recorder.onerror = () => {
        if (!mountedRef.current) return
        setError('Le micro a été interrompu. Vérifie sa connexion et réessaie.')
        setRecording(false)
        setSaving(false)
        clearTimer()
        stopStream()
      }
      recorder.onstop = () => { void finalizeRecording(recorder) }
      startedAtRef.current = Date.now()
      recorder.start(250)
      setRecording(true)
    } catch (reason) {
      stream?.getTracks().forEach(track => track.stop())
      streamRef.current = null
      recorderRef.current = null
      setRecording(false)
      setSaving(false)
      const name = reason instanceof Error ? reason.name : ''
      if (name === 'NotAllowedError') setError('Accès au micro refusé. Autorise-le dans les réglages du navigateur, puis réessaie.')
      else if (name === 'NotFoundError') setError('Aucun micro détecté sur cet appareil.')
      else setError('Impossible d’activer le micro. Vérifie qu’un micro est connecté et que l’application est ouverte en HTTPS.')
    }
  }

  const remove = async (id: string) => {
    setError('')
    try {
      await deleteRecording(id)
      const target = recordingsRef.current.find(item => item.id === id)
      if (target) releaseUrl(target.url)
      const views = recordingsRef.current.filter(item => item.id !== id)
      recordingsRef.current = views
      setRecordings(views)
    } catch {
      setError('Impossible de supprimer cette prise. Réessaie dans un instant.')
    }
  }

  return (
    <section className="audio-recorder">
      <button
        type="button"
        className="recorder-toggle"
        aria-expanded={open}
        aria-controls={`recorder-${exerciseId}`}
        aria-label={`${open ? 'Masquer' : 'Ouvrir'} l’enregistreur de ${exerciseTitle}`}
        onClick={() => setOpen(value => !value)}
      >
        <span aria-hidden="true">🎙️</span>{open ? 'Masquer l’enregistreur' : 'Enregistrer ma pratique'}
      </button>
      {open && (
        <div className="recorder-body" id={`recorder-${exerciseId}`}>
          <div className="recorder-controls">
            <button
              type="button"
              className={recording ? 'button stop' : 'button primary'}
              disabled={saving}
              onClick={recording ? stopRecording : startRecording}
            >
              {saving ? 'Enregistrement…' : recording ? '■ Arrêter' : '● Démarrer l’enregistrement'}
            </button>
            <span className="recorder-time" role="timer">{formatDuration(elapsed)}</span>
          </div>
          {recording && <p className="recording-status" role="status">Micro actif. Durée maximale : 10 minutes.</p>}
          {saving && <p className="recording-status" role="status">Sauvegarde de la prise…</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          {loading && <p className="recorder-empty">Chargement des prises…</p>}
          {!loading && recordings.length === 0 && !recording && <p className="recorder-empty">{emptyMessage}</p>}
          {recordings.length > 0 && (
            <ul className="recording-list">
              {recordings.map(item => (
                <li className="recording-item" key={item.id}>
                  <div className="recording-item-header"><strong>{new Date(item.createdAt).toLocaleString('fr-FR')}</strong><span>{formatDuration(item.duration)}</span></div>
                  <audio controls preload="metadata" src={item.url}>Ton navigateur ne permet pas de réécouter cette prise.</audio>
                  <div className="recording-item-actions">
                    <a className="button secondary" href={item.url} download={recordingFilename(item)}>⬇ Télécharger</a>
                    <button type="button" className="button danger" onClick={() => {
                      if (window.confirm('Supprimer définitivement cette prise ?')) void remove(item.id)
                    }}>Supprimer</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="info-note">Les prises sont stockées dans ce navigateur. Télécharge-les pour les conserver ou les partager. Le micro nécessite HTTPS et ton autorisation.</p>
        </div>
      )}
    </section>
  )
}
