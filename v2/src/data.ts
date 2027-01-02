import legacy from './data/legacy.json'
import { BOOK_PHASES, createBookSongs } from './data/bookContent'
import { CHORD_LEXICON } from './data/chordLexicon'
import { correctPhases, correctSongs } from './data/contentCorrections'
import { organizeProgramPhases } from './data/contentOrganization'
import { METHOD_PHASES, METHOD_SONGS } from './data/methodContent'
import { MUSIC_LEXICON } from './data/musicLexicon'
import { applyScoreContent } from './data/scoreContent'
import { TECHNIQUE_LEXICON } from './data/techniqueLexicon'
import type { BluesBar, HarmonicaData, LexiconCategory, Phase, Song, Status } from './types'

const BLUE_NOTE_DEFINITION = 'Note altérée caractéristique du blues. Sur harmonica en Do joué en 2e position, la blue note du 2 aspiré s’obtient en bendant le Sol vers Fa ; sans bend, le 2 aspiré reste la note maison.'

export const LEXICON = [...legacy.lexicon as LexiconCategory[], MUSIC_LEXICON, CHORD_LEXICON, TECHNIQUE_LEXICON].map(category => ({
  ...category,
  terms: category.terms.map(term => term.word === 'Blue note' ? { ...term, def: BLUE_NOTE_DEFINITION } : term)
}))
export const GLOSSARY_TERMS = LEXICON.flatMap(category => category.terms)
const LEGACY_PHASES = correctPhases(legacy.phases as Phase[])
const LEGACY_SONGS = correctSongs(legacy.songs as Song[])
const DUMMY_PHASES = METHOD_PHASES.filter(phase => phase.id === 'method-dummies')
export const GELLING_PHASES = METHOD_PHASES.filter(phase => phase.id === 'method-blues')
export const PROGRAM_PHASES = organizeProgramPhases(LEGACY_PHASES, [...BOOK_PHASES, ...DUMMY_PHASES])
export const PHASES = [...PROGRAM_PHASES, ...GELLING_PHASES]
export const BOOK_SONGS = createBookSongs(PHASES)
export const SONGS = applyScoreContent([...LEGACY_SONGS, ...BOOK_SONGS, ...METHOD_SONGS])
export const STATUSES = legacy.statuses as Status[]
export const BLUES_BARS = legacy.blues as BluesBar[]
export const HARMONICA = legacy.harmonica as HarmonicaData
export const EXERCISES = PHASES.flatMap(phase => phase.exercises)
export const PROGRAM_EXERCISES = PROGRAM_PHASES.flatMap(phase => phase.exercises)
export const GELLING_EXERCISES = GELLING_PHASES.flatMap(phase => phase.exercises)
export const ALL_CONTENT_IDS = [...EXERCISES.map(item => item.id), ...SONGS.map(item => item.id)]
