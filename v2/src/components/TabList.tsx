import type { Tab } from '../types'
import { formatNote, noteDescription } from '../lib/tabs'

export function TabList({ tabs }: { tabs: Tab[] }) {
  if (tabs.length === 0) {
    return <p className="empty-state">Aucune tablature pour ce contenu.</p>
  }

  return (
    <div className="tab-list">
      {tabs.map((tab, tabIndex) => (
        <section className="tab-card" key={`${tab.label}-${tabIndex}`}>
          <div className="tab-card-header">
            <h4>{tab.label}</h4>
            {tab.section && <span className="tag">{tab.section}</span>}
          </div>
          <div className="tab-notes" aria-label={`Tablature : ${tab.label}`}>
            {tab.notes.map((note, noteIndex) => (
              note.sep ? (
                <span className="tab-separator" key={noteIndex} role="img" aria-label={noteDescription(note)}>|</span>
              ) : (
                <span
                  className={note.gliss ? 'tab-note gliss' : 'tab-note'}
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
          {tab.hint && <p className="tab-hint">{tab.hint}</p>}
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
