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

export interface ScoreMeter {
  numerator: number
  unit: number
  beats: number
}

export function parseMeter(meter = '4/4'): ScoreMeter {
  const match = meter.match(/^(\d+)\/(\d+)$/)
  if (!match) throw new Error(`Mètre invalide : ${meter}`)
  const numerator = Number(match[1])
  const unit = Number(match[2])
  if (![1, 2, 4, 8, 16].includes(unit) || numerator < 1) throw new Error(`Mètre invalide : ${meter}`)
  return { numerator, unit, beats: numerator * 4 / unit }
}

export function pitchForMidi(midi: number): ScorePitch {
  const pitch = PITCHES[((midi % 12) + 12) % 12]
  const octave = Math.floor(midi / 12) - 1
  const step = octave * 7 + LETTER_STEPS[pitch.letter] - (4 * 7 + LETTER_STEPS.E)
  return { midi, name: pitch.name, accidental: pitch.accidental, octave, step }
}

export function scorePitch(note: TabNote): ScorePitch {
  const directions = ['b', 'd', 'bd', 'bb']
  if (note.rest || note.sep || note.gliss || note.h === undefined || Array.isArray(note.h) || !directions.includes(note.d ?? '')) {
    throw new Error('La portée prend en charge une note unique, soufflée, aspirée ou bendée.')
  }
  const hole = note.h
  const baseMidi = note.d === 'd' || note.d === 'bd' ? HARMONICA.drawMidi[hole - 1] : HARMONICA.blowMidi[hole - 1]
  if (baseMidi === undefined) throw new Error(`Trou harmonica invalide : ${hole}`)
  if (note.d !== 'bd' && note.d !== 'bb') return pitchForMidi(baseMidi)
  const bend = note.b ?? 1
  const maximum = HARMONICA.maxBendSemitones[note.d][hole - 1]
  if (!Number.isInteger(bend) || bend < 1 || bend > maximum) throw new Error(`Bend invalide sur le trou ${hole}`)
  return pitchForMidi(baseMidi + (note.d === 'bd' ? -bend : bend))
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
