import { useEffect, useMemo, useState } from 'react'
import { PHASES } from '../data'
import { getProgressStats } from '../lib/progress'
import type { AppData, Exercise, JamLink, Phase } from '../types'
import { ImprovisationSection } from './ImprovisationSection'
import { JamSection } from './JamSection'
import { StatusBadge, StatusPicker } from './StatusPicker'
import { TabList } from './TabList'

interface ExercisesViewProps {
  data: AppData
  selectedId: string | null
  onSelect: (id: string | null) => void
  onStatusChange: (id: string, status: number) => void
  onNoteChange: (id: string, note: string) => void
  onAddJamLink: (link: JamLink) => void
  onDeleteJamLink: (id: string) => void
}

type ExerciseSection = 'program' | 'jam' | 'impro'

const levels = ['Tous', 'Débutant', 'Intermédiaire', 'Avancé']
const sections: { id: ExerciseSection; label: string; icon: string }[] = [
  { id: 'program', label: 'Programme', icon: '↗' },
  { id: 'jam', label: 'Jam', icon: '♫' },
  { id: 'impro', label: 'Improvisation', icon: '✦' }
]

export function ExercisesView({ data, selectedId, onSelect, onStatusChange, onNoteChange, onAddJamLink, onDeleteJamLink }: ExercisesViewProps) {
  const [section, setSection] = useState<ExerciseSection>('program')
  const [level, setLevel] = useState('Tous')
  const [query, setQuery] = useState('')
  const [expandedPhase, setExpandedPhase] = useState<string | null>(PHASES[0]?.id ?? null)
  const selected = PHASES.flatMap(phase => phase.exercises).find(item => item.id === selectedId) ?? null
  const selectedPhase = PHASES.find(phase => phase.exercises.some(item => item.id === selectedId)) ?? null

  useEffect(() => {
    if (!selectedId) return
    const phase = PHASES.find(item => item.exercises.some(exercise => exercise.id === selectedId))
    if (phase) setExpandedPhase(phase.id)
    document.getElementById('exercise-detail')?.scrollIntoView({ block: 'start' })
  }, [selectedId])

  const visiblePhases = useMemo(() => PHASES.map(phase => ({
    ...phase,
    exercises: phase.exercises.filter(exercise => {
      const matchesLevel = level === 'Tous' || phase.niveau === level
      const search = query.trim().toLocaleLowerCase('fr')
      const matchesQuery = !search || `${exercise.title} ${exercise.tag ?? ''}`.toLocaleLowerCase('fr').includes(search)
      return matchesLevel && matchesQuery
    })
  })).filter(phase => phase.exercises.length > 0), [level, query])

  const changeSection = (next: ExerciseSection) => {
    setSection(next)
    if (next !== 'program') onSelect(null)
  }

  const renderDetail = (exercise: Exercise, phase: Phase) => (
    <section className="detail-card" id="exercise-detail" style={{ borderTopColor: phase.color }}>
      <button type="button" className="close-button" onClick={() => onSelect(null)} aria-label="Fermer le détail">×</button>
      <span className="eyebrow">{phase.subtitle} · {phase.niveau}</span>
      <div className="detail-title"><span aria-hidden="true">{exercise.icon}</span><div><h3>{exercise.title}</h3><p>{exercise.tag}</p></div></div>
      {exercise.why && <p className="detail-description">{exercise.why}</p>}
      {exercise.steps && exercise.steps.length > 0 && (
        <ol className="steps-list">{exercise.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
      )}
      <StatusPicker value={data.progress[exercise.id]?.status ?? 0} onChange={status => onStatusChange(exercise.id, status)} />
      <label className="field">
        <span>Ma note personnelle</span>
        <textarea rows={3} value={data.progress[exercise.id]?.note ?? ''} placeholder="Sensation, difficulté, prochain objectif…" onChange={event => onNoteChange(exercise.id, event.target.value)} />
      </label>
      {exercise.tabs && exercise.tabs.length > 0 && <TabList tabs={exercise.tabs} />}
    </section>
  )

  return (
    <div className="view">
      <div className="view-header">
        <div><span className="eyebrow">Apprendre, jouer et improviser</span><h2>Exercices</h2><p>{section === 'program' ? '48 exercices pour construire un son juste, détendu et musical.' : section === 'jam' ? 'Des backing tracks et tes liens YouTube pour jouer avec d’autres musiciens.' : 'Les tonalités, les principes et des exercices pour créer tes propres solos.'}</p></div>
      </div>
      <nav className="tool-tabs exercise-tabs" aria-label="Sections des exercices">
        {sections.map(item => (
          <button type="button" key={item.id} className={section === item.id ? 'tool-tab active' : 'tool-tab'} aria-pressed={section === item.id} onClick={() => changeSection(item.id)}>
            <span aria-hidden="true">{item.icon}</span>{item.label}
          </button>
        ))}
      </nav>

      {section === 'program' && (
        <>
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
      {section === 'jam' && <JamSection customLinks={data.jamLinks} onAdd={onAddJamLink} onDelete={onDeleteJamLink} />}
      {section === 'impro' && <ImprovisationSection data={data} onStatusChange={onStatusChange} onNoteChange={onNoteChange} />}
    </div>
  )
}
