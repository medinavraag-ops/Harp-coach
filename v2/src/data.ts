import legacy from './data/legacy.json'
import { BOOK_PHASES, createBookSongs } from './data/bookContent'
import { correctPhases, correctSongs } from './data/contentCorrections'
import { METHOD_PHASES, METHOD_SONGS } from './data/methodContent'
import { MUSIC_LEXICON } from './data/musicLexicon'
import { TECHNIQUE_LEXICON } from './data/techniqueLexicon'
import type { BluesBar, HarmonicaData, LexiconCategory, Phase, Song, Status } from './types'

const BLUE_NOTE_DEFINITION = 'Note altérée caractéristique du blues. Sur harmonica en Do joué en 2e position, la blue note du 2 aspiré s’obtient en bendant le Sol vers Fa ; sans bend, le 2 aspiré reste la note maison.'

export const LEXICON = [...legacy.lexicon as LexiconCategory[], MUSIC_LEXICON, TECHNIQUE_LEXICON].map(category => ({
  ...category,
  terms: category.terms.map(term => term.word === 'Blue note' ? { ...term, def: BLUE_NOTE_DEFINITION } : term)
}))
export const GLOSSARY_TERMS = LEXICON.flatMap(category => category.terms)
const LEGACY_PHASES = correctPhases(legacy.phases as Phase[])
const LEGACY_SONGS = correctSongs(legacy.songs as Song[])
export const PHASES = [...LEGACY_PHASES, ...BOOK_PHASES, ...METHOD_PHASES]
export const BOOK_SONGS = createBookSongs(PHASES)
export const SONGS = [...LEGACY_SONGS, ...BOOK_SONGS, ...METHOD_SONGS]
export const STATUSES = legacy.statuses as Status[]
export const BLUES_BARS = legacy.blues as BluesBar[]
export const HARMONICA = legacy.harmonica as HarmonicaData
export const EXERCISES = PHASES.flatMap(phase => phase.exercises)
export const ALL_CONTENT_IDS = [...EXERCISES.map(item => item.id), ...SONGS.map(item => item.id)]
