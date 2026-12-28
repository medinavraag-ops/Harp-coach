import { BLUES_BARS } from '../data'

export function BluesGrid() {
  const rows = [0, 1, 2].map(row => BLUES_BARS.slice(row * 4, row * 4 + 4))
  return (
    <div className="blues-wrapper">
      <table className="blues-grid">
        <caption>Blues en Sol · 12 mesures · harmonica en Do, 2e position</caption>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map(bar => (
                <td key={bar.n} className={bar.turnaround ? 'turnaround' : ''}>
                  <span className="bar-number">Mesure {bar.n}</span>
                  <strong>{bar.degree}</strong>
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
