import { useState } from 'react'
import { JAM_TRACKS } from '../data/jam'
import { BLUES_SCALES } from '../data/scaleContent'
import { IMPROVISATION_EXERCISES, IMPROVISATION_HARMONICA_KEYS, IMPROVISATION_KEYS, IMPROVISATION_PRINCIPLES } from '../data/improvisation'
import { getProgressStats } from '../lib/progress'
import type { AppData } from '../types'
import { AudioRecorder } from './AudioRecorder'
import { GlossaryText } from './GlossaryText'
import { StatusBadge, StatusPicker } from './StatusPicker'
import { YoutubePlayer } from './YoutubePlayer'

interface ImprovisationSectionProps {
  data: AppData
  onStatusChange: (id: string, status: number) => void
  onNoteChange: (id: string, note: string) => void
}

export function ImprovisationSection({ data, onStatusChange, onNoteChange }: ImprovisationSectionProps) {
  const [selectedTrackId, setSelectedTrackId] = useState(JAM_TRACKS[0].id)
  const [visiblePlayerId, setVisiblePlayerId] = useState<string | null>(null)
  const tracks = [...JAM_TRACKS, ...data.jamLinks]
  const selectedTrack = tracks.find(track => track.id === selectedTrackId) ?? tracks[0]
  const stats = getProgressStats(data.progress, IMPROVISATION_EXERCISES.map(exercise => exercise.id))

  return (
    <div className="impro-view">
      <section className="tool-card">
        <div className="section-heading"><div><span className="eyebrow">Tonalités et gammes</span><h3>Les clés de l’improvisation</h3></div><span className="tool-icon" aria-hidden="true">↗</span></div>
        <p><GlossaryText text="Pour un harmonica en Do, la position choisie détermine la tonalité et la note vers laquelle revenir." /></p>
        <div className="impro-key-grid">
          {IMPROVISATION_KEYS.map(item => (
            <article className="impro-key-card" key={item.position}>
              <span className="eyebrow">{item.position}</span>
              <h3>{item.key}</h3>
              <strong>{item.mode}</strong>
              <dl>
                <div><dt>Gamme</dt><dd>{item.notes}</dd></div>
                <div><dt>Note maison</dt><dd>{item.home}</dd></div>
                <div><dt>À utiliser pour</dt><dd>{item.use}</dd></div>
              </dl>
            </article>
          ))}
        </div>
        <div className="section-heading scale-subheading"><div><span className="eyebrow">Repères des méthodes analysées</span><h3>Gammes pentatoniques et blues</h3></div></div>
        <div className="impro-key-grid">
          {BLUES_SCALES.map(scale => (
            <article className="impro-key-card" key={scale.id}>
              <span className="eyebrow">{scale.position}</span>
              <h3>{scale.name}</h3>
              <strong>{scale.degrees}</strong>
              <dl>
                <div><dt>Notes</dt><dd>{scale.notes}</dd></div>
                <div><dt>À utiliser pour</dt><dd>{scale.use}</dd></div>
              </dl>
            </article>
          ))}
        </div>
        <p className="info-note"><GlossaryText text="Les bends ajoutent les blue notes à ces gammes. Commence par la note maison et quelques notes de l’accord avant d’élargir." /></p>
      </section>

      <section className="tool-card">
        <div className="section-heading"><div><span className="eyebrow">Changer d’harmonica</span><h3>Choisir la tonalité du jam</h3></div></div>
        <div className="key-table-wrapper">
          <table className="key-table">
            <caption>Correspondances entre l’harmonica, la position et la tonalité à jouer</caption>
            <thead><tr><th scope="col">Harmonica</th><th scope="col">1re position</th><th scope="col">2e position</th><th scope="col">3e position</th></tr></thead>
            <tbody>{IMPROVISATION_HARMONICA_KEYS.map(row => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th scope="row" key={`${row[0]}-${index}`}>{cell}</th> : <td key={`${row[0]}-${index}`}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="tool-card">
        <div className="section-heading"><div><span className="eyebrow">Six principes simples</span><h3>Improviser avec intention</h3></div></div>
        <div className="impro-principles">
          {IMPROVISATION_PRINCIPLES.map((principle, index) => (
            <article key={principle.title}><span>{index + 1}</span><div><strong>{principle.title}</strong><p><GlossaryText text={principle.text} /></p></div></article>
          ))}
        </div>
      </section>

      <section className="tool-card">
        <div className="section-heading"><div><span className="eyebrow">Avec le lecteur intégré</span><h3>Exercices d’improvisation</h3></div><span className="tag">{stats.mastered}/{stats.total} maîtrisés</span></div>
        <div className="impro-track-picker">
          <label className="field">
            <span>Backing track à utiliser</span>
            <select value={selectedTrackId} onChange={event => setSelectedTrackId(event.target.value)}>
              {tracks.map(track => <option key={track.id} value={track.id}>{track.title}{track.key ? ` · ${track.key}` : ''}{track.bpm ? ` · ${track.bpm} BPM` : ''}</option>)}
            </select>
          </label>
          <p>Choisis le morceau, puis ouvre-le dans l’exercice avec <strong>« <GlossaryText text="Voir avec le backing track" /> »</strong>. Appuie ensuite sur Play dans le lecteur YouTube, sans quitter la page.</p>
        </div>
        <div className="impro-exercise-list">
          {IMPROVISATION_EXERCISES.map(exercise => {
            const playerVisible = visiblePlayerId === exercise.id
            return (
              <article className="impro-exercise" key={exercise.id}>
                <div className="impro-exercise-header">
                  <div><span className="eyebrow">{exercise.duration} · {exercise.position}</span><h3><GlossaryText text={exercise.title} /></h3></div>
                  <StatusBadge status={data.progress[exercise.id]?.status ?? 0} />
                </div>
                <span className="tag">{exercise.tonality}</span>
                <p><GlossaryText text={exercise.objective} /></p>
                <button
                  type="button"
                  className="button secondary exercise-jam-toggle"
                  aria-expanded={playerVisible}
                  aria-controls={`jam-player-${exercise.id}`}
                  onClick={() => setVisiblePlayerId(current => current === exercise.id ? null : exercise.id)}
                >
                  {playerVisible ? '■ Masquer le backing track' : '▶ Voir avec le backing track'}
                </button>
                {playerVisible && (
                  <div className="exercise-jam-player" id={`jam-player-${exercise.id}`}>
                    <p>Morceau sélectionné : <strong>{selectedTrack.title}</strong></p>
                    <YoutubePlayer key={selectedTrack.id} videoUrl={selectedTrack.url} title={`${exercise.title} · ${selectedTrack.title}`} />
                  </div>
                )}
                <details className="impro-steps">
                  <summary>Voir les étapes</summary>
                  <ol className="steps-list">{exercise.steps.map((step, index) => <li key={index}><GlossaryText text={step} /></li>)}</ol>
                </details>
                <AudioRecorder exerciseId={exercise.id} exerciseTitle={exercise.title} />
                <StatusPicker value={data.progress[exercise.id]?.status ?? 0} onChange={status => onStatusChange(exercise.id, status)} label={`Niveau de maîtrise de ${exercise.title}`} />
                <label className="field">
                  <span>Ma note personnelle</span>
                  <textarea rows={2} value={data.progress[exercise.id]?.note ?? ''} placeholder="Ce qui fonctionne, ce que je veux retravailler…" onChange={event => onNoteChange(exercise.id, event.target.value)} />
                </label>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
