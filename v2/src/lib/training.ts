import { HARMONICA } from '../data'
import { POSITION_KEYS } from '../data/positionContent'
import { bluesBarsForVariant, type BluesVariant } from './blues'
import { frequencyToMidi, midiToNote, midiToPitchClass, pitchClassToNote } from './harmonica'
import type { HarmonicaData } from '../types'

export type Degree = 'I' | 'IV' | 'V'
export type NoteDirection = 'b' | 'd'

export interface PositionQuestion {
  id: string
  prompt: string
  choices: string[]
  answer: string
  explanation: string
}

export interface NoteAnswer {
  hole: number
  direction: NoteDirection
  bend: number
}

export interface NoteResolution {
  valid: boolean
  baseMidi: number | null
  midi: number | null
  maximum: number
}

export interface NoteJudgment extends NoteResolution {
  kind: 'correct' | 'wrong-note' | 'invalid-bend'
  note: string | null
}

export interface SolvedNote {
  answer: NoteAnswer
  midi: number
}

export type PitchJudgmentKind = 'silence' | 'correct' | 'close' | 'wrong'

export interface PitchJudgment {
  kind: PitchJudgmentKind
  detectedMidi: number | null
  detectedNote: string | null
  cents: number | null
  targetNote: string
}

const positionNames = [
  { key: 'first', label: '1re position', description: 'straight harp' },
  { key: 'second', label: '2e position', description: 'cross harp' },
  { key: 'third', label: '3e position', description: 'position mineure' }
] as const

export const POSITION_QUESTIONS: PositionQuestion[] = POSITION_KEYS.flatMap((row, rowIndex) =>
  positionNames.map((position, positionIndex) => {
    const answer = row[position.key]
    const values = POSITION_KEYS.map(item => item[position.key])
    const distractors = values.filter(value => value !== answer)
    const rawChoices = [
      answer,
      distractors[(rowIndex + positionIndex) % distractors.length],
      distractors[(rowIndex + positionIndex + 2) % distractors.length],
      distractors[(rowIndex + positionIndex + 4) % distractors.length]
    ]
    const shift = (rowIndex + positionIndex) % rawChoices.length
    const choices = [...rawChoices.slice(shift), ...rawChoices.slice(0, shift)]
    return {
      id: `${row.harmonica}-${position.key}`,
      prompt: `Sur un harmonica en ${row.harmonica}, quelle tonalité utilises-tu en ${position.label} (${position.description}) ?`,
      choices,
      answer,
      explanation: `Harmonica en ${row.harmonica} · ${position.label} : ${answer}. Retrouve ce couple dans la table des tonalités avant de chercher la note maison sur l’instrument.`
    }
  })
)

export const DEGREES: Degree[] = ['I', 'IV', 'V']

export function nextDegree(current: Degree | null): Degree | null {
  if (current === null) return 'I'
  const index = DEGREES.indexOf(current)
  return index === DEGREES.length - 1 ? null : DEGREES[index + 1]
}

export function gradeBluesAnswers(answers: (Degree | null)[], variant: BluesVariant): boolean[] {
  const expected = bluesBarsForVariant(variant).map(bar => bar.degree)
  return answers.map((answer, index) => answer === expected[index])
}

export function resolveNoteAnswer(answer: NoteAnswer, harmonica: HarmonicaData = HARMONICA): NoteResolution {
  if (!Number.isInteger(answer.hole) || answer.hole < 1 || answer.hole > 10 || !Number.isInteger(answer.bend) || answer.bend < 0) {
    return { valid: false, baseMidi: null, midi: null, maximum: 0 }
  }
  const index = answer.hole - 1
  const bendKey = answer.direction === 'b' ? 'bb' : 'bd'
  const baseMidi = answer.direction === 'b' ? harmonica.blowMidi[index] : harmonica.drawMidi[index]
  const maximum = harmonica.maxBendSemitones[bendKey][index]
  const valid = answer.bend <= maximum
  return { valid, baseMidi, midi: valid ? baseMidi - answer.bend : null, maximum }
}

