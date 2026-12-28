import { useState } from 'react'
import { parseTab } from '../lib/tabs'
import type { Song } from '../types'

interface SongEditorProps {
  onSave: (song: Song) => void
  onCancel: () => void
}

export function SongEditor({ onSave, onCancel }: SongEditorProps) {
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [niveau, setNiveau] = useState('Débutant')
  const [tabText, setTabText] = useState('')
  const [lyricText, setLyricText] = useState('')
  const [error, setError] = useState('')

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const { tabs, errors } = parseTab(tabText, lyricText)
    if (!title.trim()) {
      setError('Donne un titre à ton morceau.')
      return
    }
    if (errors.length > 0 || tabs.length === 0) {
      setError(errors.length > 0
        ? errors.map(item => `Ligne ${item.line} : ${item.message}`).join(' · ')
        : 'Ajoute au moins une tablature valide.')
      return
    }
    onSave({
      id: `custom-${crypto.randomUUID()}`,
      title: title.trim(),
      artist: artist.trim() || 'Ma tablature',
      icon: '🎵',
      niveau,
      desc: 'Morceau personnel ajouté dans HarpCoach V2 Vibe.',
      tips: 'Ma propre tablature.',
      tabs
    })
  }

  return (
    <form className="detail-card song-editor" onSubmit={submit}>
      <div className="section-heading"><div><span className="eyebrow">Ma musique</span><h3>Ajouter un morceau</h3></div><button type="button" className="close-button static" onClick={onCancel} aria-label="Fermer">×</button></div>
      <div className="form-grid">
        <label className="field"><span>Titre *</span><input value={title} onChange={event => setTitle(event.target.value)} required /></label>
        <label className="field"><span>Artiste ou origine</span><input value={artist} onChange={event => setArtist(event.target.value)} /></label>
      </div>
      <label className="field"><span>Niveau</span><select value={niveau} onChange={event => setNiveau(event.target.value)}><option>Débutant</option><option>Intermédiaire</option><option>Avancé</option></select></label>
      <label className="field"><span>Tablature *</span><textarea rows={6} value={tabText} onChange={event => setTabText(event.target.value)} placeholder={'4 4 -4 5 5 -5\n6 6 -6 7 | -7 6 -6 5'} required /><small>Une phrase par ligne. − ou - pour aspirer, | pour une mesure, ' pour un bend, o pour un overblow.</small></label>
      <label className="field"><span>Paroles facultatives</span><textarea rows={4} value={lyricText} onChange={event => setLyricText(event.target.value)} placeholder="Une ligne de paroles par ligne de tablature" /><small>N’ajoute que des paroles que tu as le droit de reproduire.</small></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button type="button" className="button secondary" onClick={onCancel}>Annuler</button><button type="submit" className="button primary">Enregistrer le morceau</button></div>
    </form>
  )
}
