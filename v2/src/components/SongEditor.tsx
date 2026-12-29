import { useEffect, useState } from 'react'
import { mergeTabs, parseTab, tabsToLyrics, tabsToText } from '../lib/tabs'
import { normalizeYoutubeUrl } from '../lib/youtube'
import type { Song } from '../types'

interface SongEditorProps {
  initialSong?: Song
  onSave: (song: Song) => void
  onCancel: () => void
}

export function SongEditor({ initialSong, onSave, onCancel }: SongEditorProps) {
  const [title, setTitle] = useState(initialSong?.title ?? '')
  const [artist, setArtist] = useState(initialSong?.artist ?? '')
  const [niveau, setNiveau] = useState(initialSong?.niveau ?? 'Débutant')
  const [bpm, setBpm] = useState(initialSong?.suggestedBpm ?? 70)
  const [youtubeUrl, setYoutubeUrl] = useState(initialSong?.youtubeUrl ?? '')
  const [tabText, setTabText] = useState(() => tabsToText(initialSong?.tabs ?? []))
  const [lyricText, setLyricText] = useState(() => tabsToLyrics(initialSong?.tabs ?? []))
  const [error, setError] = useState('')

  useEffect(() => {
    document.getElementById('song-editor')?.scrollIntoView({ block: 'start' })
  }, [])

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

    let normalizedYoutube = ''
    try {
      normalizedYoutube = normalizeYoutubeUrl(youtubeUrl)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Le lien YouTube est invalide.')
      return
    }

    const originalTabs = initialSong?.tabs ?? []
    const mergedTabs = mergeTabs(originalTabs, tabs)
    const normalizedBpm = Math.min(240, Math.max(30, Math.round(bpm) || 70))

    onSave({
      ...(initialSong ?? {}),
      id: initialSong?.id ?? `custom-${crypto.randomUUID()}`,
      title: title.trim(),
      artist: artist.trim() || 'Ma tablature',
      icon: initialSong?.icon ?? '🎵',
      niveau,
      suggestedBpm: normalizedBpm,
      youtubeUrl: normalizedYoutube,
      desc: initialSong?.desc ?? 'Morceau personnel ajouté dans HarpCoach V2 Vibe.',
      tips: initialSong?.tips ?? 'Ma propre tablature.',
      tabs: mergedTabs
    })
  }

  return (
    <form className="detail-card song-editor" id="song-editor" onSubmit={submit}>
      <div className="section-heading">
        <div><span className="eyebrow">{initialSong ? 'Modification' : 'Ma musique'}</span><h3>{initialSong ? 'Modifier le morceau' : 'Ajouter un morceau'}</h3></div>
        <button type="button" className="close-button static" onClick={onCancel} aria-label="Fermer">×</button>
      </div>
      <div className="form-grid">
        <label className="field"><span>Titre *</span><input value={title} onChange={event => setTitle(event.target.value)} required /></label>
        <label className="field"><span>Artiste ou origine</span><input value={artist} onChange={event => setArtist(event.target.value)} /></label>
      </div>
      <div className="form-grid">
        <label className="field"><span>Niveau</span><select value={niveau} onChange={event => setNiveau(event.target.value)}><option>Débutant</option><option>Intermédiaire</option><option>Avancé</option></select></label>
        <label className="field"><span>Tempo par défaut</span><input type="number" min="30" max="240" step="1" value={bpm} onChange={event => setBpm(Number(event.target.value))} /><small>De 30 à 240 BPM, modifiable aussi avec le métronome.</small></label>
      </div>
      <label className="field">
        <span>Lien YouTube du cours</span>
        <input type="url" value={youtubeUrl} onChange={event => setYoutubeUrl(event.target.value)} placeholder="https://www.youtube.com/watch?v=... ou https://youtu.be/..." />
        <small>Facultatif. Colle une vidéo de cours directe pour la lire dans la fiche. Tu peux remplacer ou effacer le cours proposé.</small>
      </label>
      <label className="field"><span>Tablature *</span><textarea rows={6} value={tabText} onChange={event => setTabText(event.target.value)} placeholder={'4 4 -4 5 5 -5\n6 6 -6 7 | -7 6 -6 5'} required /><small>Une phrase par ligne. − ou - pour aspirer, | pour une mesure, ' pour un bend, o pour un overblow, ~ pour un glissé.</small></label>
      <label className="field"><span>Paroles facultatives</span><textarea rows={4} value={lyricText} onChange={event => setLyricText(event.target.value)} placeholder="Une ligne de paroles par ligne de tablature" /><small>N’ajoute que des paroles que tu as le droit de reproduire.</small></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button type="button" className="button secondary" onClick={onCancel}>Annuler</button><button type="submit" className="button primary">{initialSong ? 'Enregistrer les modifications' : 'Enregistrer le morceau'}</button></div>
    </form>
  )
}
