import { describe, expect, it } from 'vitest'
import { bluesBarsForVariant } from '../lib/blues'
import { midiToFrequency } from '../lib/harmonica'
import {
  NOTE_TARGETS,
  POSITION_QUESTIONS,
  advancePitchStability,
  findNoteSolutions,
  formatNoteAnswer,
  gradeBluesAnswers,
  judgeFrequency,
  judgeNoteAnswer,
  nextDegree,
  playablePitchClasses
} from '../lib/training'

describe('exercices interactifs et correction automatique', () => {
  it('propose 24 questions de positions avec une seule bonne réponse par question', () => {
    expect(POSITION_QUESTIONS).toHaveLength(24)
    expect(new Set(POSITION_QUESTIONS.map(question => question.id)).size).toBe(24)
    for (const question of POSITION_QUESTIONS) {
      expect(question.choices).toHaveLength(4)
      expect(new Set(question.choices).size).toBe(4)
      expect(question.choices).toContain(question.answer)
      expect(question.explanation).toContain(question.answer)
    }
    expect(POSITION_QUESTIONS.find(question => question.id === 'Do-second')?.answer).toBe('Sol')
    expect(POSITION_QUESTIONS.find(question => question.id === 'Sol-third')?.answer).toBe('La mineur')
    expect(POSITION_QUESTIONS.find(question => question.id === 'Mi♭-first')?.answer).toBe('Mi♭')
  })

  it('corrige les douze mesures en grille standard et en Quick IV', () => {
    expect(nextDegree(null)).toBe('I')
    expect(nextDegree('I')).toBe('IV')
    expect(nextDegree('IV')).toBe('V')
    expect(nextDegree('V')).toBeNull()
    const standard = bluesBarsForVariant('standard').map(bar => bar.degree)
    const quick = bluesBarsForVariant('quick-iv').map(bar => bar.degree)
    expect(gradeBluesAnswers(standard, 'standard').every(Boolean)).toBe(true)
    expect(gradeBluesAnswers(quick, 'quick-iv').every(Boolean)).toBe(true)
    const compared = gradeBluesAnswers(standard, 'quick-iv')
    expect(compared.flatMap((result, index) => result ? [] : [index])).toEqual([1])
  })

  it('couvre les douze hauteurs et accepte les différentes solutions d’une note', () => {
    expect(playablePitchClasses()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    expect(NOTE_TARGETS).toHaveLength(12)
    const fSolutions = findNoteSolutions(5)
    expect(fSolutions).toHaveLength(3)
    expect(fSolutions).toContainEqual({ answer: { hole: 2, direction: 'd', bend: 2 }, midi: 65 })
    expect(fSolutions).toContainEqual({ answer: { hole: 5, direction: 'd', bend: 0 }, midi: 77 })
    expect(fSolutions).toContainEqual({ answer: { hole: 9, direction: 'd', bend: 0 }, midi: 89 })
    expect(findNoteSolutions(0)).toHaveLength(4)
  })

  it('valide les notes et bends justes et explique les réponses fausses ou impossibles', () => {
    expect(judgeNoteAnswer(0, { hole: 4, direction: 'b', bend: 0 })).toMatchObject({ kind: 'correct', midi: 72, note: 'Do5' })
    expect(judgeNoteAnswer(5, { hole: 2, direction: 'd', bend: 2 })).toMatchObject({ kind: 'correct', midi: 65, note: 'Fa4' })
    expect(judgeNoteAnswer(3, { hole: 8, direction: 'b', bend: 1 })).toMatchObject({ kind: 'correct', midi: 87 })
    expect(judgeNoteAnswer(8, { hole: 3, direction: 'd', bend: 3 })).toMatchObject({ kind: 'correct', midi: 68 })
    expect(judgeNoteAnswer(5, { hole: 2, direction: 'd', bend: 0 })).toMatchObject({ kind: 'wrong-note', midi: 67, note: 'Sol4' })
    expect(judgeNoteAnswer(0, { hole: 5, direction: 'd', bend: 1 })).toMatchObject({ kind: 'invalid-bend', maximum: 0, midi: null })
    expect(judgeNoteAnswer(0, { hole: 11, direction: 'd', bend: 0 }).kind).toBe('invalid-bend')
    expect(formatNoteAnswer({ hole: 2, direction: 'd', bend: 2 })).toBe('Trou 2 aspiré · bend −2')
  })

  it('juge la fréquence micro dans toutes les octaves avec une tolérance en cents', () => {
    expect(judgeFrequency(midiToFrequency(65), 5)).toMatchObject({ kind: 'correct', detectedNote: 'Fa4', cents: 0 })
    expect(judgeFrequency(midiToFrequency(77), 5)).toMatchObject({ kind: 'correct', detectedNote: 'Fa5', cents: 0 })
    expect(judgeFrequency(midiToFrequency(67), 5)).toMatchObject({ kind: 'wrong', detectedNote: 'Sol4' })
    expect(judgeFrequency(null, 5).kind).toBe('silence')
    const close = midiToFrequency(65) * 2 ** (45 / 1200)
    expect(judgeFrequency(close, 5)).toMatchObject({ kind: 'close', detectedNote: 'Fa4', cents: 45 })
    const accurate = midiToFrequency(65) * 2 ** (30 / 1200)
    expect(judgeFrequency(accurate, 5)).toMatchObject({ kind: 'correct', detectedNote: 'Fa4', cents: 30 })
  })

  it('exige trois analyses justes consécutives et réinitialise la série après une erreur', () => {
    const frequency = midiToFrequency(65)
    const first = advancePitchStability(0, frequency, 5)
    expect(first).toEqual({ streak: 1, validated: false })
    const second = advancePitchStability(first.streak, frequency, 5)
    expect(second).toEqual({ streak: 2, validated: false })
    expect(advancePitchStability(second.streak, frequency, 5)).toEqual({ streak: 0, validated: true })
    expect(advancePitchStability(2, midiToFrequency(67), 5)).toEqual({ streak: 0, validated: false })
    expect(advancePitchStability(2, null, 5)).toEqual({ streak: 0, validated: false })
  })
})
