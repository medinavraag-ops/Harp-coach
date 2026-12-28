import legacy from './data/legacy.json'
import type { BluesBar, Phase, Song, Status } from './types'

export const PHASES = legacy.phases as Phase[]
export const SONGS = legacy.songs as Song[]
export const STATUSES = legacy.statuses as Status[]
export const BLUES_BARS = legacy.blues as BluesBar[]
export const EXERCISES = PHASES.flatMap(phase => phase.exercises)
export const ALL_CONTENT_IDS = [...EXERCISES.map(item => item.id), ...SONGS.map(item => item.id)]
