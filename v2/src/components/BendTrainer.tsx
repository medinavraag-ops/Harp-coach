import { useState } from 'react'
import { BEND_TARGETS, bendProgress, frequencyToNote, getBendStatus } from '../lib/harmonica'
import { usePitchMonitor } from '../lib/usePitchMonitor'

export function BendTrainer() {
  const [targetId, setTargetId] = useState('bd-4-1')
  const { active, frequency, error, start, stop } = usePitchMonitor()
  const target = BEND_TARGETS.find(item => item.id === targetId) ?? BEND_TARGETS[0]
  const status = getBendStatus(frequency, target)
  const progress = bendProgress(frequency, target)

  return (
    <section className="tool-card bend-trainer">
      <div className="section-heading"><div><span className="eyebrow">Accordeur & entraînement micro</span><h3>Viser les différents bends</h3></div><span className="tool-icon" aria-hidden="true">🎯</span></div>
      <p>Choisis une cible, joue d’abord la note naturelle, puis descends vers le bend sans forcer le souffle.</p>
      <div className="bend-target-grid">
        <label className="field">
          <span>Bend à travailler</span>
          <select value={targetId} onChange={event => setTargetId(event.target.value)}>
            <optgroup label="Bends aspirés">
              {BEND_TARGETS.filter(item => item.direction === 'bd').map(item => <option key={item.id} value={item.id}>Trou {item.hole} · bend {item.semitones} · {item.targetNote}</option>)}
            </optgroup>
            <optgroup label="Bends soufflés">
              {BEND_TARGETS.filter(item => item.direction === 'bb').map(item => <option key={item.id} value={item.id}>Trou {item.hole} · bend {item.semitones} · {item.targetNote}</option>)}
            </optgroup>
          </select>
        </label>
        <div className="target-note"><span>Objectif</span><strong>{target.targetNote}</strong><small>{target.baseNote} → {target.targetNote} · −{target.semitones} demi-ton{target.semitones > 1 ? 's' : ''}</small></div>
      </div>

      <div className={`bend-status ${status.kind}`}>
        <strong>{status.label}</strong>
        {frequency !== null && status.cents !== null && <span>Écart à la cible : {status.cents >= 0 ? '+' : ''}{Math.round(status.cents)} cents</span>}
      </div>
      <div className="pitch-display"><strong>{frequency === null ? '—' : frequencyToNote(frequency)}</strong><span>{frequency === null ? 'En attente d’une note' : `${frequency.toFixed(1)} Hz`}</span></div>
      <div className="bend-gauge" aria-hidden="true">
        <span className="gauge-natural-zone" />
        <span className="gauge-target-zone" />
        {frequency !== null && <span className="gauge-marker" style={{ left: `${progress}%` }} />}
      </div>
      <div className="gauge-labels"><span>{target.baseNote}<small>naturelle</small></span><span>{target.targetNote}<small>bend</small></span></div>
      <button type="button" className={active ? 'button stop bend-micro-button' : 'button primary bend-micro-button'} aria-pressed={active} onClick={active ? stop : start}>
        {active ? '■ Arrêter le micro' : '🎤 Activer le micro'}
      </button>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="bend-help">
        <ol className="steps-list">
          <li>Pense « Eee → Ooh → Eee » : la langue recule pour descendre, puis revient.</li>
          <li>Commence par le Draw 4, puis explore les trous 2 et 3 et les bends soufflés.</li>
          <li>Si la note ne descend pas, repositionne la langue au lieu d’aspirer ou de souffler plus fort.</li>
        </ol>
        <p className="info-note">Le micro mesure la hauteur et t’aide à viser la note. Il ne règle pas physiquement les languettes de l’harmonica. Une connexion HTTPS et ton autorisation sont nécessaires.</p>
      </div>
    </section>
  )
}
