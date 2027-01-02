import type { Tab } from '../types'
import { formatNote, noteDescription, noteTone } from '../lib/tabs'
import { GlossaryText } from './GlossaryText'

export function TabList({ tabs, glossary = false }: { tabs: Tab[]; glossary?: boolean }) {
  if (tabs.length === 0) {
    return <p className="empty-state">Aucune tablature pour ce contenu.</p>
  }

  return (
    <div className="tab-list">
      <div className="tab-legend" aria-label="Légende des tablatures">
        <span className="legend-blow">↑ Souffler</span>
        <span className="legend-draw">↓ Aspirer</span>
        <span className="legend-bend-draw">↓♭ Bend aspiré</span>
        <span className="legend-bend-blow">↑♭ Bend soufflé</span>
        <span className="legend-over">° Overblow / overdraw</span>
        <span className="legend-chord">1-3 Accord</span>
        <span className="legend-duration">² Temps long</span>
        <span className="legend-duration">ᵉ Croche</span>
        <span className="legend-duration">¹˙ Noire pointée</span>
        <span className="legend-duration">𝄽 Silence</span>
        <span className="legend-duration">‿ Liaison : ne pas réattaquer</span>
      </div>
      {tabs.map((tab, tabIndex) => (
        <section className="tab-card" key={`${tab.label}-${tabIndex}`}>
          <div className="tab-card-header">
            <h4>{glossary ? <GlossaryText text={tab.label} /> : tab.label}</h4>
            {tab.section && <span className="tag">{tab.section}</span>}
          </div>
          <div className="tab-notes" aria-label={`Tablature : ${tab.label}`}>
            {tab.notes.map((note, noteIndex) => (
              note.sep ? (
                <span className="tab-separator" key={noteIndex} role="img" aria-label={noteDescription(note)}>|</span>
              ) : (
                <span
                  className={`tab-note ${noteTone(note)}${Array.isArray(note.h) && note.h.length > 1 ? ' chord' : ''}`}
                  key={noteIndex}
                  role="img"
                  aria-label={noteDescription(note)}
                >
                  {formatNote(note)}
                </span>
              )
            ))}
          </div>
          {tab.lyric && <p className="tab-lyric">{tab.lyric}</p>}
          {tab.hint && <p className="tab-hint">{glossary ? <GlossaryText text={tab.hint} /> : tab.hint}</p>}
          {tab.sourceUrl && (
            <a className="text-link" href={tab.sourceUrl} target="_blank" rel="noreferrer">
              Source de la tablature <span aria-hidden="true">↗</span>
            </a>
          )}
        </section>
      ))}
    </div>
  )
}
