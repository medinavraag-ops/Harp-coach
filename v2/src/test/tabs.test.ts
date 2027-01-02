import { describe, expect, it } from 'vitest'
import { formatHoles, formatNote, fromSuperscript, mergeTabs, noteToInput, noteTone, parseTab, tabsToLyrics, tabsToText, toSuperscript } from '../lib/tabs'
import type { Tab } from '../types'

describe('tablatures', () => {
  it('analyse les notes et affiche leurs techniques avec les nouveaux signes', () => {
    const { tabs, errors } = parseTab("10 -10 1,2,10 8' -3'' 5o -7o 4x2 |")
    expect(errors).toEqual([])
    expect(tabs).toHaveLength(1)
    expect(tabs[0].notes.map(formatNote)).toEqual(['↑10', '↓10', '↑1-2-10', '↑8♭', '↓3♭♭', '↑5°', '↓7°', '↑4²', '|'])
  })

  it('distingue souffler, aspirer, bends et overblows', () => {
    expect(formatNote({ h: 4, d: 'b' })).toBe('↑4')
    expect(formatNote({ h: 4, d: 'd' })).toBe('↓4')
    expect(formatNote({ h: 4, d: 'bd', b: 1 })).toBe('↓4♭')
    expect(formatNote({ h: 3, d: 'bd', b: 3 })).toBe('↓3♭♭♭')
    expect(formatNote({ h: 10, d: 'bb', b: 2 })).toBe('↑10♭♭')
    expect(formatNote({ h: 5, d: 'ob' })).toBe('↑5°')
    expect(formatNote({ h: 7, d: 'od' })).toBe('↓7°')
    expect(noteTone({ h: 4, d: 'b' })).toBe('blow')
    expect(noteTone({ h: 4, d: 'd' })).toBe('draw')
    expect(noteTone({ h: 4, d: 'bd' })).toBe('bend-draw')
    expect(noteTone({ h: 4, d: 'bb' })).toBe('bend-blow')
    expect(noteTone({ h: 4, d: 'ob' })).toBe('overblow')
    expect(noteTone({ h: 4, d: 'od' })).toBe('overdraw')
  })

  it('condense les accords consécutifs et garde les autres listes lisibles', () => {
    expect(formatHoles([1, 2, 3])).toBe('1-3')
    expect(formatHoles([4, 5, 6])).toBe('4-6')
    expect(formatHoles([1, 2, 10])).toBe('1-2-10')
    expect(formatHoles(4)).toBe('4')
    expect(formatNote({ h: [1, 2, 3], d: 'd' })).toBe('↓1-3')
    expect(formatNote({ h: [4, 5, 6], d: 'b' })).toBe('↑4-6')
  })

  it('affiche les temps longs en exposant', () => {
    expect(toSuperscript(2)).toBe('²')
    expect(toSuperscript(10)).toBe('¹⁰')
    expect(fromSuperscript('¹²')).toBe(12)
    expect(formatNote({ h: 4, d: 'b', beats: 2 })).toBe('↑4²')
    expect(formatNote({ h: 4, d: 'b', beats: 12 })).toBe('↑4¹²')
  })

  it('reconnaît les signes affichés lorsqu’ils sont recopiés dans l’éditeur', () => {
    const { tabs, errors } = parseTab('↑4 ↓4 ↓3♭♭ ↑8♭ ↑5° ↓7° ↑4² ↓1-3')
    expect(errors).toEqual([])
    expect(tabs[0].notes.map(noteToInput)).toEqual(['4', '-4', "-3''", "8'", '5o', '-7o', '4x2', '-1,2,3'])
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

  it('conserve les croches, les notes pointées et les silences dans l’éditeur', () => {
    const original: Tab[] = [{
      label: 'Rythme',
      notes: [
        { h: 4, d: 'b', beats: 0.5 },
        { rest: true, beats: 0.5 },
        { h: 4, d: 'd', beats: 1.5 },
        { rest: true, beats: 2 }
      ]
    }]
    const text = tabsToText(original)
    expect(text).toBe('4x0.5 rx0.5 -4x1.5 rx2')
    const { tabs, errors } = parseTab(text)
    expect(errors).toEqual([])
    expect(tabs[0].notes).toEqual(original[0].notes)
    expect(tabs[0].notes.map(formatNote)).toEqual(['↑4ᵉ', '𝄽ᵉ', '↓4¹˙', '𝄽²'])
    const displayed = parseTab('↑4ᵉ 𝄽ᵉ ↓4¹˙ 𝄽²')
    expect(displayed.errors).toEqual([])
    expect(displayed.tabs[0].notes).toEqual(original[0].notes)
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
