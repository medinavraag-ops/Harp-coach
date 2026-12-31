import { useState } from 'react'
import { BLUES_BARS } from '../data'
import type { BluesBar } from '../types'

export type BluesVariant = 'standard' | 'quick-iv'

export function bluesBarsForVariant(variant: BluesVariant): BluesBar[] {
  return BLUES_BARS.map(bar => variant === 'quick-iv' && bar.n === 2
    ? { ...bar, degree: 'IV', chord: 'Do', key: 'C', home: 'Blow 4' }
    : bar)
}

export function BluesGrid() {
  const [variant, setVariant] = useState<BluesVariant>('standard')
  const bars = bluesBarsForVariant(variant)
  const rows = [0, 1, 2].map(row => bars.slice(row * 4, row * 4 + 4))
  return (
    <div className="blues-wrapper">
      <div className="filter-chips blues-variant" role="group" aria-label="Variante de la grille de blues">
        <button type="button" className={variant === 'standard' ? 'chip active' : 'chip'} aria-pressed={variant === 'standard'} onClick={() => setVariant('standard')}>Grille standard</button>
        <button type="button" className={variant === 'quick-iv' ? 'chip active' : 'chip'} aria-pressed={variant === 'quick-iv'} onClick={() => setVariant('quick-iv')}>Variante Quick IV</button>
      </div>
      <p className="info-note">{variant === 'quick-iv' ? 'Quick IV : la mesure 2 passe au IV avant de revenir au I en mesure 3. Les autres mesures restent identiques.' : 'Grille standard : I × 4, IV × 2, I × 2, V, IV, I, V. Active Quick IV pour comparer la variante de la mesure 2.'}</p>
      <div className="blues-legend" aria-label="Légende des couleurs">
        <span className="legend-i"><strong>I</strong> tonique</span>
        <span className="legend-iv"><strong>IV</strong> sous-dominante</span>
        <span className="legend-v"><strong>V</strong> dominante</span>
      </div>
      <table className="blues-grid">
        <caption>Blues en Sol · 12 mesures · harmonica en Do, 2e position · {variant === 'quick-iv' ? 'Quick IV mesure 2' : 'grille standard'}</caption>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map(bar => (
                <td key={bar.n} className={`degree-${bar.degree.toLowerCase()}${bar.turnaround ? ' turnaround' : ''}`}>
                  <span className="bar-number">Mesure {bar.n}</span>
                  <strong className="degree-badge">{bar.degree}</strong>
                  <span>{bar.chord} · {bar.key}</span>
                  <small>{bar.home}</small>
                  {bar.turnaround && <small>Turnaround</small>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
