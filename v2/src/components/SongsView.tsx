import { useEffect, useMemo, useState } from 'react'
import { SONGS } from '../data'
import { safeYoutubeUrl } from '../lib/youtube'
import type { AppData, Song } from '../types'
import { Metronome } from './Metronome'
import { SongEditor } from './SongEditor'
import { StatusBadge, StatusPicker } from './StatusPicker'
import { TabList } from './TabList'

interface SongsViewProps {
  data: AppData
  selectedId: string | null
  onSelect: (id: string | null) => void
  onStatusChange: (id: string, status: number) => void
  onAddSong: (song: Song) => void
  onUpdateSong: (id: string, updates: Partial<Song>) => void
  onDeleteSong: (id: string) => void
}

type EditorMode = 'closed' | 'create' | 'edit'

const levels = ['Tous', 'Débutant', 'Intermédiaire', 'Avancé']

export function SongsView({ data, selectedId, onSelect, onStatusChange, onAddSong, onUpdateSong, onDeleteSong }: SongsViewProps) {
  const [level, setLevel] = useState('Tous')
  const [query, setQuery] = useState('')
  const [editorMode, setEditorMode] = useState<EditorMode>('closed')
  const songs = useMemo(() => [
    ...SONGS.map(song => ({ ...song, ...data.songOverrides[song.id] })),
    ...data.customSongs,
    ...data.customLicks,
    ...data.customRiffs
  ], [data.customSongs, data.customLicks, data.customRiffs, data.songOverrides])
  const selected = songs.find(song => song.id === selectedId) ?? null
  const visibleSongs = songs.filter(song => {
    const matchesLevel = level === 'Tous' || song.niveau === level
    const search = query.trim().toLocaleLowerCase('fr')
    const matchesQuery = !search || `${song.title} ${song.artist ?? ''} ${song.style ?? ''}`.toLocaleLowerCase('fr').includes(search)
    return matchesLevel && matchesQuery
  })
  const isCustomSong = selected ? data.customSongs.some(song => song.id === selected.id) : false
  const youtubeUrl = selected ? safeYoutubeUrl(selected.youtubeUrl) : null
  const tutorialUrl = selected?.tutoUrl?.startsWith('https://') ? selected.tutoUrl : null

  useEffect(() => setEditorMode('closed'), [selectedId])

  const saveSong = (song: Song) => {
    if (editorMode === 'edit' && selected) onUpdateSong(selected.id, song)
    else onAddSong(song)
    setEditorMode('closed')
    onSelect(song.id)
  }

  const deleteSelected = () => {
    if (!selected) return
    if (window.confirm(`Supprimer « ${selected.title} » de tes morceaux personnels ?`)) {
      onDeleteSong(selected.id)
      onSelect(null)
    }
  }

  return (
    <div className="view">
      <div className="view-header with-action">
        <div><span className="eyebrow">Jouer et prendre plaisir</span><h2>Chansons</h2><p>Des tablatures compactes, ton métronome et tes liens YouTube.</p></div>
        <button type="button" className="button primary" onClick={() => setEditorMode(current => current === 'create' ? 'closed' : 'create')}>
          {editorMode === 'create' ? 'Fermer' : '+ Ajouter'}
        </button>
      </div>

      {(editorMode === 'create' || (editorMode === 'edit' && selected)) && (
        <SongEditor
          key={editorMode === 'edit' ? selected?.id : 'create'}
          initialSong={editorMode === 'edit' ? selected ?? undefined : undefined}
          onSave={saveSong}
          onCancel={() => setEditorMode('closed')}
        />
      )}

      {selected && (
        <article className="detail-card song-detail">
          <button type="button" className="close-button" onClick={() => onSelect(null)} aria-label="Fermer le détail">×</button>
          <div className="detail-title"><span aria-hidden="true">{selected.icon ?? '🎵'}</span><div><span className="eyebrow">{selected.style ?? selected.niveau}</span><h3>{selected.title}</h3><p>{selected.artist}{selected.year ? ` · ${selected.year}` : ''}</p></div></div>
          <div className="song-head-tools">
            <Metronome
              key={selected.id}
              compact
              initialBpm={selected.suggestedBpm ?? 80}
              title={`Métronome · ${selected.title}`}
              onBpmChange={bpm => onUpdateSong(selected.id, { suggestedBpm: bpm })}
            />
            <section className="tool-card song-links-panel">
              <span className="eyebrow">Ressources</span>
              <h3>Écouter & modifier</h3>
              {youtubeUrl ? (
                <a className="button youtube-button" href={youtubeUrl} target="_blank" rel="noreferrer">▶ Ouvrir YouTube</a>
              ) : (
                <p>Ajoute un lien YouTube pour retrouver facilement ta vidéo de référence.</p>
              )}
              {tutorialUrl && <a className="text-link" href={tutorialUrl} target="_blank" rel="noreferrer">Tutoriel externe <span aria-hidden="true">↗</span></a>}
              <button type="button" className="button primary" onClick={() => setEditorMode('edit')}>Modifier la chanson</button>
            </section>
          </div>
          <div className="song-meta">
            {selected.niveau && <span className="tag">{selected.niveau}</span>}
            {selected.position && <span className="tag">{selected.position} position</span>}
            {selected.suggestedBpm && <span className="tag">{selected.suggestedBpm} BPM</span>}
          </div>
          {selected.desc && <p className="detail-description">{selected.desc}</p>}
          {selected.tempoInfo && <p className="info-note">{selected.tempoInfo}</p>}
          {selected.tips && <p className="tip-note"><strong>Conseil :</strong> {selected.tips}</p>}
          <StatusPicker value={data.progress[selected.id]?.status ?? 0} onChange={status => onStatusChange(selected.id, status)} label={`Niveau de maîtrise de ${selected.title}`} />
          <TabList tabs={selected.tabs ?? []} />
          <div className="form-actions">
            <button type="button" className="button secondary" onClick={() => window.print()}>Imprimer</button>
            {isCustomSong && <button type="button" className="button danger" onClick={deleteSelected}>Supprimer</button>}
          </div>
        </article>
      )}

      {!selected && (
        <>
          <div className="filters">
            <label className="search-field"><span className="sr-only">Rechercher une chanson</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Titre, artiste, style…" /></label>
            <div className="filter-chips" role="group" aria-label="Filtrer par niveau">
              {levels.map(item => <button key={item} type="button" className={level === item ? 'chip active' : 'chip'} aria-pressed={level === item} onClick={() => setLevel(item)}>{item}</button>)}
            </div>
          </div>
          <div className="song-grid">
            {visibleSongs.map(song => (
              <button type="button" className="song-card" key={song.id} onClick={() => onSelect(song.id)}>
                <span className="song-card-icon" aria-hidden="true">{song.icon ?? '🎵'}</span>
                <span className="song-card-copy"><small>{song.artist}</small><strong>{song.title}</strong><span>{song.style ?? song.niveau}</span></span>
                <span className="song-card-footer"><StatusBadge status={data.progress[song.id]?.status ?? 0} /><span aria-hidden="true">→</span></span>
              </button>
            ))}
          </div>
          {visibleSongs.length === 0 && <p className="empty-state">Aucun morceau ne correspond à cette recherche.</p>}
        </>
      )}
    </div>
  )
}
