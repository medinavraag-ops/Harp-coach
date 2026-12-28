import { describe, expect, it } from 'vitest'
import { formatNote, parseTab } from '../lib/tabs'

describe('tablatures', () => {
  it('analyse les notes, accords, bends, overblows et mesures', () => {
    const { tabs, errors } = parseTab("10 -10 1,2,10 8' -3'' 5o -7o 4x2 |")
    expect(errors).toEqual([])
    expect(tabs).toHaveLength(1)
    expect(tabs[0].notes.map(formatNote)).toEqual(['10', '−10', '1-2-10', "8'", "−3''", '5o', '−7o', '4×2', '|'])
  })

  it('associe les paroles en conservant les lignes vides', () => {
    const { tabs } = parseTab('4\n\n-4', 'Première\n\nTroisième')
    expect(tabs).toHaveLength(2)
    expect(tabs[0].lyric).toBe('Première')
    expect(tabs[1].lyric).toBe('Troisième')
  })

  it('signale les erreurs avec leur véritable numéro de ligne', () => {
    const { tabs, errors } = parseTab('4\n\nabc\n0 11')
    expect(tabs).toHaveLength(1)
    expect(errors.map(error => error.line)).toEqual([3, 4, 4])
  })

  it('distingue les glissandos et les accords', () => {
    const { tabs } = parseTab('123 -123')
    expect(tabs[0].notes[0].h).toEqual([1, 2, 3])
    expect(tabs[0].notes[1].h).toEqual([1, 2, 3])
    expect(formatNote({ gliss: true })).toBe('↝')
  })
})
