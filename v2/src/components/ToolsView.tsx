import { useState } from 'react'
import type { AppData, JamLink } from '../types'
import { BendTrainer } from './BendTrainer'
import { BluesGrid } from './BluesGrid'
import { ChordsPositionsView } from './ChordsPositionsView'
import { HarmonicaChart } from './HarmonicaChart'
import { ImprovisationSection } from './ImprovisationSection'
import { JamSection } from './JamSection'
import { LexiconView } from './LexiconView'
import { Metronome } from './Metronome'

interface ToolsViewProps {
  data: AppData
  onStatusChange: (id: string, status: number) => void
  onNoteChange: (id: string, note: string) => void
  onAddJamLink: (link: JamLink) => void
  onDeleteJamLink: (id: string) => void
}

type ToolSection = 'practice' | 'jam' | 'impro' | 'lexicon' | 'theory' | 'bends'

const sections: { id: ToolSection; label: string; icon: string }[] = [
  { id: 'practice', label: 'Pratique', icon: '♩' },
  { id: 'jam', label: 'Jam', icon: '♫' },
  { id: 'impro', label: 'Improvisation', icon: '✦' },
  { id: 'lexicon', label: 'Lexique', icon: '≡' },
  { id: 'theory', label: 'Accords & positions', icon: '🎸' },
  { id: 'bends', label: 'Notes & bends', icon: '🎯' }
]

export function ToolsView({ data, onStatusChange, onNoteChange, onAddJamLink, onDeleteJamLink }: ToolsViewProps) {
  const [section, setSection] = useState<ToolSection>('practice')

  return (
    <div className="view">
      <div className="view-header"><div><span className="eyebrow">Ta boîte à outils</span><h2>Pratiquer & comprendre</h2><p>Métronome, jam, improvisation, théorie et entraînement aux bends.</p></div></div>
      <nav className="tool-tabs" aria-label="Catégories d’outils">
        {sections.map(item => (
          <button type="button" key={item.id} className={section === item.id ? 'tool-tab active' : 'tool-tab'} aria-pressed={section === item.id} onClick={() => setSection(item.id)}>
            <span aria-hidden="true">{item.icon}</span>{item.label}
          </button>
        ))}
      </nav>

      {section === 'practice' && (
        <div className="tool-panel">
          <div className="tools-grid">
            <Metronome />
            <section className="tool-card">
              <div className="section-heading"><div><span className="eyebrow">Session express</span><h3>Dix minutes utiles</h3></div><span className="tool-icon" aria-hidden="true">◷</span></div>
              <ol className="steps-list">
                <li><strong>2 minutes</strong> de sons longs et détendus, sans chercher la vitesse.</li>
                <li><strong>3 minutes</strong> avec le métronome, à un tempo où tu restes précis.</li>
                <li><strong>3 minutes</strong> sur un exercice ou un morceau.</li>
                <li><strong>2 minutes</strong> pour jouer librement et terminer avec plaisir.</li>
              </ol>
              <p className="info-note">Augmente le tempo seulement lorsque le rythme et les notes restent propres.</p>
            </section>
          </div>
          <section className="tool-card blues-card">
            <div className="section-heading"><div><span className="eyebrow">Structure essentielle</span><h3>Blues en 12 mesures</h3></div><span className="tag">3 lignes × 4 colonnes</span></div>
            <BluesGrid />
          </section>
        </div>
      )}
      {section === 'jam' && <div className="tool-panel"><JamSection customLinks={data.jamLinks} onAdd={onAddJamLink} onDelete={onDeleteJamLink} /></div>}
      {section === 'impro' && <div className="tool-panel"><ImprovisationSection data={data} onStatusChange={onStatusChange} onNoteChange={onNoteChange} /></div>}
      {section === 'lexicon' && <div className="tool-panel"><LexiconView /></div>}
      {section === 'theory' && <div className="tool-panel"><ChordsPositionsView /></div>}
      {section === 'bends' && (
        <div className="tool-panel tool-stack">
          <section className="tool-card"><HarmonicaChart /></section>
          <BendTrainer />
        </div>
      )}
    </div>
  )
}
