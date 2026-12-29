import { useEffect, useRef, useState } from 'react'
import { JAM_TRACKS } from '../data/jam'
import { normalizeYoutubeUrl, safeYoutubeUrl, youtubeEmbedUrl } from '../lib/youtube'
import type { JamLink } from '../types'
import { YoutubePlayer } from './YoutubePlayer'

interface JamSectionProps {
  customLinks: JamLink[]
  onAdd: (link: JamLink) => void
  onDelete: (id: string) => void
}

interface JamCardProps {
  track: JamLink
  onDelete?: (id: string) => void
  initialPlaying?: boolean
}

export function JamCard({ track, onDelete, initialPlaying = false }: JamCardProps) {
  const [playing, setPlaying] = useState(initialPlaying)
  const cardRef = useRef<HTMLElement>(null)
  const url = safeYoutubeUrl(track.url)
  const embedUrl = youtubeEmbedUrl(track.url)

  useEffect(() => {
    if (initialPlaying && embedUrl) cardRef.current?.scrollIntoView({ block: 'center' })
  }, [initialPlaying, embedUrl])

  if (!url) return null
  return (
    <article ref={cardRef} className="jam-card">
      <div className="jam-card-header"><h3>{track.title}</h3>{track.category && <span className="tag">{track.category}</span>}</div>
      <div className="jam-tags">
        {track.key && <span className="tag">{track.key}</span>}
        {track.bpm && <span className="tag">{track.bpm} BPM</span>}
      </div>
      {track.position && <small>{track.position}</small>}
      {track.description && <p>{track.description}</p>}
      <div className="jam-card-actions">
        {embedUrl && <button type="button" className="button primary" aria-expanded={playing} onClick={() => setPlaying(value => !value)}>{playing ? '■ Masquer le lecteur' : '▶ Lire dans l’appli'}</button>}
        <a className="button secondary" href={url} target="_blank" rel="noreferrer">{embedUrl ? 'Ouvrir sur YouTube' : 'Rechercher sur YouTube'}</a>
        {onDelete && <button type="button" className="button danger" onClick={() => {
          if (window.confirm(`Supprimer le lien « ${track.title} » ?`)) onDelete(track.id)
        }}>Supprimer</button>}
      </div>
      {playing && embedUrl && <YoutubePlayer videoUrl={track.url} title={track.title} />}
    </article>
  )
}

export function JamSection({ customLinks, onAdd, onDelete }: JamSectionProps) {
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [key, setKey] = useState('')
  const [bpm, setBpm] = useState('')
  const [error, setError] = useState('')
  const [lastAddedId, setLastAddedId] = useState<string | null>(null)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim()) {
      setError('Donne un titre à ce morceau de jam.')
      return
    }
    let normalizedUrl = ''
    try {
      normalizedUrl = normalizeYoutubeUrl(url)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Le lien YouTube est invalide.')
      return
    }
    if (!normalizedUrl) {
      setError('Colle un lien YouTube.')
      return
    }
    const parsedBpm = bpm ? Number(bpm) : null
    if (parsedBpm !== null && !Number.isFinite(parsedBpm)) {
      setError('Le tempo doit être un nombre.')
      return
    }
    const link: JamLink = {
      id: `jam-${crypto.randomUUID()}`,
      title: title.trim(),
      url: normalizedUrl,
      ...(key.trim() ? { key: key.trim() } : {}),
      ...(parsedBpm !== null ? { bpm: Math.min(240, Math.max(30, Math.round(parsedBpm))) } : {})
    }
    onAdd(link)
    setLastAddedId(youtubeEmbedUrl(link.url) ? link.id : null)
    setTitle('')
    setUrl('')
    setKey('')
    setBpm('')
    setError('')
  }

  return (
    <div className="jam-view">
      <section className="tool-card">
        <div className="section-heading"><div><span className="eyebrow">Jouer avec un backing track</span><h3>Mes morceaux de jam</h3></div><span className="tool-icon" aria-hidden="true">♫</span></div>
        <p>Choisis une tonalité et un tempo, puis lis la vidéo ici ou ouvre-la dans un autre onglet.</p>
        <p className="info-note">Les <strong>liens directs</strong> peuvent être lus dans l’application. Les propositions restantes ouvrent une <strong>recherche YouTube</strong> : ajoute ensuite le lien direct de ta vidéo pour la lire ici et dans les exercices d’improvisation.</p>
        <div className="jam-grid">{JAM_TRACKS.map(track => <JamCard key={track.id} track={track} />)}</div>
      </section>

      <section className="tool-card jam-custom">
        <div className="section-heading"><div><span className="eyebrow">Ta sélection personnelle</span><h3>Mes liens de jam</h3></div><span className="tag">{customLinks.length}</span></div>
        <details className="jam-add">
          <summary>＋ Ajouter un lien YouTube personnel</summary>
          <form className="jam-add-form" onSubmit={submit}>
            <label className="field"><span>Titre du morceau *</span><input value={title} onChange={event => setTitle(event.target.value)} placeholder="Mon blues en Sol" required /></label>
            <label className="field"><span>Lien YouTube *</span><input type="url" value={url} onChange={event => setUrl(event.target.value)} placeholder="https://youtu.be/..." required /><small>Un lien de vidéo direct ouvrira automatiquement le lecteur dans l’appli après l’ajout, et restera disponible dans les exercices d’improvisation.</small></label>
            <label className="field"><span>Tonalité</span><input value={key} onChange={event => setKey(event.target.value)} placeholder="Sol, Do, Ré dorien…" /></label>
            <label className="field"><span>Tempo facultatif</span><input type="number" min="30" max="240" value={bpm} onChange={event => setBpm(event.target.value)} placeholder="80 BPM" /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="form-actions"><button type="submit" className="button primary">Enregistrer le lien</button></div>
          </form>
        </details>
        {customLinks.length > 0 ? (
          <div className="jam-grid">{customLinks.map(track => <JamCard key={track.id} track={track} onDelete={onDelete} initialPlaying={track.id === lastAddedId} />)}</div>
        ) : (
          <p className="empty-state">Tes liens personnels apparaîtront ici et seront inclus dans tes sauvegardes JSON.</p>
        )}
      </section>
    </div>
  )
}