export function judgeNoteAnswer(targetPitchClass: number, answer: NoteAnswer, harmonica: HarmonicaData = HARMONICA): NoteJudgment {
  const resolution = resolveNoteAnswer(answer, harmonica)
  if (!resolution.valid || resolution.midi === null) {
    return { ...resolution, kind: 'invalid-bend', note: null }
  }
  const correct = midiToPitchClass(resolution.midi) === midiToPitchClass(targetPitchClass)
  return {
    ...resolution,
    kind: correct ? 'correct' : 'wrong-note',
    note: midiToNote(resolution.midi)
  }
}

export function playablePitchClasses(harmonica: HarmonicaData = HARMONICA): number[] {
  const pitchClasses = new Set<number>()
  for (let hole = 1; hole <= 10; hole += 1) {
    for (const direction of ['b', 'd'] as NoteDirection[]) {
      const maximum = resolveNoteAnswer({ hole, direction, bend: 0 }, harmonica).maximum
      for (let bend = 0; bend <= maximum; bend += 1) {
        const resolution = resolveNoteAnswer({ hole, direction, bend }, harmonica)
        if (resolution.midi !== null) pitchClasses.add(midiToPitchClass(resolution.midi))
      }
    }
  }
  return [...pitchClasses].sort((a, b) => a - b)
}

export const NOTE_TARGETS = playablePitchClasses()

export function findNoteSolutions(targetPitchClass: number, harmonica: HarmonicaData = HARMONICA): SolvedNote[] {
  const solutions: SolvedNote[] = []
  for (let hole = 1; hole <= 10; hole += 1) {
    for (const direction of ['b', 'd'] as NoteDirection[]) {
      const maximum = resolveNoteAnswer({ hole, direction, bend: 0 }, harmonica).maximum
      for (let bend = 0; bend <= maximum; bend += 1) {
        const answer = { hole, direction, bend }
        const resolution = resolveNoteAnswer(answer, harmonica)
        if (resolution.midi !== null && midiToPitchClass(resolution.midi) === midiToPitchClass(targetPitchClass)) {
          solutions.push({ answer, midi: resolution.midi })
        }
      }
    }
  }
  return solutions
}

export function formatNoteAnswer(answer: NoteAnswer): string {
  const direction = answer.direction === 'b' ? 'soufflé' : 'aspiré'
  const bend = answer.bend > 0 ? ` · bend −${answer.bend}` : ' · naturel'
  return `Trou ${answer.hole} ${direction}${bend}`
}

export function judgeFrequency(frequency: number | null, targetPitchClass: number, tolerance = 35): PitchJudgment {
  const targetNote = pitchClassToNote(targetPitchClass)
  if (frequency === null || frequency <= 0) {
    return { kind: 'silence', detectedMidi: null, detectedNote: null, cents: null, targetNote }
  }
  const exactMidi = frequencyToMidi(frequency)
  const detectedMidi = Math.round(exactMidi)
  const cents = Math.round((exactMidi - detectedMidi) * 100)
  const detectedNote = midiToNote(detectedMidi)
  if (midiToPitchClass(detectedMidi) === midiToPitchClass(targetPitchClass)) {
    return {
      kind: Math.abs(cents) <= tolerance ? 'correct' : 'close',
      detectedMidi,
      detectedNote,
      cents,
      targetNote
    }
  }
  return { kind: 'wrong', detectedMidi, detectedNote, cents, targetNote }
}

export function advancePitchStability(streak: number, frequency: number | null, targetPitchClass: number, required = 3): { streak: number; validated: boolean } {
  if (judgeFrequency(frequency, targetPitchClass).kind !== 'correct') return { streak: 0, validated: false }
  const next = Math.max(0, streak) + 1
  return next >= Math.max(1, required)
    ? { streak: 0, validated: true }
    : { streak: next, validated: false }
}
