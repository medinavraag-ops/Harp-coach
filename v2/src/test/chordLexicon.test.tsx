import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GlossaryText } from '../components/GlossaryText'
import { LexiconView } from '../components/LexiconView'
import { GLOSSARY_TERMS, LEXICON } from '../data'
import { CHORD_LEXICON } from '../data/chordLexicon'
import { findGlossaryMatches, foldGlossaryText } from '../lib/glossary'

describe('lexique simplifié des accords', () => {
  it('contient seulement Majeur et Mineur, sans fiche par accord', () => {
    expect(CHORD_LEXICON.cat).toBe('Accords')
    expect(CHORD_LEXICON.terms).toHaveLength(2)
    expect(CHORD_LEXICON.terms.map(term => term.word)).toEqual(['Majeur', 'Mineur'])
    expect(new Set(CHORD_LEXICON.terms.map(term => foldGlossaryText(term.word))).size).toBe(2)
    expect(CHORD_LEXICON.terms.some(term => term.word === 'Ré mineur')).toBe(false)
    expect(CHORD_LEXICON.terms.some(term => term.word === 'Ré majeur')).toBe(false)
  })

  it('explique la fondamentale et les intervalles sans jargon de tierce ou quinte', () => {
    const major = CHORD_LEXICON.terms.find(term => term.word === 'Majeur')!
    const minor = CHORD_LEXICON.terms.find(term => term.word === 'Mineur')!
    expect(major.def).toContain('note de départ qui donne son nom à l’accord')
    expect(major.def).toContain('4 demi-tons')
    expect(major.def).toContain('7 demi-tons')
    expect(major.def).toContain('Do–Mi–Sol')
    expect(minor.def).toContain('note de départ qui donne son nom à l’accord')
    expect(minor.def).toContain('3 demi-tons')
    expect(minor.def).toContain('7 demi-tons')
    expect(minor.def).toContain('Do–Mi♭–Sol')
    for (const term of CHORD_LEXICON.terms) {
      expect(term.def).not.toMatch(/tierce|quinte/i)
    }
  })

  it('affiche 87 termes et retire les anciens détails du Lexique', () => {
    const html = renderToString(<LexiconView />).replace(/<!-- -->/g, '')
    expect(LEXICON).toHaveLength(8)
    expect(GLOSSARY_TERMS).toHaveLength(87)
    expect(html).toContain('87 termes')
    expect(html).toContain('Majeur')
    expect(html).toContain('Mineur')
    expect(html).not.toContain('Accords &amp; tonalités')
    expect(html).not.toContain('Ré mineur')
    expect(html).not.toContain('Ré majeur')
  })

  it('reconnaît seulement les qualités dans Do majeur et Do mineur', () => {
    const text = 'Do majeur et Do mineur'
    const matches = findGlossaryMatches(text, GLOSSARY_TERMS)
    expect(matches.map(match => match.term.word)).toEqual(['Majeur', 'Mineur'])
    expect(matches.map(match => text.slice(match.start, match.end))).toEqual(['majeur', 'mineur'])
    const html = renderToString(<GlossaryText text={text} />)
    expect(html.match(/glossary-term-button/g)).toHaveLength(2)
    expect(html).toContain('aria-label="majeur : afficher la définition"')
    expect(html).toContain('aria-label="mineur : afficher la définition"')
    expect(html).not.toContain('Type d’accord')
  })
})
