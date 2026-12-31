import { describe, expect, it } from 'vitest'
import { DEFAULT_HARMONICA_KEY, HARMONICA_KEYS, KEYBOARD_EXERCISES, KEYBOARD_ROWS } from '../data/keyboardContent'
import { getHarmonicaKey, getKeyboardCell, judgeKeyboardCell, keyboardTargetNotes } from '../lib/keyboard'

const holes = Array.from({ length: 10 }, (_, index) => index + 1)
const row = (id: string) => {
  const result = KEYBOARD_ROWS.find(item => item.id === id)
  if (!result) throw new Error(`Ligne introuvable : ${id}`)
  return result
}

describe('clavier harmonica 10 × 8', () => {
  it('respecte les huit lignes et les douze tonalités avec Do par défaut', () => {
    expect(KEYBOARD_ROWS.map(item => item.id)).toEqual([
      'blow-3', 'blow-2', 'blow-1', 'blow-0', 'draw-0', 'draw-1', 'draw-2', 'draw-3'
    ])
    expect(KEYBOARD_ROWS.map(item => item.label)).toEqual([
      '↑ −3', '↑ −2', '↑ −1', '↑ naturel', '↓ naturel', '↓ −1', '↓ −2', '↓ −3'
    ])
    expect(HARMONICA_KEYS).toHaveLength(12)
    expect(DEFAULT_HARMONICA_KEY).toBe('Do')
    expect(getHarmonicaKey(DEFAULT_HARMONICA_KEY).offset).toBe(0)
    expect(getHarmonicaKey('Sol').offset).toBe(7)
    expect(getHarmonicaKey('inconnu').name).toBe('Do')
  })

  it('transpose les notes des cases avec la tonalité', () => {
    const c = getHarmonicaKey('Do')
    const g = getHarmonicaKey('Sol')
    expect(getKeyboardCell(c, row('blow-0'), 4)).toMatchObject({ midi: 72, note: 'Do5', valid: true })
    expect(getKeyboardCell(g, row('blow-0'), 4)).toMatchObject({ midi: 79, note: 'Sol5', valid: true })
    expect(getKeyboardCell(c, row('draw-2'), 2)).toMatchObject({ midi: 65, note: 'Fa4', valid: true })
    expect(getKeyboardCell(g, row('draw-2'), 2)).toMatchObject({ midi: 72, note: 'Do5', valid: true })
    expect(keyboardTargetNotes(KEYBOARD_EXERCISES[0], c)).toEqual(['Do', 'Mi', 'Sol', 'Do'])
    expect(keyboardTargetNotes(KEYBOARD_EXERCISES[0], g)).toEqual(['Sol', 'Si', 'Ré', 'Sol'])
    expect(keyboardTargetNotes(KEYBOARD_EXERCISES[0], getHarmonicaKey('Ré♭'))).toEqual(['Ré♭', 'Fa', 'La♭', 'Ré♭'])
  })

  it('accepte toutes les octaves et refuse les mauvaises notes', () => {
    const c = getHarmonicaKey('Do')
    for (const hole of [1, 4, 7, 10]) {
      expect(judgeKeyboardCell(c, 0, row('blow-0'), hole).kind).toBe('correct')
    }
    expect(judgeKeyboardCell(c, 0, row('draw-0'), 4)).toMatchObject({ kind: 'wrong-note', note: 'Ré5', midi: 74 })
    expect(judgeKeyboardCell(getHarmonicaKey('Sol'), 4, row('blow-0'), 8)).toMatchObject({ kind: 'correct', note: 'Si6', midi: 95 })
  })

  it('distingue les bends standard des cases impossibles', () => {
    const c = getHarmonicaKey('Do')
    expect(judgeKeyboardCell(c, 8, row('draw-3'), 3)).toMatchObject({ kind: 'correct', midi: 68, note: 'La♭4' })
    expect(judgeKeyboardCell(c, 10, row('blow-2'), 10)).toMatchObject({ kind: 'correct', midi: 94, note: 'Si♭6' })
    expect(judgeKeyboardCell(c, 0, row('blow-2'), 8)).toMatchObject({ kind: 'invalid-bend', maximum: 1, midi: null })
    expect(judgeKeyboardCell(c, 0, row('blow-3'), 10)).toMatchObject({ kind: 'invalid-bend', maximum: 2, midi: null })
    expect(judgeKeyboardCell(c, 0, row('draw-3'), 2)).toMatchObject({ kind: 'invalid-bend', maximum: 2, midi: null })
  })

  it('garantit une solution pour chaque note de chaque exercice dans les douze tonalités', () => {
    for (const key of HARMONICA_KEYS) {
      for (const exercise of KEYBOARD_EXERCISES) {
        for (const offset of exercise.offsets) {
          const solutions = KEYBOARD_ROWS.flatMap(item => holes.filter(hole => judgeKeyboardCell(key, offset, item, hole).kind === 'correct'))
          expect(solutions.length, `${key.name} · ${exercise.id} · degré ${offset}`).toBeGreaterThan(0)
        }
      }
    }
  })
})
