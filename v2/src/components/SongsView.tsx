import { useEffect, useMemo, useState } from 'react'
import { EXERCISES, SONGS } from '../data'
import { SONG_COURSES, withCourseDefault } from '../data/courses'
import { exerciseIdsForSong } from '../data/contentLinks'
import { safeYoutubeUrl, youtubeEmbedUrl, youtubeSearchUrl } from '../lib/youtube'
import type { AppData, Exercise, Song } from '../types'
import { AudioRecorder } from './AudioRecorder'
import { ScoreView } from './ScoreView'
import { SongEditor } from './SongEditor'
import { StatusBadge, StatusPicker } from './StatusPicker'
import { TabList } from './TabList'
import { YoutubePlayer } from './YoutubePlayer'

interface SongsViewProps {
  data: AppData
  selectedId: string | null
  onSelect: (id: string | null) => void
  onStatusChange: (id: string, status: number) => void
  onAddSong: (song: Song) => void
  onUpdateSong: (id: string, updates: Partial<Song>) => void
  onDeleteSong: (id: string) => void
  onOpenExercise?: (id: string) => void
}

type EditorMode = 'closed' | 'create' | 'edit'

const levels = ['Tous', 'Débutant', 'Intermédiaire', 'Avancé']

export function SongsView({ data, selectedId, onSelect, onStatusChange, onAddSong, onUpdateSong, onDeleteSong, onOpenExercise }: SongsViewProps) {
  const [level, setLevel] = useState('Tous')
  const [query, setQuery] = useState('')
  const [editorMode, setEditorMode] = useState<EditorMode>('closed')
  const [courseOpen, setCourseOpen] = useState(false)
  const songs = useMemo(() => [
    ...SONGS.map(song => withCourseDefault(song, data.songOverrides[song.id])),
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
  const hasExplicitCourse = selected?.youtubeUrl !== undefined
  const searchTerm = selected && typeof selected.yt === 'string' ? selected.yt : ''
  const courseUrl = youtubeUrl ?? (selected && !hasExplicitCourse && searchTerm ? youtubeSearchUrl(searchTerm) : null)
  const courseEmbed = courseUrl ? youtubeEmbedUrl(courseUrl) : null
  const matchingCourse = selected ? SONG_COURSES[selected.id] : undefined
  const courseDetails = matchingCourse && youtubeUrl === safeYoutubeUrl(matchingCourse.url) ? matchingCourse : undefined
  const scoreOverride = selected ? data.songOverrides[selected.id] : undefined
  const hasPersonalTabOverride = Boolean(scoreOverride && 'tabs' in scoreOverride && !scoreOverride.scoreMeasures)
  const scoreMeasures = scoreOverride?.scoreMeasures ?? selected?.scoreMeasures
  const scoreMeasureOffsets = scoreOverride?.scoreMeasureOffsets ?? selected?.scoreMeasureOffsets
  const scoreChords = scoreOverride?.scoreChords ?? selected?.scoreChords
  const tutorialUrl = selected?.tutoUrl?.startsWith('https://') ? selected.tutoUrl : null
  const linkedExercises = selected ? exerciseIdsForSong(selected.id)
    .map(id => EXERCISES.find(exercise => exercise.id === id))
    .filter((exercise): exercise is Exercise => exercise !== undefined) : []

  useEffect(() => {
    setEditorMode('closed')
    setCourseOpen(false)
  }, [selectedId])

  const saveSong = (song: Song) => {
    if (editorMode === 'edit' && selected) onUpdateSong(selected.id, song)
    else onAddSong(song)
    setEditorMode('closed')
    setCourseOpen(false)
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
        <div><span className="eyebrow">Jouer et prendre plaisir</span><h2>Chansons</h2><p>Des tablatures, ton métronome, tes cours et tes enregistrements.</p></div>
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
          <div className="song-head-tools song-head-tools-single">
            <section className="tool-card song-links-panel">
              <span className="eyebrow">Cours & ressources</span>
              <h3>Apprendre le morceau</h3>
              {courseUrl ? (
                <>
                  <button
                    type="button"
                    className={`button ${courseOpen ? 'secondary' : 'primary'}`}
                    aria-expanded={courseOpen}
                    onClick={() => setCourseOpen(value => !value)}
                  >
                    {courseOpen ? '■ Masquer le cours' : '▶ Voir le cours dans l’appli'}
                  </button>
                  <a className="text-link" href={courseUrl} target="_blank" rel="noreferrer">
                    {courseEmbed ? 'Ouvrir sur YouTube' : 'Ouvrir la recherche YouTube'} <span aria-hidden="true">↗</span>
                  </a>
                </>
              ) : (
                <p>Ajoute le lien d’une vidéo de cours pour la lire directement dans la fiche.</p>
              )}
              {tutorialUrl && <a className="text-link" href={tutorialUrl} target="_blank" rel="noreferrer">Tutoriel externe <span aria-hidden="true">↗</span></a>}
              <button type="button" className="button secondary" onClick={() => { setCourseOpen(false); setEditorMode('edit') }}>Modifier la chanson & le cours</button>
            </section>
          </div>
          {editorMode === 'closed' && courseOpen && courseUrl && (
            <section className="tool-card song-course-player" aria-label={`Cours vidéo de ${selected.title}`}>
              <div className="course-credit">
                <span className="eyebrow">{courseDetails ? 'Cours proposé' : courseEmbed ? 'Cours personnalisé' : 'Recherche YouTube'}</span>
                <strong>{courseDetails?.title ?? `${selected.title} — cours vidéo`}</strong>
                {courseDetails && <small>{courseDetails.creator}</small>}
              </div>
              <YoutubePlayer
                key={courseUrl}
                videoUrl={courseUrl}
                title={courseDetails?.title ?? `${selected.title} — cours`}
                searchHint="Ce lien est une recherche YouTube, pas une vidéo intégrable. Ouvre la recherche, choisis un cours, puis ajoute son lien direct avec « Modifier la chanson & le cours »."
              />
            </section>
          )}
          <div className="song-meta">
            {selected.niveau && <span className="tag">{selected.niveau}</span>}
            {selected.position && <span className="tag">{selected.position} position</span>}
            {typeof selected.meter === 'string' && <span className="tag">{selected.meter}</span>}
            {selected.suggestedBpm && <span className="tag">{selected.suggestedBpm} BPM</span>}
          </div>
          {selected.desc && <p className="detail-description">{selected.desc}</p>}
          {selected.tempoInfo && <p className="info-note">{selected.tempoInfo}</p>}
          {selected.tips && <p className="tip-note"><strong>Conseil :</strong> {selected.tips}</p>}
          {hasPersonalTabOverride && scoreMeasures && (
            <p className="info-note"><strong>Partition de référence :</strong> elle correspond à la version intégrée de l’application. Ta tablature personnelle reste affichée plus bas et peut être différente.</p>
          )}
          {scoreMeasures && (
            <ScoreView
              measures={scoreMeasures}
              chords={scoreChords ?? []}
              bpm={selected.suggestedBpm}
              title={selected.title}
              meter={typeof selected.meter === 'string' ? selected.meter : '4/4'}
              measureOffsets={scoreMeasureOffsets}
              sourceUrl={selected.scoreSourceUrl}
              sourceLabel={selected.scoreSourceLabel}
              license={selected.scoreLicense}
              licenseUrl={selected.scoreLicenseUrl}
            />
          )}
          {linkedExercises.length > 0 && onOpenExercise && (
            <section className="linked-content" aria-label={`Exercices liés à ${selected.title}`}>
              <span className="eyebrow">Exercices liés</span>
              <div className="linked-content-list">
                {linkedExercises.map(exercise => (
                  <button type="button" className="linked-content-button" key={exercise.id} onClick={() => onOpenExercise(exercise.id)}>
                    <span aria-hidden="true">↗</span>
                    <span><strong>{exercise.title}</strong><small>Ouvrir l’exercice associé</small></span>
                  </button>
                ))}
              </div>
            </section>
          )}
          <StatusPicker value={data.progress[selected.id]?.status ?? 0} onChange={status => onStatusChange(selected.id, status)} label={`Niveau de maîtrise de ${selected.title}`} />
          <AudioRecorder
            key={selected.id}
            exerciseId={`song-${selected.id}`}
            exerciseTitle={selected.title}
            emptyMessage="Aucune prise pour cette chanson."
          />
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
