import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GlossaryText } from '../components/GlossaryText'
import { LexiconView } from '../components/LexiconView'
import { GLOSSARY_TERMS, LEXICON } from '../data'
import { CHORD_LEXICON } from '../data/chordLexicon'
import { POSITION_KEYS } from '../data/positionContent'
import { findGlossaryMatches, foldGlossaryText } from '../lib/glossary'
import { CHORD_SPELLINGS } from '../lib/theoryQuiz'

const clean = (html: string) => html.replace(/<!-- -->/g, '')

describe('lexique des accords et tonalités', () => {
  it('documente majeur, mineur et notamment Ré mineur et Ré majeur', () => {
    expect(CHORD_LEXICON.cat).toBe('Accords & tonalités')
    expect(CHORD_LEXICON.terms).toHaveLength(20)
    expect(new Set(CHORD_LEXICON.terms.map(term => foldGlossaryText(term.word))).size).toBe(20)
    expect(CHORD_LEXICON.terms.find(term => term.word === 'Majeur')?.def).toContain('quatre demi-tons')
    expect(CHORD_LEXICON.terms.find(term => term.word === 'Mineur')?.def).toContain('trois demi-tons')
    expect(CHORD_LEXICON.terms.find(term => term.word === 'Ré mineur')?.def).toContain('Ré–Fa–La')
    expect(CHORD_LEXICON.terms.find(term => term.word === 'Ré mineur')?.def).toContain('trous 4 à 6 aspirés')
    expect(CHORD_LEXICON.terms.find(term => term.word === 'Ré majeur')?.def).toContain('Ré–Fa♯–La')
    expect(CHORD_LEXICON.terms.find(term => term.word === 'Ré majeur')?.def).toContain('Fa♯ n’est pas naturel')
  })

  it('couvre tous les accords majeurs du quiz et toutes les positions mineures', () => {
    expect(Object.entries(CHORD_SPELLINGS)).toHaveLength(10)
    for (const [root, spelling] of Object.entries(CHORD_SPELLINGS)) {
      const term = CHORD_LEXICON.terms.find(item => item.word === `${root} majeur`)
      expect(term, root).toBeDefined()
      expect(term?.def, root).toContain(spelling)
    }
    const minorPositions = new Set(POSITION_KEYS.map(row => row.third))
    expect(minorPositions.size).toBe(8)
    for (const position of minorPositions) {
      expect(CHORD_LEXICON.terms.some(term => term.word === position), position).toBe(true)
    }
  })

  it('affiche la nouvelle catégorie et les 105 termes dans le Lexique', () => {
    const html = clean(renderToString(<LexiconView />))
    expect(LEXICON).toHaveLength(8)
    expect(GLOSSARY_TERMS).toHaveLength(105)
    expect(html).toContain('Accords &amp; tonalités')
    expect(html).toContain('Ré mineur')
    expect(html).toContain('Ré majeur')
    expect(html).toContain('105 termes')
  })

  it('reconnaît les accords complets sans chevauchement avec majeur ou mineur', () => {
    const text = 'Ré mineur et Ré majeur'
    const matches = findGlossaryMatches(text, GLOSSARY_TERMS)
    expect(matches.map(match => match.term.word)).toEqual(['Ré mineur', 'Ré majeur'])
    expect(matches.map(match => text.slice(match.start, match.end))).toEqual(['Ré mineur', 'Ré majeur'])
    const html = renderToString(<GlossaryText text={text} />)
    expect(html.match(/glossary-term-button/g)).toHaveLength(2)
    expect(html).toContain('aria-label="Ré mineur : afficher la définition"')
    expect(html).toContain('aria-label="Ré majeur : afficher la définition"')
    expect(html).not.toContain('Accord mineur composé')
    expect(html).not.toContain('Accord majeur composé')
  })
})
