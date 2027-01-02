import { HARMONICA } from '../data'
import type { TabNote } from '../types'

const LETTER_STEPS: Record<string, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 }
const PITCHES = [
  { name: 'C', letter: 'C', accidental: '' },
  { name: 'C♯', letter: 'C', accidental: '♯' },
  { name: 'D', letter: 'D', accidental: '' },
  { name: 'D♯', letter: 'D', accidental: '♯' },
  { name: 'E', letter: 'E', accidental: '' },
  { name: 'F', letter: 'F', accidental: '' },
  { name: 'F♯', letter: 'F', accidental: '♯' },
  { name: 'G', letter: 'G', accidental: '' },
  { name: 'G♯', letter: 'G', accidental: '♯' },
  { name: 'A', letter: 'A', accidental: '' },
  { name: 'A♯', letter: 'A', accidental: '♯' },
  { name: 'B', letter: 'B', accidental: '' }
]

export interface ScorePitch {
  midi: number
  name: string
  accidental: string
  octave: number
  step: number
}

export function pitchForMidi(midi: number): ScorePitch {
  const pitch = PITCHES[((midi % 12) + 12) % 12]
  const octave = Math.floor(midi / 12) - 1
  const step = octave * 7 + LETTER_STEPS[pitch.letter] - (4 * 7 + LETTER_STEPS.E)
  return { midi, name: pitch.name, accidental: pitch.accidental, octave, step }
}

export function scorePitch(note: TabNote): ScorePitch {
  if (note.sep || note.gliss || note.h === undefined || Array.isArray(note.h) || (note.d !== 'b' && note.d !== 'd')) {
    throw new Error('La portée prend actuellement en charge une note naturelle unique, soufflée ou aspirée.')
  }
  const midi = note.d === 'd' ? HARMONICA.drawMidi[note.h - 1] : HARMONICA.blowMidi[note.h - 1]
  if (midi === undefined) throw new Error(`Trou harmonica invalide : ${note.h}`)
  return pitchForMidi(midi)
}

export function scoreY(step: number, bottomLine = 174, halfGap = 8): number {
  return bottomLine - step * halfGap
}

export function ledgerSteps(step: number): number[] {
  const steps: number[] = []
  if (step >= 10) {
    for (let current = 10; current <= step; current += 2) steps.push(current)
  }
  if (step <= -2) {
    for (let current = -2; current >= step; current -= 2) steps.push(current)
  }
  return steps
}
