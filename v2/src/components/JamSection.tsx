import { useState } from 'react'
import { JAM_TRACKS } from '../data/jam'
import { normalizeYoutubeUrl, safeYoutubeUrl } from '../lib/youtube'
import type { JamLink } from '../types'

interface JamSectionProps {
  customLinks: JamLink[]
  onAdd: (link: JamLink) => void
  onDelete: (id: string) => void
}

function JamCard({ track, onDelete }: { track: JamLink; onDelete?: (id: string) => void }) {
  const url = safeYoutubeUrl(track.url)
  if (!url) return null
  return (
    <article className="jam-card">
      <div className="jam-card-header"><h3>{track.title}</h3>{track.category && <span className="tag">{track.category}</span>}</div>
      <div className="jam-tags">
        {track.key && <span className="tag">{track.key}</span>}
        {track.bpm && <span className="tag">{track.bpm} BPM</span>}
      </div>
      {track.position && <small>{track.position}</small>}
      {track.description && <p>{track.description}</p>}
      <div className="jam-card-actions">
        <a className="button secondary" href={url} target="_blank" rel="noreferrer">▶ Ouvrir YouTube</a>
        {onDelete && <button type="button" className="button danger" onClick={() => {
          if (window.confirm(`Supprimer le lien « ${track.title} » ?`)) onDelete(track.id)
        }}>Supprimer</button>}
      </div>
    </article>
  )
}

export function JamSection({ customLinks, onAdd, onDelete }: JamSectionProps) {
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [key, setKey] = useState('')
  const [bpm, setBpm] = useState('')
  const [error, setError] = useState('')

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
    onAdd({
      id: `jam-${crypto.randomUUID()}`,
      title: title.trim(),
      url: normalizedUrl,
      ...(key.trim() ? { key: key.trim() } : {}),
      ...(parsedBpm !== null ? { bpm: Math.min(240, Math.max(30, Math.round(parsedBpm))) } : {})
    })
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
        <p>Choisis une tonalité et un tempo, ouvre YouTube dans un autre onglet, puis joue par-dessus.</p>
        <p className="info-note">Les propositions ci-dessous ouvrent une <strong>recherche YouTube</strong> pour trouver un backing track correspondant. Ajoute ensuite ton lien préféré dans « Mes liens » pour un accès direct.</p>
        <div className="jam-grid">{JAM_TRACKS.map(track => <JamCard key={track.id} track={track} />)}</div>
      </section>

      <section className="tool-card jam-custom">
        <div className="section-heading"><div><span className="eyebrow">Ta sélection personnelle</span><h3>Mes liens de jam</h3></div><span className="tag">{customLinks.length}</span></div>
        <details className="jam-add">
          <summary>＋ Ajouter un lien YouTube personnel</summary>
          <form className="jam-add-form" onSubmit={submit}>
            <label className="field"><span>Titre du morceau *</span><input value={title} onChange={event => setTitle(event.target.value)} placeholder="Mon blues en Sol" required /></label>
            <label className="field"><span>Lien YouTube *</span><input type="url" value={url} onChange={event => setUrl(event.target.value)} placeholder="https://youtu.be/..." required /></label>
            <label className="field"><span>Tonalité</span><input value={key} onChange={event => setKey(event.target.value)} placeholder="Sol, Do, Ré mineur…" /></label>
            <label className="field"><span>Tempo facultatif</span><input type="number" min="30" max="240" value={bpm} onChange={event => setBpm(event.target.value)} placeholder="80 BPM" /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="form-actions"><button type="submit" className="button primary">Enregistrer le lien</button></div>
          </form>
        </details>
        {customLinks.length > 0 ? (
          <div className="jam-grid">{customLinks.map(track => <JamCard key={track.id} track={track} onDelete={onDelete} />)}</div>
        ) : (
          <p className="empty-state">Tes liens personnels apparaîtront ici et seront inclus dans tes sauvegardes JSON.</p>
        )}
      </section>
    </div>
  )
}
