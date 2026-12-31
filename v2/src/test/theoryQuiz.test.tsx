import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TheoryQuiz } from '../components/TrainingView'
import { CHORD_QUESTIONS, HOME_POSITION_QUESTIONS, THEORY_POSITION_QUESTIONS } from '../lib/theoryQuiz'

const clean = (html: string) => html.replace(/<!-- -->/g, '')
const pitchClasses: Record<string, number> = {
  'Do': 0, 'Do♯': 1, 'Ré': 2, 'Ré♯': 3, 'Mi♭': 3, 'Mi': 4,
  'Fa': 5, 'Fa♯': 6, 'Sol': 7, 'Sol♯': 8, 'La': 9, 'La♯': 10,
  'Si♭': 10, 'Si': 11
}

function chordPitches(spelling: string): number[] {
  return spelling.split('–').map(note => {
    const pitch = pitchClasses[note]
    if (pitch === undefined) throw new Error(`Note inconnue : ${note}`)
    return pitch
  }).sort((a, b) => a - b)
}

describe('quiz sur les accords et les positions', () => {
  it('propose 48 questions de positions et 24 questions d’accords sans doublon', () => {
    expect(THEORY_POSITION_QUESTIONS).toHaveLength(48)
    expect(HOME_POSITION_QUESTIONS).toHaveLength(24)
    expect(CHORD_QUESTIONS).toHaveLength(24)
    const all = [...THEORY_POSITION_QUESTIONS, ...CHORD_QUESTIONS]
    expect(new Set(all.map(question => question.id)).size).toBe(72)
    for (const question of all) {
      expect(question.choices, question.id).toHaveLength(4)
      expect(new Set(question.choices).size, question.id).toBe(4)
      expect(question.choices, question.id).toContain(question.answer)
      expect(question.explanation.length, question.id).toBeGreaterThan(30)
    }
  })

  it('donne les notes maisons et les doigtés des positions', () => {
    expect(HOME_POSITION_QUESTIONS.find(question => question.id === 'Do-home-first')?.answer).toBe('Do · trou 4 soufflé')
    expect(HOME_POSITION_QUESTIONS.find(question => question.id === 'Do-home-second')?.answer).toBe('Sol · trou 2 aspiré')
    expect(HOME_POSITION_QUESTIONS.find(question => question.id === 'Do-home-third')?.answer).toBe('Ré · trous 1, 4 et 8 aspirés')
    expect(HOME_POSITION_QUESTIONS.find(question => question.id === 'Sol-home-third')?.answer).toBe('La · trous 1, 4 et 8 aspirés')
  })

  it('épelle les accords majeurs I, IV et V avec les altérations correctes', () => {
    expect(CHORD_QUESTIONS.find(question => question.id === 'Do-chord-I')?.answer).toBe('Sol–Si–Ré')
    expect(CHORD_QUESTIONS.find(question => question.id === 'Do-chord-IV')?.answer).toBe('Do–Mi–Sol')
    expect(CHORD_QUESTIONS.find(question => question.id === 'Do-chord-V')?.answer).toBe('Ré–Fa♯–La')
    expect(CHORD_QUESTIONS.find(question => question.id === 'Mi-chord-V')?.answer).toBe('Fa♯–La♯–Do♯')
    expect(CHORD_QUESTIONS.find(question => question.id === 'La-chord-I')?.answer).toBe('Mi–Sol♯–Si')
  })

  it('exclut les distracteurs enharmoniques qui seraient aussi justes', () => {
    for (const question of CHORD_QUESTIONS) {
      const expected = chordPitches(question.answer).join(',')
      for (const choice of question.choices.filter(item => item !== question.answer)) {
        expect(chordPitches(choice).join(','), `${question.id} · ${choice}`).not.toBe(expected)
      }
    }
  })

  it('affiche le thème Positions avec 48 questions par défaut', () => {
    const html = clean(renderToString(<TheoryQuiz />))
    expect(html).toContain('Tonalités, notes maisons et doigtés')
    expect(html).toContain('Question 1 sur 48')
    expect(html).toContain('Positions · 48')
    expect(html).toContain('Accords I–IV–V · 24')
  })

  it('affiche une question d’accord avec ses quatre réponses', () => {
    const html = clean(renderToString(<TheoryQuiz initialMode="chords" />))
    expect(html).toContain('Quelles notes forment l’accord ?')
    expect(html).toContain('Question 1 sur 24')
    expect(html).toContain('En blues en Sol sur un harmonica en Do, quelles notes forment l’accord I (Sol majeur) ?')
    expect(html).toContain('Sol–Si–Ré')
    expect(html).toContain('pas uniquement les notes naturelles disponibles sans bend')
    expect(html.match(/class="training-choice /g)).toHaveLength(4)
  })
})
