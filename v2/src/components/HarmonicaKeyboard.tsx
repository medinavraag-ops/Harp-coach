import { KEYBOARD_ROWS, type HarmonicaKey, type KeyboardRow } from '../data/keyboardContent'
import { getKeyboardCell, type KeyboardJudgment } from '../lib/keyboard'

const HOLES = Array.from({ length: 10 }, (_, index) => index + 1)

export interface KeyboardCellFeedback {
  id: string
  kind: KeyboardJudgment['kind']
}

interface HarmonicaKeyboardTableProps {
  harmonicaKey: HarmonicaKey
  showNotes: boolean
  accepted?: string[]
  lastCell?: KeyboardCellFeedback | null
  disabled?: boolean
  onCellClick?: (row: KeyboardRow, hole: number) => void
}

function NoteLabel({ note }: { note: string }) {
  const match = note.match(/^(.*?)(-?\d+)$/)
  if (!match) return <>{note}</>
  return <>{match[1]}<span className="keyboard-octave">{match[2]}</span></>
}

export function HarmonicaKeyboardTable({ harmonicaKey, showNotes, accepted = [], lastCell = null, disabled = false, onCellClick }: HarmonicaKeyboardTableProps) {
  return (
    <div className="keyboard-scroll">
      <table className="keyboard-table keyboard-table-responsive">
        <caption>Harmonica en {harmonicaKey.name} · 10 colonnes · 8 lignes</caption>
        <thead><tr><th scope="col">Ligne</th>{HOLES.map(hole => <th scope="col" key={hole}>{hole}</th>)}</tr></thead>
        <tbody>{KEYBOARD_ROWS.map(row => (
          <tr key={row.id} className={`keyboard-row group-${row.group}`}><th scope="row">{row.label}</th>{HOLES.map(hole => {
            const cell = getKeyboardCell(harmonicaKey, row, hole)
            const isAccepted = accepted.includes(cell.id)
            const isLast = lastCell?.id === cell.id
            const revealed = showNotes || isAccepted || isLast
            const invalidVisible = !cell.valid && (showNotes || isLast)
            const className = `keyboard-cell group-${row.group} ${invalidVisible ? 'invalid' : ''} ${isAccepted ? 'accepted' : ''} ${isLast ? `last-${lastCell?.kind ?? ''}` : ''} ${onCellClick ? '' : 'static'}`
            const content = <>
              <strong>{revealed ? cell.note ? <NoteLabel note={cell.note} /> : '—' : ''}</strong>
              <small>{isLast && lastCell?.kind !== 'correct' ? '×' : isAccepted ? '✓' : revealed && !cell.valid ? '—' : ''}</small>
            </>
            return (
              <td key={cell.id}>{onCellClick ? (
                <button type="button" className={className} data-cell-id={cell.id} aria-label={`Trou ${hole}, ${row.label} : ${revealed ? cell.note ?? 'bend impossible' : 'case vide'}`} aria-pressed={isAccepted} disabled={disabled} onClick={() => onCellClick(row, hole)}>{content}</button>
              ) : (
                <span className={className} data-cell-id={cell.id}>{content}</span>
              )}</td>
            )
          })}</tr>
        ))}</tbody>
      </table>
    </div>
  )
}
