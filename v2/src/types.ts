export type Direction = 'b' | 'd' | 'bd' | 'bb' | 'ob' | 'od'

export interface TabNote {
  h?: number | number[]
  d?: Direction
  b?: number
  beats?: number
  sep?: boolean
  gliss?: boolean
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
  tutoUrl?: string
  youtubeUrl?: string
  tabs?: Tab[]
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

export interface AppData {
  version: 2
  updatedAt: string
  progress: Record<string, ProgressEntry>
  customSongs: Song[]
  customLicks: Song[]
  customRiffs: Song[]
  songOverrides: Record<string, Partial<Song>>
  settings: {
    name: string
  }
}
