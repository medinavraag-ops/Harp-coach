import { useId } from 'react'
import { ledgerSteps, scorePitch, scoreY, type ScorePitch } from '../lib/score'
import { noteDescription } from '../lib/tabs'
import type { TabNote } from '../types'

interface ScoreViewProps {
  measures: TabNote[][]
  chords?: string[]
  bpm?: number
  title?: string
}

interface PositionedNote {
  note: TabNote
  pitch: ScorePitch
  measure: number
  noteIndex: number
  beats: number
  x: number
  y: number
}

const MEASURE_WIDTH = 220
const FIRST_MEASURE_X = 170
const STAFF_TOP = 110
const STAFF_BOTTOM = 174
const NAVY = '#172033'

export function ScoreView({ measures, chords = [], bpm, title = 'Partition' }: ScoreViewProps) {
  const id = useId()
  const systems = Array.from({ length: Math.ceil(measures.length / 4) }, (_, systemIndex) => {
    const start = systemIndex * 4
    const systemMeasures = measures.slice(start, start + 4)
    const notes = systemMeasures.flatMap((measure, localIndex): PositionedNote[] => {
      let cursor = 0
      const measureX = FIRST_MEASURE_X + localIndex * MEASURE_WIDTH
      return measure.map((note, noteIndex) => {
        const beats = note.beats ?? 1
        const x = measureX + ((cursor + beats / 2) / 4) * MEASURE_WIDTH
        cursor += beats
        const pitch = scorePitch(note)
        return { note, pitch, measure: start + localIndex + 1, noteIndex, beats, x, y: scoreY(pitch.step) }
      })
    })
    return { start, systemMeasures, notes }
  })

  return (
    <section className="score-view" aria-label={`${title} — partition`}>
      <div className="score-view-header">
        <span className="eyebrow">Partition</span>
        <h3>{title}</h3>
      </div>
      {systems.map((system, systemIndex) => {
        const titleId = `${id}-title-${systemIndex}`
        const descriptionId = `${id}-description-${systemIndex}`
        const end = Math.min(system.start + 4, measures.length)
        const ties = system.notes.flatMap((note, noteIndex) => {
          if (note.note.tie !== 'start') return []
          const target = system.notes.slice(noteIndex + 1).find(candidate => candidate.note.tie === 'stop')
          if (!target) return []
          const above = note.pitch.step >= 4
          const startY = note.y + (above ? -12 : 12)
          const endY = target.y + (above ? -12 : 12)
          const controlY = above ? Math.min(startY, endY) - 35 : Math.max(startY, endY) + 35
          const controlX = (note.x + target.x) / 2
          return [{ from: note, to: target, path: `M ${note.x} ${startY} Q ${controlX} ${controlY} ${target.x} ${endY}` }]
        })

        return (
          <figure className="score-system" key={system.start}>
            <figcaption>Mesures {system.start + 1}–{end}</figcaption>
            <div className="score-scroll">
              <svg className="score-svg" viewBox="0 0 1100 250" role="img" aria-labelledby={`${titleId} ${descriptionId}`}>
                <title id={titleId}>{`${title} — mesures ${system.start + 1} à ${end}`}</title>
                <desc id={descriptionId}>{`${system.notes.length} notes en 4/4, avec durées et liaisons.`}</desc>
                {systemIndex === 0 && bpm && <text x="900" y="30" className="score-tempo">♩ = {bpm}</text>}
                {[0, 1, 2, 3, 4].map(line => {
                  const y = STAFF_TOP + line * 16
                  return <line key={y} x1="30" y1={y} x2="1060" y2={y} className="score-staff-line" />
                })}
                <text x="25" y="190" className="score-clef">𝄞</text>
                <text x="115" y="140" className="score-time">4</text>
                <text x="115" y="170" className="score-time">4</text>
                {system.systemMeasures.map((_, localIndex) => {
                  const measureIndex = system.start + localIndex
                  const x = FIRST_MEASURE_X + localIndex * MEASURE_WIDTH
                  const chord = chords[measureIndex]
                  const showChord = chord && (localIndex === 0 || chord !== chords[measureIndex - 1])
                  return (
                    <g key={measureIndex}>
                      <text x={x} y="58" className="score-measure-number">{measureIndex + 1}</text>
                      {showChord && <text x={x + 8} y="30" className="score-chord">{chord}</text>}
                      <line x1={x + MEASURE_WIDTH} y1={STAFF_TOP} x2={x + MEASURE_WIDTH} y2={STAFF_BOTTOM} className="score-barline" />
                    </g>
                  )
                })}
                {system.notes.map(note => {
                  const down = note.pitch.step >= 4
                  const stemX = note.x + (down ? -8 : 8)
                  return (
                    <g
                      className="score-note"
                      key={`${note.measure}-${note.noteIndex}`}
                      data-measure={note.measure}
                      data-beats={note.beats}
                      data-tie={note.note.tie}
                    >
                      <title>{`${noteDescription(note.note)} · ${note.pitch.name}${note.pitch.octave}`}</title>
                      {ledgerSteps(note.pitch.step).map(step => {
                        const y = scoreY(step)
                        return <line key={step} x1={note.x - 15} y1={y} x2={note.x + 15} y2={y} className="score-ledger" />
                      })}
                      {note.pitch.accidental && <text x={note.x - 25} y={note.y + 5} className="score-accidental">{note.pitch.accidental}</text>}
                      <ellipse
                        cx={note.x}
                        cy={note.y}
                        rx="10"
                        ry="7"
                        transform={`rotate(-15 ${note.x} ${note.y})`}
                        fill={note.beats === 1 ? NAVY : '#ffffff'}
                        stroke={NAVY}
                        strokeWidth="2.5"
                      />
                      {note.beats < 4 && (
                        <line
                          x1={stemX}
                          y1={note.y + (down ? 2 : -2)}
                          x2={stemX}
                          y2={note.y + (down ? 55 : -55)}
                          className="score-stem"
                        />
                      )}
                      {note.beats === 3 && <circle cx={note.x + 17} cy={note.pitch.step % 2 === 0 ? note.y - 4 : note.y} r="2.5" fill={NAVY} className="score-dot" />}
                    </g>
                  )
                })}
                {ties.map(tie => (
                  <path
                    key={`${tie.from.measure}-${tie.from.noteIndex}`}
                    d={tie.path}
                    className="score-tie"
                    data-from={tie.from.measure}
                    data-to={tie.to.measure}
                  />
                ))}
                {systemIndex === systems.length - 1 && <line x1="1058" y1={STAFF_TOP} x2="1058" y2={STAFF_BOTTOM} className="score-barline score-final-barline" />}
              </svg>
            </div>
          </figure>
        )
      })}
    </section>
  )
}
