import { BLUES_BARS } from '../data'

export function BluesGrid() {
  const rows = [0, 1, 2].map(row => BLUES_BARS.slice(row * 4, row * 4 + 4))
  return (
    <div className="blues-wrapper">
      <div className="blues-legend" aria-label="Légende des couleurs">
        <span className="legend-i"><strong>I</strong> tonique</span>
        <span className="legend-iv"><strong>IV</strong> sous-dominante</span>
        <span className="legend-v"><strong>V</strong> dominante</span>
      </div>
      <table className="blues-grid">
        <caption>Blues en Sol · 12 mesures · harmonica en Do, 2e position</caption>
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
