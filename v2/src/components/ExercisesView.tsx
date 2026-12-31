import { useCallback, useEffect, useMemo, useState } from 'react'
import { EXERCISES, GELLING_EXERCISES, GELLING_PHASES, PHASES, PROGRAM_EXERCISES, PROGRAM_PHASES, SONGS } from '../data'
import { BOOK_REFERENCES } from '../data/bookContent'
import { withCourseDefault } from '../data/courses'
import { songIdsForExercise } from '../data/contentLinks'
import { getProgressStats } from '../lib/progress'
import type { AppData, Exercise, Phase, Song } from '../types'
import { GlossaryText } from './GlossaryText'
import { ImprovisationSection } from './ImprovisationSection'
import { SongTabModal } from './SongTabModal'
import { StatusBadge, StatusPicker } from './StatusPicker'
import { TabList } from './TabList'
import { TrainingView } from './TrainingView'

interface ExercisesViewProps {
  data: AppData
  selectedId: string | null
  onSelect: (id: string | null) => void
  onStatusChange: (id: string, status: number) => void
  onNoteChange: (id: string, note: string) => void
  onOpenSong?: (id: string) => void
}

type ExerciseSection = 'program' | 'training' | 'gelling' | 'impro'

const levels = ['Tous', 'Débutant', 'Intermédiaire', 'Avancé']
const sections: { id: ExerciseSection; label: string; icon: string }[] = [
  { id: 'program', label: 'Programme', icon: '↗' },
  { id: 'training', label: 'Entraînement', icon: '✓' },
  { id: 'gelling', label: 'Peter Gelling', icon: '10' },
  { id: 'impro', label: 'Improvisation', icon: '✦' }
]

