import legacy from './data/legacy.json'
import { MUSIC_LEXICON } from './data/musicLexicon'
import type { BluesBar, HarmonicaData, LexiconCategory, Phase, Song, Status } from './types'

export const LEXICON = [...legacy.lexicon as LexiconCategory[], MUSIC_LEXICON]
export const GLOSSARY_TERMS = LEXICON.flatMap(category => category.terms)
export const PHASES = legacy.phases as Phase[]
export const SONGS = legacy.songs as Song[]
export const STATUSES = legacy.statuses as Status[]
export const BLUES_BARS = legacy.blues as BluesBar[]
export const HARMONICA = legacy.harmonica as HarmonicaData
export const EXERCISES = PHASES.flatMap(phase => phase.exercises)
export const ALL_CONTENT_IDS = [...EXERCISES.map(item => item.id), ...SONGS.map(item => item.id)]
