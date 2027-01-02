import { useEffect, useId, useState } from 'react'
import { ledgerSteps, parseMeter, scorePitch, scoreY, type ScorePitch } from '../lib/score'
import { noteDescription } from '../lib/tabs'
import type { TabNote } from '../types'

interface ScoreViewProps {
  measures: TabNote[][]
  chords?: string[]
  bpm?: number
  title?: string
  meter?: string
  measureOffsets?: number[]
  measuresPerSystem?: 2 | 4
  sourceUrl?: string
  sourceLabel?: string
  license?: string
  licenseUrl?: string
}

interface PositionedNote {
  note: TabNote
  pitch: ScorePitch | null
  measure: number
  noteIndex: number
  beats: number
  x: number
  y: number
  systemIndex: number
}

interface TieView {
  from: PositionedNote
  to: PositionedNote
  path: string
  continuation?: 'start' | 'end'
}

const MEASURE_WIDTH = 220
const STAFF_TOP = 110
const STAFF_BOTTOM = 174
const NAVY = '#172033'

function useMeasuresPerSystem(override?: 2 | 4): 2 | 4 {
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)')
    const update = () => setCompact(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return override ?? (compact ? 2 : 4)
}

function restSymbol(beats: number): string {
  if (beats >= 4) return '𝄻'
  if (beats >= 2) return '𝄼'
  if (beats === 0.5) return '𝄾'
  return '𝄽'
}

