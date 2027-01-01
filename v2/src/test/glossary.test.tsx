import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ExercisesView } from '../components/ExercisesView'
import { GlossaryText } from '../components/GlossaryText'
import { ImprovisationSection } from '../components/ImprovisationSection'
import { TabList } from '../components/TabList'
import { GLOSSARY_TERMS } from '../data'
import { CHORD_LEXICON } from '../data/chordLexicon'
import { MUSIC_LEXICON } from '../data/musicLexicon'
import { TECHNIQUE_LEXICON } from '../data/techniqueLexicon'
import { normalizeBackup } from '../lib/backup'
import { findGlossaryMatches, foldGlossaryText } from '../lib/glossary'
import type { LexiconTerm } from '../types'

const noop = () => undefined
const data = normalizeBackup({})

describe('lexique de musique générale et définitions intégrées', () => {
  it('ajoute les termes généraux et techniques sans doublon', () => {
    expect(MUSIC_LEXICON.cat).toBe('Musique générale')
    expect(MUSIC_LEXICON.terms).toHaveLength(33)
    expect(TECHNIQUE_LEXICON.terms).toHaveLength(25)
    expect(CHORD_LEXICON.terms).toHaveLength(20)
    expect(GLOSSARY_TERMS).toHaveLength(27 + MUSIC_LEXICON.terms.length + CHORD_LEXICON.terms.length + TECHNIQUE_LEXICON.terms.length)
    expect(new Set(GLOSSARY_TERMS.map(term => foldGlossaryText(term.word))).size).toBe(GLOSSARY_TERMS.length)
    expect(MUSIC_LEXICON.terms.find(term => term.word === 'Staccato')?.def).toContain('courtes et détachées')
  })

  it('distingue la mesure de la barre de mesure et documente le split octave correct', () => {
    const measure = MUSIC_LEXICON.terms.find(term => term.word === 'Mesure')!
    const barline = MUSIC_LEXICON.terms.find(term => term.word === 'Barre de mesure')!
    expect(measure.aliases).not.toContain('Barre de mesure')
    expect(barline.def).toContain('Trait vertical')
    expect(barline.def).toContain('pas synonyme de la mesure')
    expect(TECHNIQUE_LEXICON.terms.find(term => term.word === 'Locked split')?.def).toContain('trous 1 et 4')
    expect(TECHNIQUE_LEXICON.terms.find(term => term.word === 'Quick IV')?.def).toContain('mesure 2')
    expect(TECHNIQUE_LEXICON.terms.find(term => term.word === 'Pentatonique')?.def).toContain('cinq notes')
    expect(TECHNIQUE_LEXICON.terms.find(term => term.word === 'Gamme blues')?.def).toContain('♭5')
  })

  it('reconnaît les majuscules, pluriels, accents et alias sans chevauchement', () => {
    const terms: LexiconTerm[] = [
      { word: 'Staccato', def: 'Notes détachées.' },
      { word: 'Décrescendo', def: 'Volume qui diminue.' },
      { word: 'Phrase musicale', def: 'Unité mélodique.', aliases: ['Phrase', 'Phrases', 'Phrases musicales'] },
      { word: 'Mode', def: 'Type de gamme.' },
      { word: 'Bend', def: 'Note qui descend.' },
      { word: 'Bend draw / Bend blow', def: 'Familles de bends.' }
    ]
    const text = 'STACCATO, staccatos, decrescendo, phrases musicales, le modèle et le mode, bend draw.'
    const matches = findGlossaryMatches(text, terms)
    expect(matches.map(match => text.slice(match.start, match.end))).toEqual([
      'STACCATO', 'staccatos', 'decrescendo', 'phrases musicales', 'mode', 'bend draw'
    ])
    expect(matches.map(match => match.term.word)).toEqual([
      'Staccato', 'Staccato', 'Décrescendo', 'Phrase musicale', 'Mode', 'Bend draw / Bend blow'
    ])
    expect(findGlossaryMatches('Le modèle et le contretemps', [terms[3], { word: 'Temps', def: 'Unité rythmique.' }])).toEqual([])
  })

  it('transforme les termes en boutons sans afficher les définitions avant le clic', () => {
    const html = renderToString(<p><GlossaryText text="Legato et staccato." terms={MUSIC_LEXICON.terms} /></p>)
    expect(html.match(/glossary-term-button/g)).toHaveLength(2)
    expect(html.match(/aria-expanded="false"/g)).toHaveLength(2)
    expect(html).toContain('type="button"')
    expect(html).not.toContain('Articulation qui consiste')
  })

  it('rend les termes de l’exercice p1e7 cliquables, y compris dans sa tablature', () => {
    const html = renderToString(
      <ExercisesView data={data} selectedId="p1e7" onSelect={noop} onStatusChange={noop} onNoteChange={noop} />
    )
    expect(html).toContain('glossary-help')
    expect(html.match(/glossary-term-button/g)!.length).toBeGreaterThanOrEqual(3)
    expect(html).toContain('aria-label="Legato : afficher la définition"')
    expect(html).toContain('aria-label="staccato : afficher la définition"')
    expect(html).toContain('aria-label="arpège : afficher la définition"')
    expect(html).not.toContain('notes courtes et détachées')
  })

  it('rend les techniques corrigées cliquables dans leurs exercices', () => {
    const doubleTonguing = renderToString(<ExercisesView data={data} selectedId="p5e4" onSelect={noop} onStatusChange={noop} onNoteChange={noop} />)
    expect(doubleTonguing).toContain('Double tonguing : afficher la définition')
    const shake = renderToString(<ExercisesView data={data} selectedId="pflair1" onSelect={noop} onStatusChange={noop} onNoteChange={noop} />)
    expect(shake).toContain('Shake : afficher la définition')
    expect(shake).toContain('Ornements et vitesse')
  })

  it('active le lexique dans les tablatures seulement lorsque demandé', () => {
    const tabs = [{ label: 'Arpège en legato', notes: [], hint: 'Un accord pendant 4 temps.' }]
    const plain = renderToString(<TabList tabs={tabs} />)
    expect(plain).not.toContain('glossary-term-button')
    const linked = renderToString(<TabList tabs={tabs} glossary />)
    expect(linked).toContain('glossary-term-button')
    expect(linked).toContain('Arpège')
    expect(linked).toContain('legato')
  })

  it('ajoute aussi des définitions dans les exercices d’improvisation', () => {
    const html = renderToString(<ImprovisationSection data={data} onStatusChange={noop} onNoteChange={noop} />)
    expect(html).toContain('glossary-term-button')
    expect(html).toContain('Backing track')
    expect(html).toContain('Motif')
  })
})
