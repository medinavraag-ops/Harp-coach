export type Direction = 'b' | 'd' | 'bd' | 'bb' | 'ob' | 'od'

export interface TabNote {
  h?: number | number[]
  d?: Direction
  b?: number
  beats?: number
  sep?: boolean
  gliss?: boolean
  rest?: boolean
  tie?: 'start' | 'stop'
}

export interface Tab {
  label: string
  notes: TabNote[]
  hint?: string
  lyric?: string
  sourceUrl?: string
  section?: string
}

export interface Exercise {
  id: string
  title: string
  icon?: string
  tag?: string
  why?: string
  steps?: string[]
  tabs?: Tab[]
  [key: string]: unknown
}

export interface Phase {
  id: string
  title: string
  subtitle?: string
  num?: string
  badge?: string
  niveau?: string
  color?: string
  bg?: string
  exercises: Exercise[]
  [key: string]: unknown
}

export interface Song {
  id: string
  title: string
  artist?: string
  icon?: string
  year?: string
  style?: string
  niveau?: string
  position?: string
  desc?: string
  tips?: string
  tempoInfo?: string
  suggestedBpm?: number
  timeSignature?: number
  tutoUrl?: string
  youtubeUrl?: string
  tabs?: Tab[]
  scoreMeasures?: TabNote[][]
  scoreMeasureOffsets?: number[]
  scoreChords?: string[]
  scoreSourceUrl?: string
  scoreSourceLabel?: string
  scoreLicense?: string
  scoreLicenseUrl?: string
  [key: string]: unknown
}

export interface Status {
  label: string
  emoji: string
  color: string
  bg: string
  pct: number
}

export interface BluesBar {
  n: number
  degree: 'I' | 'IV' | 'V'
  chord: string
  key: string
  home: string
  turnaround?: boolean
}

export interface LexiconTerm {
  word: string
  def: string
  aliases?: string[]
}

export interface LexiconCategory {
  cat: string
  color: string
  terms: LexiconTerm[]
}

export interface HarmonicaData {
  blowMidi: number[]
  drawMidi: number[]
  maxBendSemitones: Record<'bd' | 'bb', number[]>
}

export interface ProgressEntry {
  status: number
  note?: string
  [key: string]: unknown
}

export interface JamLink {
  id: string
  title: string
  url: string
  description?: string
  category?: string
  key?: string
  position?: string
  bpm?: number
}

export interface ImproExercise {
  id: string
  title: string
  duration: string
  tonality: string
  position: string
  objective: string
  steps: string[]
}

export interface AppData {
  version: 2
  updatedAt: string
  progress: Record<string, ProgressEntry>
  customSongs: Song[]
  customLicks: Song[]
  customRiffs: Song[]
  songOverrides: Record<string, Partial<Song>>
  jamLinks: JamLink[]
  settings: {
    name: string
    wakeLock: boolean
    metronomeBpm: number
  }
}
