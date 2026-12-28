import { describe, expect, it } from 'vitest'
import { formatNote, mergeTabs, parseTab, tabsToLyrics, tabsToText } from '../lib/tabs'
import type { Tab } from '../types'

describe('tablatures', () => {
  it('analyse les notes, accords, bends, overblows et mesures', () => {
    const { tabs, errors } = parseTab("10 -10 1,2,10 8' -3'' 5o -7o 4x2 |")
    expect(errors).toEqual([])
    expect(tabs).toHaveLength(1)
    expect(tabs[0].notes.map(formatNote)).toEqual(['10', '−10', '1-2-10', "8'", "−3''", '5o', '−7o', '4×2', '|'])
  })

  it('accepte le signe moins typographique copié depuis une fiche', () => {
    const { tabs, errors } = parseTab('−4')
    expect(errors).toEqual([])
    expect(tabs[0].notes[0]).toEqual({ h: 4, d: 'd' })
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
    const { tabs } = parseTab('123 -123 ~')
    expect(tabs[0].notes[0].h).toEqual([1, 2, 3])
    expect(tabs[0].notes[1].h).toEqual([1, 2, 3])
    expect(tabs[0].notes[2].gliss).toBe(true)
    expect(formatNote({ gliss: true })).toBe('↝')
  })

  it('fait un aller-retour complet pour l’édition', () => {
    const original: Tab[] = [{
      label: 'Phrase A',
      notes: [
        { h: 4, d: 'b' },
        { gliss: true },
        { h: 5, d: 'd' },
        { h: [1, 2, 3], d: 'd' },
        { h: 8, d: 'bb', b: 1 },
        { h: 5, d: 'ob' },
        { h: 7, d: 'od' },
        { h: 4, d: 'b', beats: 2 },
        { sep: true }
      ],
      lyric: 'Do ré'
    }]
    const text = tabsToText(original)
    expect(text).toBe("4 ~ -5 -1,2,3 8' 5o -7o 4x2 |")
    const { tabs, errors } = parseTab(text, tabsToLyrics(original))
    expect(errors).toEqual([])
    expect(tabs[0].notes).toEqual(original[0].notes)
    expect(tabs[0].lyric).toBe('Do ré')
  })

  it('conserve les métadonnées et permet de retirer une parole', () => {
    const original: Tab[] = [{
      label: 'Phrase originale',
      notes: [{ h: 4, d: 'b' }],
      lyric: 'Ancienne parole',
      hint: 'Conseil',
      sourceUrl: 'https://example.com',
      section: 'Couplet'
    }]
    const merged = mergeTabs(original, [{ label: 'Phrase 1', notes: [{ h: 5, d: 'd' }] }])
    expect(merged[0]).toEqual({
      label: 'Phrase originale',
      notes: [{ h: 5, d: 'd' }],
      lyric: undefined,
      hint: 'Conseil',
      sourceUrl: 'https://example.com',
      section: 'Couplet'
    })
  })
})
