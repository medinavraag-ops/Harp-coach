import { HARMONICA } from '../data'

export type BendDirection = 'bd' | 'bb'

export interface BendTarget {
  id: string
  hole: number
  direction: BendDirection
  semitones: number
  baseMidi: number
  targetMidi: number
  baseFrequency: number
  targetFrequency: number
  baseNote: string
  targetNote: string
}

export type BendStatusKind = 'none' | 'normal' | 'reached' | 'bending' | 'low' | 'high'

export interface BendStatus {
  kind: BendStatusKind
  label: string
  cents: number | null
}

const noteNames = ['Do', 'Ré♭', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si']

export function midiToPitchClass(midi: number): number {
  const rounded = Math.round(midi)
  return ((rounded % 12) + 12) % 12
}

export function pitchClassToNote(pitchClass: number): string {
  return noteNames[midiToPitchClass(pitchClass)]
}

export function midiToNote(midi: number): string {
  const rounded = Math.round(midi)
  return `${pitchClassToNote(rounded)}${Math.floor(rounded / 12) - 1}`
}

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12)
}

export function frequencyToMidi(frequency: number): number {
  return 69 + 12 * Math.log2(frequency / 440)
}

export function frequencyToNote(frequency: number): string {
  return frequency > 0 ? midiToNote(frequencyToMidi(frequency)) : '—'
}

export function centsBetween(frequency: number, reference: number): number {
  return 1200 * Math.log2(frequency / reference)
}

export const BEND_TARGETS: BendTarget[] = (['bd', 'bb'] as BendDirection[]).flatMap(direction =>
  HARMONICA.maxBendSemitones[direction].flatMap((maximum, index) => {
    const hole = index + 1
    const baseMidi = direction === 'bd' ? HARMONICA.drawMidi[index] : HARMONICA.blowMidi[index]
    return Array.from({ length: maximum }, (_, bendIndex) => {
      const semitones = bendIndex + 1
      const targetMidi = baseMidi - semitones
      return {
        id: `${direction}-${hole}-${semitones}`,
        hole,
        direction,
        semitones,
        baseMidi,
        targetMidi,
        baseFrequency: midiToFrequency(baseMidi),
        targetFrequency: midiToFrequency(targetMidi),
        baseNote: midiToNote(baseMidi),
        targetNote: midiToNote(targetMidi)
      }
    })
  })
)

export function getBendStatus(frequency: number | null, target: BendTarget): BendStatus {
  if (frequency === null) return { kind: 'none', label: 'Joue une note pour commencer', cents: null }
  const cents = centsBetween(frequency, target.targetFrequency)
  const baseDistance = Math.abs(centsBetween(frequency, target.baseFrequency))
  const targetDistance = Math.abs(cents)
  if (baseDistance < 25) return { kind: 'normal', label: 'Note naturelle · descends progressivement', cents }
  if (targetDistance < 25) return { kind: 'reached', label: 'Bend atteint !', cents }
  if (frequency < target.baseFrequency && frequency > target.targetFrequency) {
    return { kind: 'bending', label: 'En train de bender…', cents }
  }
  if (frequency < target.targetFrequency) return { kind: 'low', label: 'Trop bas · relâche un peu', cents }
  return { kind: 'high', label: 'Trop haut · creuse davantage', cents }
}

export function bendProgress(frequency: number | null, target: BendTarget): number {
  if (frequency === null) return 0
  const total = centsBetween(target.baseFrequency, target.targetFrequency)
  const current = centsBetween(target.baseFrequency, frequency)
  return Math.max(0, Math.min(100, current / total * 100))
}
