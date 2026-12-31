import { HARMONICA } from '../data'
import { BEND_TARGETS, midiToNote, type BendDirection } from '../lib/harmonica'

const holes = Array.from({ length: 10 }, (_, index) => index + 1)

function BendCells({ direction, hole }: { direction: BendDirection; hole: number }) {
  const targets = BEND_TARGETS.filter(target => target.direction === direction && target.hole === hole)
  if (targets.length === 0) return <span className="no-bend">—</span>
  return (
    <span className="bend-cells">
      {targets.map(target => (
        <span className="bend-chip" key={target.id} title={`${target.baseNote} → ${target.targetNote}`}>
          −{target.semitones} · {target.targetNote}
        </span>
      ))}
    </span>
  )
}

export function HarmonicaChart() {
  return (
    <div>
      <div className="section-heading"><div><span className="eyebrow">Accordage Richter</span><h3>Notes naturelles et bends</h3></div><span className="tool-icon" aria-hidden="true">🎵</span></div>
      <p>Harmonica diatonique en Do. Les bends font descendre la note naturelle d’un, deux ou trois demi-tons.</p>
      <div className="harmonica-map">
        <table className="harmonica-table">
          <caption>Notes de l’harmonica en Do, avec bends aspirés et soufflés</caption>
          <thead><tr><th scope="col">Trou</th>{holes.map(hole => <th scope="col" key={hole}>{hole}</th>)}</tr></thead>
          <tbody>
            <tr className="blow"><th scope="row">Souffler ↑</th>{HARMONICA.blowMidi.map((midi, index) => <td key={index}>{midiToNote(midi)}</td>)}</tr>
            <tr className="draw"><th scope="row">Aspirer ↓</th>{HARMONICA.drawMidi.map((midi, index) => <td key={index}>{midiToNote(midi)}</td>)}</tr>
            <tr className="bend-draw"><th scope="row">Bends aspirés ↓'</th>{holes.map(hole => <td key={hole}><BendCells direction="bd" hole={hole} /></td>)}</tr>
            <tr className="bend-blow"><th scope="row">Bends soufflés ↑'</th>{holes.map(hole => <td key={hole}><BendCells direction="bb" hole={hole} /></td>)}</tr>
          </tbody>
        </table>
      </div>
      <p className="info-note"><strong>Repères :</strong> bends aspirés aux trous 1 à 4 et 6 ; bends soufflés aux trous 8 à 10. Les trous 5 et 7 ne permettent pas de bend standard en accordage Richter : ne cherche pas de bend sur le 5 aspiré.</p>
    </div>
  )
}
