import { useState } from 'react'
import { DEFAULT_HARMONICA_KEY, HARMONICA_KEYS } from '../data/keyboardContent'
import { getHarmonicaKey } from '../lib/keyboard'
import { HarmonicaKeyboardTable } from './HarmonicaKeyboard'

export function HarmonicaChart() {
  const [keyName, setKeyName] = useState(DEFAULT_HARMONICA_KEY)
  const key = getHarmonicaKey(keyName)
  return (
    <div className="keyboard-reference">
      <div className="section-heading"><div><span className="eyebrow">Clavier de référence · Accordage Richter</span><h3>Notes naturelles et bends</h3></div><span className="tool-icon" aria-hidden="true">🎵</span></div>
      <p>Le clavier rempli affiche les 10 trous et les 8 lignes. Choisis la tonalité de ton harmonica pour transposer toutes les notes.</p>
      <label className="field keyboard-reference-key"><span>Tonalité de l’harmonica</span><select value={keyName} onChange={event => setKeyName(event.target.value)}>{HARMONICA_KEYS.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
      <HarmonicaKeyboardTable harmonicaKey={key} showNotes />
      <p className="info-note"><strong>Lecture :</strong> en haut, Bends soufflés ; au milieu, notes naturelles ; en bas, Bends aspirés. Les cases « — » sont impossibles en Richter standard.</p>
      <p className="info-note"><strong>Repères :</strong> bends aspirés aux trous 1 à 4 et 6 ; bends soufflés aux trous 8 à 10. Les trous 5 et 7 ne permettent pas de bend standard en accordage Richter : ne cherche pas de bend sur le 5 aspiré.</p>
    </div>
  )
}