export function ScoreView({
  measures,
  chords = [],
  bpm,
  title = 'Partition',
  meter = '4/4',
  measureOffsets = [],
  measuresPerSystem,
  sourceUrl,
  sourceLabel = 'Source de la partition',
  license,
  licenseUrl
}: ScoreViewProps) {
  const id = useId()
  const perSystem = useMeasuresPerSystem(measuresPerSystem)
  const meterInfo = parseMeter(meter)
  const firstMeasureX = perSystem === 2 ? 130 : 170
  const width = firstMeasureX + perSystem * MEASURE_WIDTH + 60
  const systems = Array.from({ length: Math.ceil(measures.length / perSystem) }, (_, systemIndex) => {
    const start = systemIndex * perSystem
    const systemMeasures = measures.slice(start, start + perSystem)
    const notes = systemMeasures.flatMap((measure, localIndex): PositionedNote[] => {
      const measureIndex = start + localIndex
      let cursor = measureOffsets[measureIndex] ?? 0
      const measureX = firstMeasureX + localIndex * MEASURE_WIDTH
      return measure.map((note, noteIndex) => {
        const beats = note.beats ?? 1
        const x = measureX + ((cursor + beats / 2) / meterInfo.beats) * MEASURE_WIDTH
        cursor += beats
        const pitch = note.rest ? null : scorePitch(note)
        return {
          note,
          pitch,
          measure: measureIndex + 1,
          noteIndex,
          beats,
          x,
          y: pitch ? scoreY(pitch.step) : 148,
          systemIndex
        }
      })
    })
    return { start, systemMeasures, notes }
  })

  const tiesBySystem = new Map<number, TieView[]>()
  const addTie = (systemIndex: number, tie: TieView) => {
    tiesBySystem.set(systemIndex, [...(tiesBySystem.get(systemIndex) ?? []), tie])
  }
  const allNotes = systems.flatMap(system => system.notes)
  allNotes.forEach((note, noteIndex) => {
    if (note.note.tie !== 'start' || !note.pitch) return
    const target = allNotes.slice(noteIndex + 1).find(candidate => candidate.note.tie === 'stop' && candidate.pitch?.midi === note.pitch?.midi)
    if (!target?.pitch) return
    const above = note.pitch.step >= 4
    const startY = note.y + (above ? -12 : 12)
    const endY = target.y + (above ? -12 : 12)
    if (note.systemIndex === target.systemIndex) {
      const controlY = above ? Math.min(startY, endY) - 35 : Math.max(startY, endY) + 35
      const controlX = (note.x + target.x) / 2
      addTie(note.systemIndex, { from: note, to: target, path: `M ${note.x} ${startY} Q ${controlX} ${controlY} ${target.x} ${endY}` })
      return
    }
    const fromSystem = systems[note.systemIndex]
    const rightX = firstMeasureX + fromSystem.systemMeasures.length * MEASURE_WIDTH
    const leftX = firstMeasureX - 90
    const outgoingY = above ? startY - 18 : startY + 18
    const incomingY = above ? endY - 18 : endY + 18
    addTie(note.systemIndex, {
      from: note,
      to: target,
      continuation: 'start',
      path: `M ${note.x} ${startY} Q ${(note.x + rightX) / 2} ${outgoingY} ${rightX} ${startY}`
    })
    addTie(target.systemIndex, {
      from: note,
      to: target,
      continuation: 'end',
      path: `M ${leftX} ${endY} Q ${(leftX + target.x) / 2} ${incomingY} ${target.x} ${endY}`
    })
  })

  return (
    <section className="score-view" aria-label={`${title} — partition`} data-meter={meter} data-measures-per-system={perSystem}>
      <div className="score-view-header">
        <span className="eyebrow">Partition</span>
        <h3>{title}</h3>
      </div>
      {(sourceUrl || license) && (
        <div className="score-source">
          {license && (licenseUrl
            ? <a className="text-link" href={licenseUrl} target="_blank" rel="noreferrer">{license} <span aria-hidden="true">↗</span></a>
            : <span>{license}</span>)}
          {sourceUrl && <a className="text-link" href={sourceUrl} target="_blank" rel="noreferrer">{sourceLabel} <span aria-hidden="true">↗</span></a>}
        </div>
      )}
      {sourceUrl && <p className="score-adaptation-note">Adaptation harmonica simplifiée et originale ; la portée et la tablature utilisent les mêmes mesures.</p>}
      {systems.map((system, systemIndex) => {
        const titleId = `${id}-title-${systemIndex}`
        const descriptionId = `${id}-description-${systemIndex}`
        const end = Math.min(system.start + perSystem, measures.length)
        const systemEndX = firstMeasureX + system.systemMeasures.length * MEASURE_WIDTH + 10
        const ties = tiesBySystem.get(systemIndex) ?? []
        return (
          <figure className="score-system" key={system.start}>
            <figcaption>Mesures {system.start + 1}–{end}</figcaption>
            <div className="score-scroll">
              <svg className="score-svg" viewBox={`0 0 ${width} 250`} role="img" aria-labelledby={`${titleId} ${descriptionId}`}>
                <title id={titleId}>{`${title} — mesures ${system.start + 1} à ${end}`}</title>
                <desc id={descriptionId}>{`${system.notes.length} notes ou silences en ${meter}, avec durées et liaisons.`}</desc>
                {systemIndex === 0 && bpm && <text x={width - 190} y="30" className="score-tempo">{meterInfo.unit === 8 ? '♪' : '♩'} = {bpm}</text>}
                {[0, 1, 2, 3, 4].map(line => {
                  const y = STAFF_TOP + line * 16
                  return <line key={y} x1="30" y1={y} x2={systemEndX} y2={y} className="score-staff-line" />
                })}
                <text x="25" y="190" className="score-clef">𝄞</text>
                <text x={firstMeasureX - 55} y="140" className="score-time">{meterInfo.numerator}</text>
                <text x={firstMeasureX - 55} y="170" className="score-time">{meterInfo.unit}</text>
                {system.systemMeasures.map((_, localIndex) => {
                  const measureIndex = system.start + localIndex
                  const x = firstMeasureX + localIndex * MEASURE_WIDTH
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
                  if (!note.pitch) {
                    const dotted = note.beats === 1.5 || note.beats === 3
                    return (
                      <g className="score-rest" key={`${note.measure}-${note.noteIndex}`} data-measure={note.measure} data-beats={note.beats}>
                        <title>{noteDescription(note.note)}</title>
                        <text x={note.x} y="170" className="score-rest-symbol" textAnchor="middle">{restSymbol(note.beats)}{dotted ? '.' : ''}</text>
                      </g>
                    )
                  }
                  const down = note.pitch.step >= 4
                  const stemX = note.x + (down ? -8 : 8)
                  const stemEndY = note.y + (down ? 55 : -55)
                  const flagDirection = down ? 1 : -1
                  const dotted = note.beats === 1.5 || note.beats === 3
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
                        fill={note.beats < 2 ? NAVY : '#ffffff'}
                        stroke={NAVY}
                        strokeWidth="2.5"
                      />
                      {note.beats < 4 && (
                        <line
                          x1={stemX}
                          y1={note.y + (down ? 2 : -2)}
                          x2={stemX}
                          y2={stemEndY}
                          className="score-stem"
                        />
                      )}
                      {note.beats === 0.5 && (
                        <path
                          d={`M ${stemX} ${stemEndY} q 22 ${12 * flagDirection} 12 ${32 * flagDirection}`}
                          className="score-flag"
                        />
                      )}
                      {dotted && <circle cx={note.x + 17} cy={note.pitch.step % 2 === 0 ? note.y - 4 : note.y} r="2.5" fill={NAVY} className="score-dot" />}
                    </g>
                  )
                })}
                {ties.map(tie => (
                  <path
                    key={`${tie.from.measure}-${tie.from.noteIndex}-${tie.continuation ?? 'direct'}`}
                    d={tie.path}
                    className="score-tie"
                    data-from={tie.from.measure}
                    data-to={tie.to.measure}
                    data-continuation={tie.continuation}
                  />
                ))}
                {systemIndex === systems.length - 1 && <line x1={systemEndX - 2} y1={STAFF_TOP} x2={systemEndX - 2} y2={STAFF_BOTTOM} className="score-barline score-final-barline" />}
              </svg>
            </div>
          </figure>
        )
      })}
    </section>
  )
}
