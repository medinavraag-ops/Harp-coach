import { HARMONICA_KEYS, type HarmonicaKey, type KeyboardExercise, type KeyboardRow } from '../data/keyboardContent'
import { midiToNote, midiToPitchClass, pitchClassToNote } from './harmonica'
import { resolveNoteAnswer, type NoteAnswer } from './training'

export interface KeyboardCell {
  id: string
  answer: NoteAnswer
  valid: boolean
  maximum: number
  midi: number | null
  note: string | null
}

export interface KeyboardJudgment {
  kind: 'correct' | 'wrong-note' | 'invalid-bend'
  maximum: number
  midi: number | null
  note: string | null
}

export function getHarmonicaKey(name: string): HarmonicaKey {
  return HARMONICA_KEYS.find(key => key.name === name) ?? HARMONICA_KEYS[0]
}

export function keyboardCellId(row: KeyboardRow, hole: number): string {
  return `${row.id}-${hole}`
}

export function getKeyboardCell(key: HarmonicaKey, row: KeyboardRow, hole: number): KeyboardCell {
  const answer = { hole, direction: row.direction, bend: row.bend }
  const resolution = resolveNoteAnswer(answer)
  const midi = resolution.midi === null ? null : resolution.midi + key.offset
  return {
    id: keyboardCellId(row, hole),
    answer,
    valid: resolution.valid,
    maximum: resolution.maximum,
    midi,
    note: midi === null ? null : midiToNote(midi)
  }
}

export function judgeKeyboardCell(key: HarmonicaKey, targetOffset: number, row: KeyboardRow, hole: number): KeyboardJudgment {
  const cell = getKeyboardCell(key, row, hole)
  if (!cell.valid || cell.midi === null) {
    return { kind: 'invalid-bend', maximum: cell.maximum, midi: null, note: null }
  }
  const correct = midiToPitchClass(cell.midi) === midiToPitchClass(targetOffset + key.offset)
  return {
    kind: correct ? 'correct' : 'wrong-note',
    maximum: cell.maximum,
    midi: cell.midi,
    note: cell.note
  }
}

export function keyboardTargetNotes(exercise: KeyboardExercise, key: HarmonicaKey): string[] {
  return exercise.offsets.map(offset => pitchClassToNote(offset + key.offset))
}
