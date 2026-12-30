import { useState } from 'react'
import type { AppData, JamLink } from '../types'
import { BendTrainer } from './BendTrainer'
import { BluesGrid } from './BluesGrid'
import { ChordsPositionsView } from './ChordsPositionsView'
import { HarmonicaChart } from './HarmonicaChart'
import { JamSection } from './JamSection'
import { LexiconView } from './LexiconView'
import { RhythmTrainer } from './RhythmTrainer'

interface ToolsViewProps {
  data: AppData
  onAddJamLink: (link: JamLink) => void
  onDeleteJamLink: (id: string) => void
  onMetronomeBpmChange?: (bpm: number) => void
}

type ToolSection = 'practice' | 'rhythm' | 'jam' | 'lexicon' | 'theory' | 'bends'

const sections: { id: ToolSection; label: string; icon: string }[] = [
  { id: 'practice', label: 'Pratique', icon: '♩' },
  { id: 'rhythm', label: 'Rythme', icon: '⏱' },
  { id: 'jam', label: 'Jam', icon: '♫' },
  { id: 'lexicon', label: 'Lexique', icon: '≡' },
  { id: 'theory', label: 'Accords & positions', icon: '🎸' },
  { id: 'bends', label: 'Notes & bends', icon: '🎯' }
]

export function ToolsView({ data, onAddJamLink, onDeleteJamLink, onMetronomeBpmChange }: ToolsViewProps) {
  const [section, setSection] = useState<ToolSection>('practice')

  return (
    <div className="view">
      <div className="view-header"><div><span className="eyebrow">Ta boîte à outils</span><h2>Pratiquer & comprendre</h2><p>Rythme, jam, théorie, lexique et entraînement aux bends. Le métronome reste dans le bandeau.</p></div></div>
      <nav className="tool-tabs" aria-label="Catégories d’outils">
        {sections.map(item => (
          <button type="button" key={item.id} className={section === item.id ? 'tool-tab active' : 'tool-tab'} aria-pressed={section === item.id} onClick={() => setSection(item.id)}>
            <span aria-hidden="true">{item.icon}</span>{item.label}
          </button>
        ))}
      </nav>

      {section === 'practice' && (
        <div className="tool-panel">
          <div className="tools-grid tools-grid-single">
            <section className="tool-card">
              <div className="section-heading"><div><span className="eyebrow">Session express</span><h3>Dix minutes utiles</h3></div><span className="tool-icon" aria-hidden="true">◷</span></div>
              <ol className="steps-list">
                <li><strong>2 minutes</strong> de sons longs et détendus, sans chercher la vitesse.</li>
                <li><strong>3 minutes</strong> avec le métronome du bandeau, à un tempo où tu restes précis.</li>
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
      {section === 'rhythm' && (
        <div className="tool-panel"><RhythmTrainer initialBpm={data.settings.metronomeBpm} onBpmChange={onMetronomeBpmChange} /></div>
      )}
      {section === 'jam' && <div className="tool-panel"><JamSection customLinks={data.jamLinks} onAdd={onAddJamLink} onDelete={onDeleteJamLink} /></div>}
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