export function ExercisesView({ data, selectedId, onSelect, onStatusChange, onNoteChange, onOpenSong }: ExercisesViewProps) {
  const [section, setSection] = useState<ExerciseSection>(() => selectedId?.startsWith('gelling-') ? 'gelling' : 'program')
  const [level, setLevel] = useState('Tous')
  const [query, setQuery] = useState('')
  const [expandedPhase, setExpandedPhase] = useState<string | null>(PROGRAM_PHASES[0]?.id ?? null)
  const [tabSongId, setTabSongId] = useState<string | null>(null)
  const closeTabModal = useCallback(() => setTabSongId(null), [])
  const selected = EXERCISES.find(item => item.id === selectedId) ?? null
  const selectedPhase = PHASES.find(phase => phase.exercises.some(item => item.id === selectedId)) ?? null
  const availableSongs = useMemo(() => [
    ...SONGS.map(song => withCourseDefault(song, data.songOverrides[song.id])),
    ...data.customSongs,
    ...data.customLicks,
    ...data.customRiffs
  ], [data.customSongs, data.customLicks, data.customRiffs, data.songOverrides])
  const linkedSongs = selected ? songIdsForExercise(selected.id)
    .map(id => availableSongs.find(song => song.id === id))
    .filter((song): song is Song => song !== undefined) : []
  const tabSong = tabSongId ? availableSongs.find(song => song.id === tabSongId) ?? null : null
  const sectionDescription = section === 'program'
    ? `${PROGRAM_EXERCISES.length} exercices répartis par thème, avec les compléments et les repères de Harmonica For Dummies.`
    : section === 'gelling'
      ? `${GELLING_EXERCISES.length} leçons progressives de Peter Gelling, isolées dans leur propre onglet.`
      : section === 'training'
        ? 'Des défis avec correction immédiate pour retrouver les positions, les 12 mesures, les notes et les bends.'
        : 'Les tonalités, les principes et des exercices avec leur backing track intégré.'

  useEffect(() => {
    setTabSongId(null)
    if (!selectedId) return
    const phase = PHASES.find(item => item.exercises.some(exercise => exercise.id === selectedId))
    if (phase) {
      setExpandedPhase(phase.id)
      setSection(phase.id === 'method-blues' ? 'gelling' : 'program')
    }
    document.getElementById('exercise-detail')?.scrollIntoView({ block: 'start' })
  }, [selectedId])

  const visiblePhases = useMemo(() => {
    const sourcePhases = section === 'gelling' ? GELLING_PHASES : PROGRAM_PHASES
    return sourcePhases.map(phase => ({
      ...phase,
      exercises: phase.exercises.filter(exercise => {
        const matchesLevel = level === 'Tous' || phase.niveau === level
        const search = query.trim().toLocaleLowerCase('fr')
        const matchesQuery = !search || `${exercise.title} ${exercise.tag ?? ''}`.toLocaleLowerCase('fr').includes(search)
        return matchesLevel && matchesQuery
      })
    })).filter(phase => phase.exercises.length > 0)
  }, [level, query, section])

  const changeSection = (next: ExerciseSection) => {
    setSection(next)
    setTabSongId(null)
    setExpandedPhase(next === 'gelling' ? GELLING_PHASES[0]?.id ?? null : PROGRAM_PHASES[0]?.id ?? null)
    onSelect(null)
  }

  const renderDetail = (exercise: Exercise, phase: Phase) => (
    <section className="detail-card" id="exercise-detail" style={{ borderTopColor: phase.color }}>
      <button type="button" className="close-button" onClick={() => onSelect(null)} aria-label="Fermer le détail">×</button>
      <span className="eyebrow">{phase.subtitle} · {phase.niveau}</span>
      <div className="detail-title"><span aria-hidden="true">{exercise.icon}</span><div><h3><GlossaryText text={exercise.title} /></h3><p><GlossaryText text={exercise.tag ?? ''} /></p></div></div>
      {exercise.why && <p className="detail-description"><GlossaryText text={exercise.why} /></p>}
      {exercise.steps && exercise.steps.length > 0 && (
        <ol className="steps-list">{exercise.steps.map((step, index) => <li key={index}><GlossaryText text={step} /></li>)}</ol>
      )}
      {linkedSongs.length > 0 && (
        <section className="linked-content" aria-label={`Morceaux liés à ${exercise.title}`}>
          <span className="eyebrow">Morceaux liés</span>
          <div className="linked-content-list">
            {linkedSongs.map(song => (
              <button type="button" className="linked-content-button" key={song.id} aria-haspopup="dialog" onClick={() => setTabSongId(song.id)}>
                <span aria-hidden="true">♪</span>
                <span><strong>{song.title}</strong><small>Voir la tablature dans une fenêtre</small></span>
              </button>
            ))}
          </div>
        </section>
      )}
      <StatusPicker value={data.progress[exercise.id]?.status ?? 0} onChange={status => onStatusChange(exercise.id, status)} />
      <label className="field">
        <span>Ma note personnelle</span>
        <textarea rows={3} value={data.progress[exercise.id]?.note ?? ''} placeholder="Sensation, difficulté, prochain objectif…" onChange={event => onNoteChange(exercise.id, event.target.value)} />
      </label>
      {exercise.tabs && exercise.tabs.length > 0 && <TabList tabs={exercise.tabs} glossary />}
    </section>
  )

  return (
    <div className="view">
      <div className="view-header">
        <div><span className="eyebrow">Apprendre et improviser</span><h2>Exercices</h2><p>{sectionDescription}</p></div>
      </div>
      <nav className="tool-tabs" aria-label="Sections des exercices">
        {sections.map(item => (
          <button type="button" key={item.id} className={section === item.id ? 'tool-tab active' : 'tool-tab'} aria-pressed={section === item.id} onClick={() => changeSection(item.id)}>
            <span aria-hidden="true">{item.icon}</span>{item.label}
          </button>
        ))}
      </nav>

      {(section === 'program' || section === 'gelling') && <p className="glossary-help">Dans les consignes, clique sur un mot <strong>souligné</strong> pour afficher sa définition sans quitter la page.</p>}

      {(section === 'program' || section === 'gelling') && (
        <>
          <details className="book-source-note">
            <summary>Sources des compléments et adaptations</summary>
            <p>Les exercices et arrangements sont des créations originales. Les repères viennent des sommaires publics et des PDF fournis : <em>Harmonica For Dummies</em> (2e édition) et <em>Teach Yourself Blues Harmonica — 10 Easy Lessons</em>. Les tablatures simplifiées ne reproduisent pas les exemples complets des livres.</p>
            <div><a className="text-link" href={BOOK_REFERENCES.contentsUrl} target="_blank" rel="noreferrer">Consulter le sommaire public <span aria-hidden="true">↗</span></a><a className="text-link" href={BOOK_REFERENCES.audioUrl} target="_blank" rel="noreferrer">Ouvrir les ressources audio officielles <span aria-hidden="true">↗</span></a></div>
          </details>
          <div className="filters">
            <label className="search-field"><span className="sr-only">Rechercher un exercice</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Rechercher…" /></label>
            <div className="filter-chips" role="group" aria-label="Filtrer par niveau">
              {levels.map(item => <button key={item} type="button" className={level === item ? 'chip active' : 'chip'} aria-pressed={level === item} onClick={() => setLevel(item)}>{item}</button>)}
            </div>
          </div>

          {selected && selectedPhase && renderDetail(selected, selectedPhase)}

          <div className="phase-list">
            {visiblePhases.map(phase => {
              const expanded = expandedPhase === phase.id
              const stats = getProgressStats(data.progress, phase.exercises.map(item => item.id))
              return (
                <section className="phase-card" key={phase.id}>
                  <button type="button" className="phase-header" aria-expanded={expanded} aria-controls={`phase-${phase.id}`} onClick={() => setExpandedPhase(expanded ? null : phase.id)}>
                    <span className="phase-number" style={{ backgroundColor: phase.bg, color: phase.color }}>{phase.num}</span>
                    <span className="phase-title"><small>{phase.subtitle} · {phase.niveau}</small><strong>{phase.title}</strong><span>{stats.mastered}/{stats.total} maîtrisés</span></span>
                    <span className={expanded ? 'chevron expanded' : 'chevron'} aria-hidden="true">⌄</span>
                  </button>
                  {expanded && (
                    <div className="exercise-list" id={`phase-${phase.id}`}>
                      {phase.exercises.map(exercise => (
                        <button type="button" className="exercise-row" key={exercise.id} onClick={() => onSelect(exercise.id)}>
                          <span className="exercise-icon" aria-hidden="true">{exercise.icon}</span>
                          <span className="exercise-copy"><strong>{exercise.title}</strong><small>{exercise.tag}</small></span>
                          <StatusBadge status={data.progress[exercise.id]?.status ?? 0} />
                          <span aria-hidden="true">→</span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              )
            })}
          </div>
          {visiblePhases.length === 0 && <p className="empty-state">Aucun exercice ne correspond à cette recherche.</p>}
        </>
      )}
      {section === 'training' && <TrainingView />}
      {section === 'impro' && <ImprovisationSection data={data} onStatusChange={onStatusChange} onNoteChange={onNoteChange} />}
      <SongTabModal song={tabSong} onClose={closeTabModal} onOpenSong={onOpenSong} />
    </div>
  )
}
