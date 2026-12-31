export interface HarmonicaKey {
  name: string
  offset: number
}

export interface KeyboardRow {
  id: string
  direction: 'b' | 'd'
  bend: number
  label: string
  group: 'blow' | 'natural' | 'draw'
}

export interface KeyboardExercise {
  id: string
  title: string
  description: string
  offsets: number[]
  hint: string
}

export const HARMONICA_KEYS: HarmonicaKey[] = [
  { name: 'Do', offset: 0 },
  { name: 'Ré♭', offset: 1 },
  { name: 'Ré', offset: 2 },
  { name: 'Mi♭', offset: 3 },
  { name: 'Mi', offset: 4 },
  { name: 'Fa', offset: 5 },
  { name: 'Sol♭', offset: 6 },
  { name: 'Sol', offset: 7 },
  { name: 'La♭', offset: 8 },
  { name: 'La', offset: 9 },
  { name: 'Si♭', offset: 10 },
  { name: 'Si', offset: 11 }
]

export const DEFAULT_HARMONICA_KEY = 'Do'

export const KEYBOARD_ROWS: KeyboardRow[] = [
  { id: 'blow-3', direction: 'b', bend: 3, label: '↑ −3', group: 'blow' },
  { id: 'blow-2', direction: 'b', bend: 2, label: '↑ −2', group: 'blow' },
  { id: 'blow-1', direction: 'b', bend: 1, label: '↑ −1', group: 'blow' },
  { id: 'blow-0', direction: 'b', bend: 0, label: '↑ naturel', group: 'natural' },
  { id: 'draw-0', direction: 'd', bend: 0, label: '↓ naturel', group: 'natural' },
  { id: 'draw-1', direction: 'd', bend: 1, label: '↓ −1', group: 'draw' },
  { id: 'draw-2', direction: 'd', bend: 2, label: '↓ −2', group: 'draw' },
  { id: 'draw-3', direction: 'd', bend: 3, label: '↓ −3', group: 'draw' }
]

export const KEYBOARD_EXERCISES: KeyboardExercise[] = [
  {
    id: 'major-arpeggio',
    title: 'Arpège majeur',
    description: 'Degrés 1–3–5–1. Toutes les octaves sont acceptées.',
    offsets: [0, 4, 7, 0],
    hint: 'Commence avec les deux lignes naturelles du milieu ; une autre octave est aussi acceptée.'
  },
  {
    id: 'major-scale',
    title: 'Gamme majeure',
    description: 'Degrés 1–2–3–4–5–6–7–1, transposés dans la tonalité choisie.',
    offsets: [0, 2, 4, 5, 7, 9, 11, 0],
    hint: 'Tu peux changer d’octave en cours de phrase.'
  },
  {
    id: 'draw-four-bend',
    title: 'Bend du 4 aspiré',
    description: 'Note naturelle, bend d’un demi-ton, puis retour à la note naturelle.',
    offsets: [2, 1, 2],
    hint: 'Trou 4 : ↓ naturel, puis ↓−1, puis ↓ naturel.'
  },
  {
    id: 'draw-two-blue',
    title: 'Blue note du 2 aspiré',
    description: 'Degrés 5–4–5 : la blue note du 2 aspiré, transposée avec l’harmonica.',
    offsets: [7, 5, 7],
    hint: 'Trou 2 : ↓ naturel, puis ↓−2, puis ↓ naturel.'
  },
  {
    id: 'blow-eight-bend',
    title: 'Bend du 8 soufflé',
    description: 'Degrés 3–♭3–3 : le bend soufflé du trou 8, transposé avec l’harmonica.',
    offsets: [4, 3, 4],
    hint: 'Trou 8 : ↑ naturel, puis ↑−1, puis ↑ naturel.'
  }
]
